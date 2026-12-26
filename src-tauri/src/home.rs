// home.rs: the home window, and the commands to launch, return and quit
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{App, AppHandle, Manager, WebviewUrl, WebviewWindowBuilder, Window, WindowEvent};

static PET_OUT: AtomicBool = AtomicBool::new(false);

pub fn setup(app: &mut App) -> Result<(), Box<dyn std::error::Error>> {
    if let Some(pet) = app.get_webview_window("main") {
        pet.set_ignore_cursor_events(true)?;
    }
    WebviewWindowBuilder::new(app, "home", WebviewUrl::App("home.html".into()))
        .title("Mimi")
        .inner_size(560.0, 660.0)
        .center()
        .build()?;
    Ok(())
}

// Closing the home window only hides it, and quits if no cat is out
pub fn on_window_event(window: &Window, event: &WindowEvent) {
    if window.label() != "home" {
        return;
    }
    if let WindowEvent::CloseRequested { api, .. } = event {
        api.prevent_close();
        let app = window.app_handle();
        if PET_OUT.load(Ordering::Relaxed) {
            let _ = window.hide();
        } else {
            app.exit(0);
        }
    }
}

#[tauri::command]
pub fn launch_pet(app: AppHandle) -> Result<(), String> {
    let pet = app.get_webview_window("main").ok_or("No pet window")?;
    // Marks the cat as launched, then reloads so it picks up the chosen style
    pet.eval("sessionStorage.setItem('mimi.out', '1'); location.reload()")
        .map_err(|e| e.to_string())?;
    pet.show().map_err(|e| e.to_string())?;
    pet.set_always_on_top(true).map_err(|e| e.to_string())?;
    PET_OUT.store(true, Ordering::Relaxed);
    if let Some(home) = app.get_webview_window("home") {
        home.hide().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
pub fn show_home(app: AppHandle) -> Result<(), String> {
    let home = app.get_webview_window("home").ok_or("No home window")?;
    home.show().map_err(|e| e.to_string())?;
    home.set_focus().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn quit_app(app: AppHandle) {
    app.exit(0);
}