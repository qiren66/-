import { Navigate, useLocation } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import type { ReactNode } from "react"

interface AuthGuardProps {
  children: ReactNode
  requiredRole?: "user" | "admin"
}

function isTokenExpired(token: string | null): boolean {
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    if (!payload.exp) return false
    // 留 30 秒缓冲
    return payload.exp * 1000 < Date.now() + 30000
  } catch {
    return true
  }
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { isAuthenticated, user, token, logout } = useAuthStore()
  const location = useLocation()

  // Token 过期自动登出
  if (isAuthenticated && isTokenExpired(token)) {
    logout()
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
