// apps.rs: opens only the apps listed here (Windows).
// The web page sends a name; it can never send a path, a file or arguments.
use std::{os::windows::process::CommandExt, process::Command};

// name you type => what Windows starts. Add your own apps here.
const APPS: &[(&str, &str)] = &[
    ("notepad", "notepad"),
    ("calculator", "calc"),
    ("paint", "mspaint"),
    ("chrome", "chrome"),
    ("edge", "msedge"),
    ("vs code", "code"),
    ("vscode", "code"),
    ("spotify", "spotify:"),
    ("settings", "ms-settings:"),
    ("clock", "ms-clock:"),
];

#[tauri::command]
pub fn open_app(name: String) -> Result<(), String> {
    let (_, target) = APPS
        .iter()
        .find(|(known, _)| *known == name)
        .ok_or("That app isn't on my list")?;
    const CREATE_NO_WINDOW: u32 = 0x08000000;
    // Only the fixed text above ever reaches this command
    let status = Command::new("cmd")
        .args(["/C", "start", "", target])
        .creation_flags(CREATE_NO_WINDOW)
        .status()
        .map_err(|_| "I couldn't open it")?;
    if status.success() { Ok(()) } else { Err("I couldn't find that app".into()) }
}