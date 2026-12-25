mod desktop;
mod apps;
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(desktop::Desk::default())
        .setup(|app| {
            use tauri::Manager;
            if let Some(window) = app.get_webview_window("main") {
                window.set_ignore_cursor_events(true)?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            set_ignore_cursor_events,
            get_cursor_pos,
            desktop::desktop_plan,
            desktop::desktop_apply,
            desktop::desktop_undo,
            apps::open_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}