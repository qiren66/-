import apiClient from "./client"
import type { ApiResponse } from "@/types/api"
import type { DashboardStats, TrendData, RadarData, AbnormalCategory } from "@/types/analysis"

export async function getDashboardStats() {
  const res = await apiClient.get<ApiResponse<DashboardStats>>("/analysis/dashboard")
  return res.data.data
}

export async function getTrendData(indicatorName: string) {
  const res = await apiClient.get<ApiResponse<TrendData[]>>("/analysis/trend", {
    params: { indicator: indicatorName },
  })
  return res.data.data
}

export async function getRadarData() {
  const res = await apiClient.get<ApiResponse<RadarData[]>>("/analysis/radar")
  return res.data.data
}

export async function getAbnormalAnalysis() {
  const res = await apiClient.get<ApiResponse<AbnormalCategory[]>>("/analysis/abnormal")
  return res.data.data
}

// 管理员仪表盘
export async function getAdminStats() {
  const res = await apiClient.get<ApiResponse<{ totalUsers: number; totalPackages: number; todayAppointments: number; abnormalReports: number }>>("/analysis/admin-dashboard")
  return res.data.data
}
