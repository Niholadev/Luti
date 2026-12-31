
const { app, BrowserWindow } = require("electron");

const path = require("path");

function createWindow() {
    const window = new BrowserWindow({
        width: 1180,
        height: 740,
        minWidth: 920,
        minHeight: 620,
        backgroundColor: "#0B162C",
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
