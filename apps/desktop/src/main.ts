import { app, BrowserWindow, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Desktop uses v19 account login first (not the public landing). Dev loads via Vite :5173
 * so CSS/assets match the browser; after sign-in, login.js sends users to Studio.
 */
const DEFAULT_DESKTOP_URL = 'http://127.0.0.1:5173/account/';

function resolveStartUrl() {
  if (process.env.FRAMEKIT_DESKTOP_URL) return process.env.FRAMEKIT_DESKTOP_URL;
  if (process.env.FRAMEKIT_STUDIO_URL) return process.env.FRAMEKIT_STUDIO_URL;
  if (!app.isPackaged) return DEFAULT_DESKTOP_URL;
  return `file://${path.join(process.resourcesPath, 'web', 'account', 'index.html')}`;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 360,
    minHeight: 600,
    title: 'FrameKit',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'deny' };
  });

  void win.loadURL(resolveStartUrl());
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});