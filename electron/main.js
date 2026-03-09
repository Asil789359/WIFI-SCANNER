const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const log = require('electron-log');

// Configure logging
log.transports.file.level = 'info';
log.transports.file.maxSize = 10 * 1024 * 1024; // 10MB

// Log unhandled exceptions
process.on('uncaughtException', (error) => {
  log.error('Uncaught Exception:', error);
  app.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  log.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

let mainWindow;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  log.info('Creating main window...');

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0a0e17',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false,
    titleBarStyle: 'default',
    autoHideMenuBar: false
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../build/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    log.info('Window ready to show');
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Log any renderer errors
  mainWindow.webContents.on('crashed', (event, killed) => {
    log.error('Renderer process crashed:', { killed });
  });

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) =>('Failed to load {
    log.error:', { errorCode, errorDescription });
  });
}

app.whenReady().then(() => {
  log.info('App starting...');
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  log.info('All windows closed');
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers for Wi-Fi scanning simulation
ipcMain.handle('scan-networks', async () => {
  log.info('Scanning networks...');
  
  // Simulate scanning delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Return simulated network data for demonstration
  // In production, this would call actual Wi-Fi scanning APIs
  const networks = [
    {
      ssid: 'HomeNetwork_5G',
      bssid: 'A4:2B:8C:3D:5E:01',
      security: 'WPA3',
      signal: -45,
      channel: 36,
      frequency: '5GHz',
      vendor: 'Netgear'
    },
    {
      ssid: 'Office_WiFi',
      bssid: '00:1A:2B:3C:4D:5E',
      security: 'WPA2-Enterprise',
      signal: -52,
      channel: 6,
      frequency: '2.4GHz',
      vendor: 'Cisco'
    },
    {
      ssid: 'HomeWifi',
      bssid: 'B8:27:EB:12:34:56',
      security: 'WPA2-PSK',
      signal: -60,
      channel: 11,
      frequency: '2.4GHz',
      vendor: 'TP-Link'
    },
    {
      ssid: 'Guest_Network',
      bssid: 'C0:FF:EE:AB:CD:EF',
      security: 'WPA2-PSK',
      signal: -65,
      channel: 1,
      frequency: '2.4GHz',
      vendor: 'ASUS'
    },
    {
      ssid: 'Old_Router',
      bssid: 'DE:AD:BE:EF:00:01',
      security: 'WPA',
      signal: -72,
      channel: 3,
      frequency: '2.4GHz',
      vendor: 'Linksys'
    },
    {
      ssid: 'Vintage_Net',
      bssid: 'FE:DC:BA:98:76:54',
      security: 'WEP',
      signal: -78,
      channel: 6,
      frequency: '2.4GHz',
      vendor: 'D-Link'
    },
    {
      ssid: 'Coffee_Shop_Free',
      bssid: '11:22:33:44:55:66',
      security: 'Open',
      signal: -55,
      channel: 11,
      frequency: '2.4GHz',
      vendor: 'Unknown'
    },
    {
      ssid: 'Neighbor_5G',
      bssid: 'AA:BB:CC:DD:EE:FF',
      security: 'WPA3',
      signal: -48,
      channel: 149,
      frequency: '5GHz',
      vendor: 'Google'
    },
    {
      ssid: 'IoT_Device',
      bssid: '12:34:56:78:9A:BC',
      security: 'WPA2-PSK',
      signal: -82,
      channel: 6,
      frequency: '2.4GHz',
      vendor: 'Unknown'
    },
    {
      ssid: 'Secure_Office',
      bssid: 'AB:CD:EF:12:34:56',
      security: 'WPA2-Enterprise',
      signal: -58,
      channel: 44,
      frequency: '5GHz',
      vendor: 'Ubiquiti'
    }
  ];

  log.info(`Found ${networks.length} networks`);
  return networks;
});

ipcMain.handle('get-system-info', async () => {
  return {
    platform: process.platform,
    version: app.getVersion(),
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node
  };
});

log.info('Main process initialized');

