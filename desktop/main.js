
const { app, BrowserWindow } = require("electron");

const path = require("path");

function createWindow() {
    const window = new BrowserWindow({
        width: 1000,
        height: 700,
        title: "Luti",
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    window.loadURL("http://localhost:5173");
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
