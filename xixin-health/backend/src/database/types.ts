// ============ 数据类型定义 ============

export interface UserRecord {
  id: number
  username: string
  password: string
  role: "user" | "admin"
  name: string
  phone: string
  email: string | null
  avatar: string | null
  height: number | null
  weight: number | null
  bloodType: string | null
  allergyInfo: string | null
  status: "active" | "inactive"
  passwordChangedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface PackageRecord {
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

export interface AppointmentRecord {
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

export interface OrderRecord {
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

export interface ReportItemRecord {
  id: number
  reportId: number
  itemName: string
  itemCategory: string
  value: string
  unit: string
  referenceRangeMin: number
  referenceRangeMax: number
  resultFlag: "normal" | "abnormal_high" | "abnormal_low"
  advice: string | null
}

export interface ReportRecord {
  id: number
  userId: number
  appointmentId: number | null
  reportNo: string
  reportDate: string
  hospital: string
  summary: string
  overallScore: number
  pdfPath: string | null
  items: ReportItemRecord[]
  createdAt: string
}

export type CollectionName = "users" | "packages" | "appointments" | "orders" | "reports"
