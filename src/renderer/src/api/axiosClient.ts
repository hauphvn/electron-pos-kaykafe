import axios, { AxiosResponse, InternalAxiosRequestConfig } from 'axios'

const axiosClient = axios.create({
  baseURL: import.meta.env.MAIN_VITE_API_URL,
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor to handle request
axiosClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    try {
      // 1. Đính kèm X-API-Key từ biến môi trường (nếu có)
      const apiKey = import.meta.env.MAIN_VITE_API_KEY
      if (apiKey) {
        config.headers.set('X-API-Key', apiKey)
      }

      // 2. Kiểm tra window và window.api có tồn tại không
      if (typeof window === 'undefined' || !window.api) {
        console.warn('Cảnh báo: window.api không tồn tại. Không thể lấy token.')
        return config
      }

      // 3. Lấy token an toàn từ Electron Main Process
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const result = await window.api.getSecureToken()
      if (result && result.success && result.data) {
        config.headers.set('Authorization', `Bearer ${result.data}`)
      }
    } catch (e) {
      console.warn('Cảnh báo interceptor token:', e)
    }

    // FIX LỖI: Luôn luôn phải trả về config ở cuối hàm (nằm ngoài block try-catch)
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor to handle response
axiosClient.interceptors.response.use(
  (response: AxiosResponse) => response.data,
  async (error) => {
    // Xử lý khi token hết hạn (Mã 401)
    if (error && error.response?.status === 401) {
      if (typeof window !== 'undefined' && window.api) {
        // FIX LỖI: Đổi từ deleteTokenSecurely sang deleteSecureToken cho đúng file preload
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await window.api.deleteSecureToken()
      }
      console.log('Phiên đăng nhập đã hết hạn. Do token không hợp lệ.')
    }

    // Trả về cấu trúc lỗi chuẩn format .NET mà bạn mong muốn
    return Promise.resolve({
      success: false,
      data: null,
      message: error.response?.data?.message || error.message || 'Lỗi kết nối',
      errorCode: error.response?.data?.errorCode || 'HTTP_ERROR',
      errors: error.response?.data?.errors || null
    })
  }
)

export default axiosClient
