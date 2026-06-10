import apiClient from "./client"
import type { ApiResponse } from "@/types/api"
import type { LoginRequest, RegisterRequest, AuthResponse, User } from "@/types/user"

// 登录
export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>("/auth/login", data)
  return res.data.data
}

// 注册
export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const res = await apiClient.post<ApiResponse<AuthResponse>>("/auth/register", data)
  return res.data.data
}

// 获取当前用户信息
export async function getProfile(): Promise<User> {
  const res = await apiClient.get<ApiResponse<User>>("/auth/profile")
  return res.data.data
}

// 修改密码
export async function changePassword(data: { oldPassword: string; newPassword: string; confirmPassword: string }): Promise<void> {
  await apiClient.put<ApiResponse<null>>("/auth/password", data)
}
