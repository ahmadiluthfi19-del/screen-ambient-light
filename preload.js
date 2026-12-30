
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktop", {
  setClickThrough: (enabled) => {
    ipcRenderer.send("set-click-through", enabled);
  },

  closeApp: () => {
    ipcRenderer.send("close-app");
  }
});
