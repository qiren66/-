import axios from "axios"
import { useAuthStore } from "@/store/authStore"

const apiClient = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
})

// 请求拦截器：添加 JWT Token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    console.error("Request error:", error)
    return Promise.reject(error)
  }
)

// 响应拦截器：处理错误
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response
      if (status === 401) {
        // 避免在登录页面循环跳转
        const currentPath = window.location.pathname
        if (!currentPath.startsWith("/login") && !currentPath.startsWith("/register")) {
          useAuthStore.getState().logout()
          // 使用 history API 避免全页刷新
          window.history.pushState({}, "", `/login?redirect=${encodeURIComponent(currentPath)}`)
          window.dispatchEvent(new PopStateEvent("popstate"))
        }
      }
    }
    console.error("API Error:", error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export default apiClient
