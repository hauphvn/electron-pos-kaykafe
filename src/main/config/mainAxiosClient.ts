import axios, { AxiosResponse } from 'axios'

const mainAxiosClient = axios.create({
  baseURL: import.meta.env.MAIN_VITE_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': import.meta.env.MAIN_VITE_X_API_KEY
  }
})

mainAxiosClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return {
      ...response,
      data: {
        success: true,
        data: response.data.data || response.data,
        message: response.data.message || 'Thành công',
        errorCode: response.data.errorCode || 'SUCCESS',
        errors: response.data.errors || null
      }
    }
  },
  (error) => {
    const fallbackResponse: AxiosResponse = error.response || {
      data: null,
      status: 500,
      statusText: 'Internal Server Error',
      headers: {},
      config: error.config || {}
    }
    return Promise.resolve({
      ...fallbackResponse,
      data: {
        success: false,
        data: null,
        message: error.response?.data?.message || error.message || 'Lỗi kết nối từ Main Process',
        errorCode: error.response?.data?.errorCode || 'HTTP_ERROR',
        errors: error.response?.data?.errors || null
      }
    })
  }
)

export default mainAxiosClient;
