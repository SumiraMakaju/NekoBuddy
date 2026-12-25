// desktop.rs: lines up the desktop icons in columns on one side (Windows only).
// It only changes icon positions. It never moves, opens or deletes files,
// never reads their names and never uses the network.
use std::{ffi::c_void, mem, ptr, sync::Mutex};
use tauri::State;

#[derive(Default)]
pub struct Desk {
    right: Mutex<bool>,
    before: Mutex<Vec<(i32, i32)>>, // old positions, for undo
}

#[repr(C)]
#[derive(Default)]
struct Rect { left: i32, top: i32, right: i32, bottom: i32 }

#[link(name = "user32")]
unsafe extern "system" {
    fn FindWindowW(class: *const u16, title: *const u16) -> isize;
    fn FindWindowExW(parent: isize, after: isize, class: *const u16, title: *const u16) -> isize;
    fn SendMessageW(window: isize, message: u32, wparam: usize, lparam: isize) -> isize;
    fn GetWindowLongW(window: isize, index: i32) -> i32;
    fn GetWindowThreadProcessId(window: isize, process: *mut u32) -> u32;
    fn SystemParametersInfoW(action: u32, param: u32, data: *mut c_void, ini: u32) -> i32;
}

#[link(name = "kernel32")]
unsafe extern "system" {
    fn OpenProcess(access: u32, inherit: i32, id: u32) -> isize;
    fn VirtualAllocEx(process: isize, address: *const c_void, size: usize, kind: u32, protect: u32) -> *mut c_void;
    fn VirtualFreeEx(process: isize, address: *mut c_void, size: usize, kind: u32) -> i32;
    fn ReadProcessMemory(process: isize, from: *const c_void, to: *mut c_void, size: usize, read: *mut usize) -> i32;
    fn CloseHandle(handle: isize) -> i32;
}

const ITEM_COUNT: u32 = 0x1004;
const SET_POSITION: u32 = 0x100F;
const GET_POSITION: u32 = 0x1010;
const GET_SPACING: u32 = 0x1033;
const AUTO_ARRANGE: i32 = 0x0100;

fn wide(text: &str) -> Vec<u16> {
    text.encode_utf16().chain([0]).collect()
}

fn child(parent: isize, after: isize, class: &str) -> isize {
    unsafe { FindWindowExW(parent, after, wide(class).as_ptr(), ptr::null()) }
}

// The list that holds the desktop icons
fn icon_list() -> Result<isize, String> {
    let progman = unsafe { FindWindowW(wide("Progman").as_ptr(), ptr::null()) };
    let mut view = child(progman, 0, "SHELLDLL_DefView");
    let mut worker = 0;
    // With some wallpapers the icons live under a WorkerW window instead
    while view == 0 {
        worker = child(0, worker, "WorkerW");
        if worker == 0 {
            return Err("I can't find the desktop".into());
        }
        view = child(worker, 0, "SHELLDLL_DefView");
    }
    match child(view, 0, "SysListView32") {
        0 => Err("I can't find the icons".into()),
        list => Ok(list),
    }
}

fn count(list: isize) -> usize {
    unsafe { SendMessageW(list, ITEM_COUNT, 0, 0).max(0) as usize }
}

fn place(list: isize, index: usize, x: i32, y: i32) {
    let packed = ((y as u32) << 16 | (x as u32 & 0xFFFF)) as isize;
    unsafe { SendMessageW(list, SET_POSITION, index, packed) };
}

// Explorer is another program, so it has to write each position into its own memory first
fn positions(list: isize) -> Result<Vec<(i32, i32)>, String> {
    let mut id = 0;
    unsafe {
        GetWindowThreadProcessId(list, &mut id);
        let process = OpenProcess(0x0008 | 0x0010 | 0x0020, 0, id);
        if process == 0 {
            return Err("Windows blocked access".into());
        }
        let size = mem::size_of::<[i32; 2]>();
        let remote = VirtualAllocEx(process, ptr::null(), size, 0x3000, 0x04);
        let mut all = Vec::new();
        if !remote.is_null() {
            for index in 0..count(list) {
                let mut point = [0i32; 2];
                SendMessageW(list, GET_POSITION, index, remote as isize);
                if ReadProcessMemory(process, remote, point.as_mut_ptr().cast(), size, ptr::null_mut()) != 0 {
                    all.push((point[0], point[1]));
                }
            }
            VirtualFreeEx(process, remote, 0, 0x8000);
        }
        CloseHandle(process);
        Ok(all)
    }
}

#[tauri::command]
pub fn desktop_plan(right: bool, desk: State<Desk>) -> Result<usize, String> {
    let list = icon_list()?;
    if unsafe { GetWindowLongW(list, -16) } & AUTO_ARRANGE != 0 {
        return Err("Turn off Auto arrange icons first".into());
    }
    *desk.right.lock().map_err(|e| e.to_string())? = right;
    Ok(count(list))
}

#[tauri::command]
pub fn desktop_apply(desk: State<Desk>) -> Result<usize, String> {
    let list = icon_list()?;
    let right = *desk.right.lock().map_err(|e| e.to_string())?;
    let old = positions(list)?;
    let total = count(list);
    if old.len() != total {
        return Err("I couldn't save the old layout".into());
    }
    let mut area = Rect::default();
    unsafe { SystemParametersInfoW(0x0030, 0, (&mut area as *mut Rect).cast(), 0) };
    let spacing = unsafe { SendMessageW(list, GET_SPACING, 0, 0) } as u32;
    let (width, height) = ((spacing & 0xFFFF) as i32, (spacing >> 16) as i32);
    let rows = ((area.bottom - area.top) / height.max(1)).max(1) as usize;
    for index in 0..total {
        let (column, row) = ((index / rows) as i32, (index % rows) as i32);
        let x = if right { area.right - (column + 1) * width } else { area.left + 16 + column * width };
        place(list, index, x, area.top + 2 + row * height);
    }
    *desk.before.lock().map_err(|e| e.to_string())? = old;
    Ok(total)
}

#[tauri::command]
pub fn desktop_undo(desk: State<Desk>) -> Result<usize, String> {
    let list = icon_list()?;
    let mut before = desk.before.lock().map_err(|e| e.to_string())?;
    if !before.is_empty() && before.len() != count(list) {
        return Err("Icons changed, so I can't undo".into());
    }
    let total = before.len();
    for (index, (x, y)) in before.drain(..).enumerate() {
        place(list, index, x, y);
    }
    Ok(total)
}