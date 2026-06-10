import apiClient from "./client"
import type { ApiResponse } from "@/types/api"
import type { HealthPackage, Appointment, CreateAppointmentRequest } from "@/types/appointment"

export async function getPackages() {
  const res = await apiClient.get<ApiResponse<HealthPackage[]>>("/appointments/packages")
  return res.data.data
}

export async function getAppointments(params?: { status?: string }) {
  const res = await apiClient.get<ApiResponse<Appointment[]>>("/appointments", { params })
  return res.data.data
}

export async function createAppointment(data: CreateAppointmentRequest) {
  const res = await apiClient.post<ApiResponse<Appointment>>("/appointments", data)
  return res.data.data
}

export async function cancelAppointment(id: number) {
  const res = await apiClient.patch<ApiResponse<Appointment>>(`/appointments/${id}/cancel`)
  return res.data.data
}

// 管理员
export async function getAdminAppointments(params?: { page?: number; pageSize?: number; status?: string }) {
  const res = await apiClient.get<ApiResponse<any>>("/appointments/admin/all", { params })
  return res.data.data
}

export async function updateAppointmentStatus(id: number, status: string) {
  const res = await apiClient.patch<ApiResponse<Appointment>>(`/appointments/admin/${id}/status`, { status })
  return res.data.data
}

export async function createPackage(data: Partial<HealthPackage>) {
  const res = await apiClient.post<ApiResponse<HealthPackage>>("/appointments/packages", data)
  return res.data.data
}

export async function updatePackage(id: number, data: Partial<HealthPackage>) {
  const res = await apiClient.put<ApiResponse<HealthPackage>>(`/appointments/packages/${id}`, data)
  return res.data.data
}

export async function togglePackageStatus(id: number) {
  const res = await apiClient.patch<ApiResponse<HealthPackage>>(`/appointments/packages/${id}/toggle`)
  return res.data.data
}
