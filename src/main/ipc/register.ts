import { ipcMain } from 'electron'
import { authController } from '../controllers/auth.controller'
import { orderController } from '../controllers/order.controller'
import mainAxiosClient from '../config/mainAxiosClient'

export function registerIpcHandlers(): void {
  // Register IPC handlers for token management
  ipcMain.handle('save-secure-token', (_event, token) => authController.saveToken(token))
  ipcMain.handle('get-secure-token', () => authController.getToken())
  ipcMain.handle('delete-secure-token', () => authController.deleteToken())

  // Register IPC handlers for order management
  ipcMain.handle('save-order-offline', (_event, order) => orderController.saveOrderOffline(order))
  ipcMain.handle('get-all-orders-offline', () => orderController.getAllOrdersOffline())
  ipcMain.handle('clear-orders-offline', () => orderController.clearOrdersOffline())
  ipcMain.handle('delete-order-offline', (_event, orderId) =>
    orderController.deleteOrderOffline(orderId)
  )

  // Ta sẽ dùng Electron Main Process làm trung gian để gọi API, và trả về dữ liệu cho Renderer Process.
  // Đăng ký cổng nhận request lấy categories sản phẩm
  ipcMain.handle('api:get-categories', async () => {
    const res = await mainAxiosClient.get('/Category/CustomerWeb/GetAll')
    return res.data
  })
  //  Đăng lý cổng nhận request lấy products theo categoryId
  ipcMain.handle('api:get-products-by-category', async (_event, categoryId) => {
    const res = await mainAxiosClient.get('/Product/CustomerWeb/GetAll', {
      params: {
        CategoryId: categoryId,
        Status: true
      }
    })
    return res.data
  })
}
