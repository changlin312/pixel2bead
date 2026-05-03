const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  saveFile: (buffer) => ipcRenderer.invoke("save-file", buffer),
});
