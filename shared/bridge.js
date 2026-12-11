(function (global) {
  "use strict";

  const CHANNEL = "sc-unified";
  // Loading the bridge must never clear or modify persisted workspace data.
  // The BOM and Sales modules handle empty workspaces and their own migrations.
  // Keep this module side-effect-free with respect to browser storage.

  const MESSAGE_TYPES = Object.freeze({
    MODULE_READY: "sc:module-ready",
    DATA_CHANGED: "sc:data-changed",
    SAVE_STATUS: "sc:save-status",
    ENTITY_VISITED: "sc:entity-visited",
    ENTITY_CLEARED: "sc:entity-cleared",
    NAVIGATE_SHELL: "sc:navigate-shell",
    ON_SHOW: "sc:on-show",
    RELOAD_STORAGE: "sc:reload-storage",
    NAVIGATE: "sc:navigate",
    OPEN_COMPANY: "sc:open-company",
    OPEN_DIAGRAM: "sc:open-diagram",
    FOCUS_FACTORY: "sc:focus-factory",
    FOCUS_MARKET: "sc:focus-market",
    OPEN_SHIPMENT: "sc:open-shipment",
    FILE_SAVE_REQUEST: "sc:file-save-request",
    FILE_OPEN_REQUEST: "sc:file-open-request",
    FILE_RESPONSE: "sc:file-response"
  });

  function resolveTargetOrigin() {
    try {
      if (global.location && global.location.protocol !== "file:" && global.location.origin) {
        return global.location.origin;
      }
    } catch (_) {}
    return "*";
  }

  function isTrustedEvent(ev) {
    if (!ev || !ev.data || ev.data.channel !== CHANNEL || typeof ev.data.type !== "string") return false;
    try {
      if (global.location && global.location.protocol !== "file:") {
        if (ev.origin !== global.location.origin) return false;
      }
    } catch (_) {}
    return true;
  }

  function postToFrame(iframe, type, payload) {
    if (!iframe || !iframe.contentWindow) return false;
    try {
      iframe.contentWindow.postMessage(
        { channel: CHANNEL, source: "shell", type, payload: payload || {} },
        resolveTargetOrigin()
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  function postToParent(source, type, payload) {
    if (!global.parent || global.parent === global) return false;
    try {
      global.parent.postMessage(
        { channel: CHANNEL, source: source || "module", type, payload: payload || {} },
        resolveTargetOrigin()
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  function getDirectTauriInvoke() {
    try {
      const fn = global.__TAURI__ && global.__TAURI__.core && global.__TAURI__.core.invoke;
      return typeof fn === "function" ? fn : null;
    } catch (_) {
      return null;
    }
  }

  function isEmbeddedInTauri() {
    if (!global.parent || global.parent === global) return false;
    try {
      const fn = global.parent.__TAURI__ && global.parent.__TAURI__.core && global.parent.__TAURI__.core.invoke;
      return typeof fn === "function";
    } catch (_) {
      return false;
    }
  }

  function hasNativeFileIO() {
    return Boolean(getDirectTauriInvoke() || isEmbeddedInTauri());
  }

  function inferModuleSource(explicitSource) {
    if (explicitSource) return explicitSource;
    try {
      const p = String((global.location && global.location.pathname) || "");
      if (p.includes("/modules/bom/")) return "bom";
      if (p.includes("/modules/sales/")) return "sales";
    } catch (_) {}
    return "module";
  }

  const pendingFileRequests = new Map();
  let fileResponseListenerBound = false;
  let fileRequestCounter = 0;

  function ensureFileResponseListener() {
    if (fileResponseListenerBound || typeof global.addEventListener !== "function") return;
    fileResponseListenerBound = true;
    global.addEventListener("message", ev => {
      if (!isTrustedEvent(ev)) return;
      if (global.parent && global.parent !== global && ev.source !== global.parent) return;
      const msg = ev.data;
      if (msg.source !== "shell" || msg.type !== MESSAGE_TYPES.FILE_RESPONSE) return;
      const payload = msg.payload || {};
      const entry = pendingFileRequests.get(payload.requestId);
      if (!entry) return;
      pendingFileRequests.delete(payload.requestId);
      if (payload.ok) entry.resolve(payload.result);
      else entry.reject(new Error(payload.error || "File operation failed"));
    });
  }

  function requestParentFileIO(source, type, payload) {
    ensureFileResponseListener();
    const requestId = `file_${Date.now()}_${++fileRequestCounter}`;
    return new Promise((resolve, reject) => {
      pendingFileRequests.set(requestId, { resolve, reject });
      const sent = postToParent(
        inferModuleSource(source),
        type,
        Object.assign({ requestId }, payload || {})
      );
      if (!sent) {
        pendingFileRequests.delete(requestId);
        reject(new Error("Desktop host bridge is unavailable"));
      }
    });
  }

  async function saveTextFile(options) {
    const opts = options || {};
    const content = String(opts.content ?? "");
    const defaultName = opts.defaultName || "backup.json";
    const payload = {
      title: opts.title || "Save File",
      defaultName,
      filterName: opts.filterName || "JSON Files",
      extensions: Array.isArray(opts.extensions) ? opts.extensions : ["json"],
      content
    };

    const directInvoke = getDirectTauriInvoke();
    if (directInvoke) {
      const savedPath = await directInvoke("save_text_file", payload);
      return { mode: "native", saved: Boolean(savedPath), path: savedPath || null };
    }
    if (isEmbeddedInTauri()) {
      const savedPath = await requestParentFileIO(opts.source, MESSAGE_TYPES.FILE_SAVE_REQUEST, payload);
      return { mode: "native", saved: Boolean(savedPath), path: savedPath || null };
    }

    const blob = new Blob([content], { type: opts.mimeType || "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = defaultName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { mode: "browser", saved: true, path: null };
  }

  async function openTextFile(options) {
    const opts = options || {};
    const payload = {
      title: opts.title || "Open File",
      filterName: opts.filterName || "JSON Files",
      extensions: Array.isArray(opts.extensions) ? opts.extensions : ["json"],
      maxBytes: typeof opts.maxBytes === "number" ? opts.maxBytes : null
    };

    const directInvoke = getDirectTauriInvoke();
    if (directInvoke) {
      const file = await directInvoke("open_text_file", payload);
      return { mode: "native", cancelled: !file, file: file || null };
    }
    if (isEmbeddedInTauri()) {
      const file = await requestParentFileIO(opts.source, MESSAGE_TYPES.FILE_OPEN_REQUEST, payload);
      return { mode: "native", cancelled: !file, file: file || null };
    }

    return { mode: "browser", cancelled: false, file: null };
  }

  const SCBridge = Object.freeze({
    CHANNEL,
    MESSAGE_TYPES,
    resolveTargetOrigin,
    isTrustedEvent,
    postToFrame,
    postToParent,
    hasNativeFileIO,
    saveTextFile,
    openTextFile
  });

  global.SCBridge = SCBridge;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = SCBridge;
  }
})(typeof window !== "undefined" ? window : globalThis);
