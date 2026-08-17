const { app, BrowserWindow, systemPreferences } = require('electron');
const path = require('path');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Spiderzir — Live AR Studio',
    backgroundColor: '#090b10',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
  });

  // Handle camera permission requests on desktop platforms
  if (process.platform === 'darwin') {
    systemPreferences.askForMediaAccess('camera').then(granted => {
      console.log('macOS camera permission granted:', granted);
    });
  }

  // Load production dist output or localhost dev server
  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
