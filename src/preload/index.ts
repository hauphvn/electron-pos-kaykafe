// src/preload/index.ts
import { contextBridge, ipcRenderer } from 'electron' // MỚI: Import thêm ipcRenderer
import { electronAPI } from '@electron-toolkit/preload'

// Các API tùy biến nối mạch liên thông từ React xuống Main Process
const api = {
  // 1. Nhóm Bảo mật mã hóa Token (Dùng cho Login / Axios Interceptor)
  saveSecureToken: (token: string) => ipcRenderer.invoke('save-secure-token', token),
  getSecureToken: () => ipcRenderer.invoke('get-secure-token'),
  deleteSecureToken: () => ipcRenderer.invoke('delete-secure-token'),

  // 2. Nhóm Offline-First SQLite (Dùng khi mất mạng bấm xuất hóa đơn)
  saveOrderOffline: (order: any) => ipcRenderer.invoke('save-order-offline', order),
  getAllOrdersOffline: () => ipcRenderer.invoke('get-all-orders-offline'),
  clearOrdersOffline: () => ipcRenderer.invoke('clear-orders-offline'),
  deleteOrderOffline: (orderId: string) => ipcRenderer.invoke('delete-order-offline', orderId),
  // 3. Hàm kiểm tra trạng thái mạng vật lý của máy khách
  isOnline: () => navigator.onLine,

  // Hàm gọi api xuyên qua lớp bảo mật chrome
  fetchCategoriesFromMain: () => ipcRenderer.invoke('api:get-categories'),
  fetchProductsByCategoryFromMain: (categoryId: string) => ipcRenderer.invoke('api:get-products-by-category', categoryId)
}

// Giữ nguyên đoạn logic expose mặc định bên dưới của bạn
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api) // Nạp object api đầy đủ ở trên vào window.api
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
