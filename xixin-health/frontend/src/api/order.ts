import apiClient from "./client"
import type { ApiResponse } from "@/types/api"
import type { Order } from "@/types/order"

export async function getOrders(params?: { status?: string }) {
  const res = await apiClient.get<ApiResponse<Order[]>>("/orders", { params })
  return res.data.data
}

export async function payOrder(id: number) {
  const res = await apiClient.put<ApiResponse<Order>>(`/orders/${id}/pay`)
  return res.data.data
}

export async function cancelOrder(id: number) {
  const res = await apiClient.put<ApiResponse<Order>>(`/orders/${id}/cancel`)
  return res.data.data
}

// 管理员
export async function getAdminOrders(params?: { page?: number; pageSize?: number; status?: string }) {
  const res = await apiClient.get<ApiResponse<any>>("/orders/admin/all", { params })
  return res.data.data
}
