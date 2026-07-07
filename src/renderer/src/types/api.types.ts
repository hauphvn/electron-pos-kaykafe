export interface ApiResponse<T = any> {
  success: boolean
  data: T
  message: string | null
  errorCode: string | null
  errors: any | null
}
