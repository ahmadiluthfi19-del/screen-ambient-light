
const {
  app,
  BrowserWindow,
  screen,
  ipcMain,
  globalShortcut
} = require("electron");

const path = require("path");

let mainWindow;
let clickThrough = false;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().bounds;

  mainWindow = new BrowserWindow({
    x: 0,
    y: 0,
    width,
    height,
    frame: false,
    transparent: true,
    resizable: false,
    fullscreen: false,
    alwaysOnTop: true,
    backgroundColor: "#00000000",

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setAlwaysOnTop(true, "screen-saver");
  mainWindow.loadFile("index.html");

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  globalShortcut.register("CommandOrControl+Shift+L", () => {
    if (!mainWindow) return;

    clickThrough = !clickThrough;

    mainWindow.setIgnoreMouseEvents(clickThrough, {
      forward: true
    });

    console.log(
      clickThrough
        ? "Click-through: ON"
        : "Click-through: OFF"
    );
  });
});

ipcMain.on("set-click-through", (event, enabled) => {
  if (!mainWindow) return;

  clickThrough = Boolean(enabled);

  mainWindow.setIgnoreMouseEvents(clickThrough, {
    forward: true
  });
});

ipcMain.on("close-app", () => {
  app.quit();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  app.quit();
});
