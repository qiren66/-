import apiClient from "./client"
import type { ApiResponse } from "@/types/api"
import type { User } from "@/types/user"

export async function getUsers(params?: { page?: number; pageSize?: number }) {
  const res = await apiClient.get<ApiResponse<User[]>>('/users', { params })
  return res.data.data
}

export async function getUserById(id: number) {
  const res = await apiClient.get<ApiResponse<User>>(`/users/${id}`)
  return res.data.data
}

export async function updateProfile(data: Partial<User>) {
  const res = await apiClient.put<ApiResponse<User>>("/users/profile", data)
  return res.data.data
}

// 管理员
export async function toggleUserStatus(id: number) {
  const res = await apiClient.patch<ApiResponse<User>>(`/users/${id}/toggle-status`)
  return res.data.data
}
