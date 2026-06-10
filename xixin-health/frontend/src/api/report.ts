import apiClient from "./client"
import type { ApiResponse } from "@/types/api"
import type { HealthReport, ReportCompareData, AIInterpretation } from "@/types/report"

export async function getReports(params?: { page?: number; pageSize?: number }) {
  const res = await apiClient.get<ApiResponse<HealthReport[]>>("/reports", { params })
  return res.data.data
}

export async function getReportById(id: number) {
  const res = await apiClient.get<ApiResponse<HealthReport>>(`/reports/${id}`)
  return res.data.data
}

export async function getReportCompare(years?: number[]) {
  const res = await apiClient.get<ApiResponse<ReportCompareData>>("/reports/compare", {
    params: { years: years?.join(",") },
  })
  return res.data.data
}

// 管理员
export async function getAdminReports(params?: { page?: number; pageSize?: number; userId?: number }) {
  const res = await apiClient.get<ApiResponse<any>>("/reports/admin/all", { params })
  return res.data.data
}

// AI 报告解读
export async function getAIInterpretation(reportId: number): Promise<AIInterpretation> {
  const res = await apiClient.post<ApiResponse<AIInterpretation>>(`/ai/reports/${reportId}/interpret`)
  return res.data.data
}
