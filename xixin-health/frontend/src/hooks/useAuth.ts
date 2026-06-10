import { useNavigate, useSearchParams } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import * as authApi from "@/api/auth"
import type { LoginRequest, RegisterRequest } from "@/types/user"

export function useAuth() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { token, user, isAuthenticated, setAuth, logout: clearAuth } = useAuthStore()

  const login = async (params: LoginRequest) => {
    const res = await authApi.login(params)
    setAuth(res.token, res.user)
    const redirect = searchParams.get("redirect")
    if (redirect) {
      navigate(redirect)
    } else {
      navigate(res.user.role === "admin" ? "/admin" : "/dashboard")
    }
  }

  const register = async (params: RegisterRequest) => {
    const res = await authApi.register(params)
    setAuth(res.token, res.user)
    navigate("/dashboard")
  }

  const logout = () => {
    clearAuth()
    navigate("/login")
  }

  return { token, user, isAuthenticated, login, register, logout }
}
