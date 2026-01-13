const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const fs = require("fs");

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
		// autoHideMenuBar: true,
		icon: path.join(__dirname, "electron.ico"),
		webPreferences: {
			preload: path.join(__dirname, "preload.cjs"),
		},
	});

	// 개발 모드 확인
	const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;

	if (isDev) {
		// 개발 모드: Vite 개발 서버에서 로드
		win.loadURL("http://localhost:5173");
		win.webContents.openDevTools(); // 개발자 도구 자동 열기
	} else {
		// 프로덕션 모드: 빌드된 파일 로드
		win.loadFile(path.join(__dirname, "../dist/index.html"));
	}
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

// 파일 저장 다이얼로그
ipcMain.handle("save-file", async (event, { defaultFileName, content }) => {
	const { filePath, canceled } = await dialog.showSaveDialog({
		defaultPath: defaultFileName,
		filters: [{ name: "JSON Files", extensions: ["json"] }],
	});

	if (canceled || !filePath) {
		return { success: false, canceled: true };
	}

	try {
		fs.writeFileSync(filePath, content, "utf-8");
		return { success: true, filePath };
	} catch (error) {
		return { success: false, error: error.message };
	}
});

// 파일 불러오기 다이얼로그
ipcMain.handle("load-file", async () => {
	const { filePaths, canceled } = await dialog.showOpenDialog({
		properties: ["openFile"],
		filters: [{ name: "JSON Files", extensions: ["json"] }],
	});

	if (canceled || filePaths.length === 0) {
		return { success: false, canceled: true };
	}

	try {
		const content = fs.readFileSync(filePaths[0], "utf-8");
		return { success: true, content };
	} catch (error) {
		return { success: false, error: error.message };
	}
});
