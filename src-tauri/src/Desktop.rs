// desktop.rs: sorts loose files on the Desktop into "Mimi Sorted" folders.
// Never deletes, never overwrites, never reads file contents, never uses the network.
// Only a file count goes to the web page, never names or paths.
use std::{fs, path::PathBuf, sync::Mutex};
use tauri::{AppHandle, Manager, State};

#[derive(Default)]
pub struct Desk {
    plan: Mutex<Vec<(PathBuf, PathBuf)>>,
    done: Mutex<Vec<(PathBuf, PathBuf)>>, // kept in memory only, for undo
}

fn category(ext: &str) -> Option<&'static str> {
    Some(match ext {
        "lnk" | "url" | "desktop" | "ini" => return None, // leave shortcuts alone
        "png" | "jpg" | "jpeg" | "gif" | "webp" | "svg" => "Images",
        "pdf" | "doc" | "docx" | "txt" | "md" | "ppt" | "pptx" | "xls" | "xlsx" | "csv" => "Documents",
        "mp4" | "mkv" | "mov" | "mp3" | "wav" => "Media",
        "zip" | "rar" | "7z" | "tar" | "gz" => "Archives",
        _ => "Other",
    })
}

#[tauri::command]
pub fn desktop_plan(app: AppHandle, desk: State<Desk>) -> Result<usize, String> {
    let root = app.path().desktop_dir().map_err(|e| e.to_string())?;
    let mut plan = Vec::new();
    for entry in fs::read_dir(&root).map_err(|e| e.to_string())?.flatten() {
        let name = entry.file_name();
        // Skips folders, links and hidden files
        let is_file = entry.file_type().map(|t| t.is_file()).unwrap_or(false);
        if !is_file || name.to_string_lossy().starts_with('.') {
            continue;
        }
        let from = entry.path();
        let ext = from.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_default();
        if let Some(folder) = category(&ext) {
            let to = root.join("Mimi Sorted").join(folder).join(&name);
            if !to.exists() {
                plan.push((from, to));
            }
        }
    }
    let count = plan.len();
    *desk.plan.lock().map_err(|e| e.to_string())? = plan;
    Ok(count)
}

#[tauri::command]
pub fn desktop_apply(desk: State<Desk>) -> Result<usize, String> {
    let plan = std::mem::take(&mut *desk.plan.lock().map_err(|e| e.to_string())?);
    let mut done = Vec::new();
    for (from, to) in plan {
        let ready = to.parent().map(|p| fs::create_dir_all(p).is_ok()).unwrap_or(false);
        if ready && !to.exists() && fs::rename(&from, &to).is_ok() {
            done.push((from, to));
        }
    }
    let count = done.len();
    if count > 0 {
        *desk.done.lock().map_err(|e| e.to_string())? = done;
    }
    Ok(count)
}

#[tauri::command]
pub fn desktop_undo(desk: State<Desk>) -> Result<usize, String> {
    let done = std::mem::take(&mut *desk.done.lock().map_err(|e| e.to_string())?);
    let mut count = 0;
    for (from, to) in done {
        if !from.exists() && fs::rename(&to, &from).is_ok() {
            count += 1;
        }
    }
    Ok(count)
}