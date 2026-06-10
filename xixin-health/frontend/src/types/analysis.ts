export interface DashboardStats {
  pendingAppointments: number
  unreadReports: number
  abnormalIndicators: number
  healthScore: number
}

export interface TrendData {
  date: string
  value: number
  label: string
}

export interface RadarData {
  category: string
  score: number
  fullMark: number
}

export interface AbnormalCategory {
  category: string
  count: number
  percentage: number
  items: Array<{
    name: string
    flag: string
    trend: string
  }>
}
