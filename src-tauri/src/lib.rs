use std::os::windows::process::CommandExt;
use std::process::Command;

#[repr(C)]
struct POINT {
    x: i32,
    y: i32,
}

unsafe extern "system" {
    fn GetCursorPos(lpPoint: *mut POINT) -> i32;
}

#[tauri::command]
fn set_ignore_cursor_events(window: tauri::Window, ignore: bool) -> Result<(), String> {
    window
        .set_ignore_cursor_events(ignore)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn get_cursor_pos() -> (i32, i32) {
    let mut pt = POINT { x: 0, y: 0 };
    unsafe {
        GetCursorPos(&mut pt);
    }
    (pt.x, pt.y)
}

#[tauri::command]
fn kill_app(process_name: String) -> Result<String, String> {
    const CREATE_NO_WINDOW: u32 = 0x08000000;

    let output = Command::new("taskkill")
        .args(["/F", "/IM", &process_name])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok(format!("Closed {}", process_name))
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            set_ignore_cursor_events,
            get_cursor_pos,
            kill_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}