const { app, BrowserWindow } = require("electron");
const path = require("path");
const { spawn } = require("child_process");

let pyProcess;

function startPythonServer() {
	const exePath = path.join(process.resourcesPath, "backend", "fastapi-server.exe");

	pyProcess = spawn(exePath, [], {
		stdio: "ignore",
	});
}

function createWindow() {
	const win = new BrowserWindow({
		title: "Query View",
		width: 1920,
		height: 1080,
		autoHideMenuBar: true,
		icon: path.join(__dirname, "electron.ico"),
		webPreferences: {
			preload: path.join(__dirname, "preload.cjs"),
		},
	});

	win.loadFile(path.join(__dirname, "../dist/index.html"));
}

app.whenReady().then(() => {
	startPythonServer();
	createWindow();
});

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
	if (pyProcess) pyProcess.kill();
});
