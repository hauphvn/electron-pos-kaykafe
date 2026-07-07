// src/renderer/src/components/LoginScreen.tsx
import React, { JSX, useState } from 'react'

interface LoginScreenProps {
  onLoginSuccess: (username: string) => void
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps): JSX.Element {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    // MOCK ACC: admin / 123456
    if (username === 'admin' && password === '123456') {
      try {
        // MỚI: Tạo một mã token mẫu (giả lập giống như JWT từ server .NET trả về)
        const mockJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mockTokenForAdminKayKafe2026'

        // MỚI: Gọi cầu nối IPC xuống Electron Main Process để dùng safeStorage mã hóa ổ cứng
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        if (window.api && typeof window.api.saveSecureToken === 'function') {
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          const saveResult = await window.api.saveSecureToken(mockJwtToken)

          if (saveResult && !saveResult.success) {
            console.warn('Cảnh báo lưu Token xuống safeStorage thất bại:', saveResult.error)
            // Vẫn cho qua nếu đây là môi trường Dev, nhưng in log để theo dõi
          } else {
            console.log('=== Đã mã hóa và lưu trữ Secure Token thành công xuống OS ===')
          }
        } else {
          // Phòng hờ nếu bạn chạy test trên trình duyệt Web thuần không có Electron Context
          localStorage.setItem('fallback_token', mockJwtToken)
        }
      } catch (tokenErr) {
        console.error('Lỗi khi xử lý lưu token hệ thống:', tokenErr)
      }

      // Tiếp tục luồng chuyển đổi trạng thái giao diện sang màn hình POS chính
      onLoginSuccess(username)
    } else {
      setError('Tài khoản hoặc mật khẩu không chính xác! (Gợi ý: admin / 123456)')
    }
  }

  return (
    <div className="flex items-center justify-center h-screen w-screen bg-transparent text-gray-800">
      <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-xl border border-gray-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-amber-600 tracking-tight">
            KAYKAFÉ POS SYSTEM
          </h1>
          <p className="text-gray-500 mt-2 text-sm">Vui lòng đăng nhập hệ thống bán hàng</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Tài khoản</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập tài khoản..."
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition text-gray-800"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition text-gray-800"
              required
            />
          </div>

          {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

          <button
            type="submit"
            className="w-full bg-amber-500 text-white font-bold py-3 rounded-lg hover:bg-amber-600 shadow-md shadow-amber-500/10 transition cursor-pointer"
          >
            Đăng Nhập
          </button>
        </form>
      </div>
    </div>
  )
}
