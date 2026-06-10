// 共享类型定义 - 前后端通用

export interface User {
  id: number
  username: string
  name: string
  phone: string
  email: string | null
  role: "user" | "admin"
  avatar: string | null
  height: number | null
  weight: number | null
  bloodType: string | null
  allergyInfo: string | null
  status: "active" | "inactive"
  createdAt: string
  updatedAt: string
}

export interface HealthPackage {
  id: number
  name: string
  description: string
  price: number
  duration: number
  items: string[]
  category: string
  status: "active" | "inactive"
  image: string | null
}

export interface Appointment {
  id: number
  userId: number
  packageId: number
  packageName: string
  appointmentDate: string
  timeSlot: string
  status: "pending" | "confirmed" | "completed" | "cancelled"
  hospital: string
  address: string
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface Order {
  id: number
  orderNo: string
  userId: number
  appointmentId: number | null
  packageName: string
  amount: number
  status: "pending" | "paid" | "used" | "completed" | "refunded" | "cancelled"
  paymentMethod: string | null
  paidAt: string | null
  createdAt: string
}

export type ResultFlag = "normal" | "abnormal_high" | "abnormal_low"

export interface ReportItem {
  id: number
  reportId: number
  itemName: string
  itemCategory: string
  value: string
  unit: string
  referenceRangeMin: number
  referenceRangeMax: number
  resultFlag: ResultFlag
  advice: string | null
}

export interface HealthReport {
  id: number
  userId: number
  appointmentId: number | null
  reportNo: string
  reportDate: string
  hospital: string
  summary: string
  overallScore: number
  pdfPath: string | null
  items: ReportItem[]
  createdAt: string
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
  meta?: PaginationMeta
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface DashboardStats {
  pendingAppointments: number
  unreadReports: number
  abnormalIndicators: number
  healthScore: number
}
