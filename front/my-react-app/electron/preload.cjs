const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
	send: (channel, data) => ipcRenderer.send(channel, data),
	on: (channel, callback) => ipcRenderer.on(channel, (_, data) => callback(data)),
});

// 파일 저장/불러오기 API
contextBridge.exposeInMainWorld("electronAPI", {
	saveFile: ({ defaultFileName, content }) => ipcRenderer.invoke("save-file", { defaultFileName, content }),
	loadFile: () => ipcRenderer.invoke("load-file"),
});
