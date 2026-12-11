use serde::Serialize;
use tauri::WebviewWindowBuilder;
use tauri_plugin_dialog::DialogExt;

#[derive(Serialize)]
struct OpenedTextFile {
    name: String,
    path: String,
    content: String,
}

fn clean_extensions(extensions: Option<Vec<String>>) -> Vec<String> {
    extensions
        .unwrap_or_default()
        .into_iter()
        .map(|ext| ext.trim().trim_start_matches('.').to_string())
        .filter(|ext| !ext.is_empty())
        .collect()
}

#[tauri::command]
async fn save_text_file(
    app: tauri::AppHandle,
    title: Option<String>,
    default_name: Option<String>,
    filter_name: Option<String>,
    extensions: Option<Vec<String>>,
    content: String,
) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let mut builder = app.dialog().file();
        if let Some(t) = title.filter(|s| !s.trim().is_empty()) {
            builder = builder.set_title(&t);
        }
        if let Some(name) = default_name.filter(|s| !s.trim().is_empty()) {
            builder = builder.set_file_name(&name);
        }
        let cleaned = clean_extensions(extensions);
        if !cleaned.is_empty() {
            let ext_refs: Vec<&str> = cleaned.iter().map(|s| s.as_str()).collect();
            let label = filter_name
                .filter(|s| !s.trim().is_empty())
                .unwrap_or_else(|| "Files".to_string());
            builder = builder.add_filter(&label, &ext_refs);
        }
        let Some(file_path) = builder.blocking_save_file() else {
            return Ok(None);
        };
        let path = file_path.into_path().map_err(|e| e.to_string())?;
        std::fs::write(&path, content.as_bytes()).map_err(|e| e.to_string())?;
        Ok(Some(path.to_string_lossy().into_owned()))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn open_text_file(
    app: tauri::AppHandle,
    title: Option<String>,
    filter_name: Option<String>,
    extensions: Option<Vec<String>>,
    max_bytes: Option<u64>,
) -> Result<Option<OpenedTextFile>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let mut builder = app.dialog().file();
        if let Some(t) = title.filter(|s| !s.trim().is_empty()) {
            builder = builder.set_title(&t);
        }
        let cleaned = clean_extensions(extensions);
        if !cleaned.is_empty() {
            let ext_refs: Vec<&str> = cleaned.iter().map(|s| s.as_str()).collect();
            let label = filter_name
                .filter(|s| !s.trim().is_empty())
                .unwrap_or_else(|| "Files".to_string());
            builder = builder.add_filter(&label, &ext_refs);
        }
        let Some(file_path) = builder.blocking_pick_file() else {
            return Ok(None);
        };
        let path = file_path.into_path().map_err(|e| e.to_string())?;
        if let Some(limit) = max_bytes {
            let meta = std::fs::metadata(&path).map_err(|e| e.to_string())?;
            if meta.len() > limit {
                return Err(format!(
                    "File exceeds {} MB limit",
                    (limit / (1024 * 1024)).max(1)
                ));
            }
        }
        let content = std::fs::read_to_string(&path).map_err(|e| e.to_string())?;
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_else(|| path.to_string_lossy().into_owned());
        Ok(Some(OpenedTextFile {
            name,
            path: path.to_string_lossy().into_owned(),
            content,
        }))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![save_text_file, open_text_file])
        .setup(|app| {
            let win_cfg = app
                .config()
                .app
                .windows
                .first()
                .cloned()
                .expect("main window config missing");
            WebviewWindowBuilder::from_config(app.handle(), &win_cfg)?
                .on_download(|_webview, _event| true)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Supply Chain application");
}
