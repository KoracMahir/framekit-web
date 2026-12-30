"use strict";
const electron = require("electron");
const path = require("node:path");
const node_url = require("node:url");
var _documentCurrentScript = typeof document !== "undefined" ? document.currentScript : null;
var _isNode = typeof document === "undefined" || typeof module === "object" && module !== null && typeof module.require === "function";
const __dirname$1 = path.dirname(node_url.fileURLToPath(_isNode ? require("url").pathToFileURL(__filename).href : _documentCurrentScript && _documentCurrentScript.tagName.toUpperCase() === "SCRIPT" && _documentCurrentScript.src || new URL("main.js", document.baseURI).href));
const DEFAULT_DESKTOP_URL = "http://127.0.0.1:5173/account/";
function resolveStartUrl() {
  if (process.env.FRAMEKIT_DESKTOP_URL) return process.env.FRAMEKIT_DESKTOP_URL;
  if (process.env.FRAMEKIT_STUDIO_URL) return process.env.FRAMEKIT_STUDIO_URL;
  if (!electron.app.isPackaged) return DEFAULT_DESKTOP_URL;
  return `file://${path.join(process.resourcesPath, "web", "account", "index.html")}`;
}
function createWindow() {
  const win = new electron.BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 360,
    minHeight: 600,
    title: "FrameKit",
    webPreferences: {
      preload: path.join(__dirname$1, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      electron.shell.openExternal(url);
      return { action: "deny" };
    }
    return { action: "deny" };
  });
  void win.loadURL(resolveStartUrl());
}
electron.app.whenReady().then(createWindow);
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
electron.app.on("activate", () => {
  if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
});
