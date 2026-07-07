// src/renderer/src/App.tsx
import { useState, JSX } from 'react'
import { LoginScreen } from './features/auth/LoginScreen'
import { MainPosScreen } from './features/pos/MainPosScreen'

export default function App(): JSX.Element {
  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    return localStorage.getItem('session_user')
  })


  // Khôi phục session nhân viên nếu app bị reload/f5 khi dev


  const handleLoginSuccess = (username: string) => {
    setCurrentUser(username)
    localStorage.setItem('session_user', username)
  }

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem('session_user')
  }

  // Luồng phân chia màn hình hiển thị chính
  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />
  }

  return <MainPosScreen user={currentUser} onLogout={handleLogout} />
}
