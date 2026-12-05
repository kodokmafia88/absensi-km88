const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(app.getPath('userData'), 'database.db'));
require('./modules/db')(db);

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 850,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile('src/index.html');
}

app.whenReady().then(() => {
  require('./modules/auth')(ipcMain, db);
  require('./modules/karyawan')(ipcMain, db);
  require('./modules/absensi')(ipcMain, db);
  require('./modules/jobdesk')(ipcMain, db);
  require('./modules/dashboard')(ipcMain, db);

  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});