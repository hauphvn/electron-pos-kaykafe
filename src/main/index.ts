import { app, shell, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { initDatabase } from './config/database'
import { registerIpcHandlers } from './ipc/register'

function createWindow(): void {
  // Get screen size of windows or macOS
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.workAreaSize
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: width,
    height: height,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      webSecurity: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // 1. Chỉnh sửa Request Header TRƯỚC khi gửi đi
  mainWindow.webContents.session.webRequest.onBeforeSendHeaders((details, callback) => {
    const { requestHeaders } = details

    // Đánh lừa Cloudflare Tunnel: Thay thế Origin của localhost thành tên miền thật của API
    // Điều này khiến Cloudflare nghĩ request xuất phát nội bộ từ hệ thống
    requestHeaders['Origin'] = 'https://testapiv3.kaykafe.com'
    requestHeaders['origin'] = 'https://testapiv3.kaykafe.com'

    // Giả lập thêm User-Agent giống hệt như các client độc lập (Bruno/Postman)
    requestHeaders['User-Agent'] =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Bruno/1.0'

    callback({ requestHeaders })
  })

  // 2. Chỉnh sửa Response Header KHI NHẬN VỀ (Bypass luật Credential của Chromium)
  mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    // Thu thập lại header gốc từ server trả về
    const responseHeaders = { ...details.responseHeaders }

    // 🔥 THAY ĐỔI QUAN TRỌNG: Thay vì dùng '*', ta trả về chính xác URL nguồn của Vite
    // hoặc ép trùng khớp hoàn toàn với Origin đã gửi đi để Chromium chấp nhận .AllowCredentials()
    responseHeaders['Access-Control-Allow-Origin'] = ['http://localhost:5173']
    responseHeaders['Access-Control-Allow-Headers'] = ['*']
    responseHeaders['Access-Control-Allow-Methods'] = ['GET, POST, PUT, DELETE, OPTIONS']
    responseHeaders['Access-Control-Allow-Credentials'] = ['true']

    callback({ responseHeaders })
  })
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  // 1. Run init database
  initDatabase()
  // 2. Trigger all handlers from controllers
  registerIpcHandlers()


  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
