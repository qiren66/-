export type OrderStatus = "pending" | "paid" | "used" | "completed" | "refunded" | "cancelled"

export interface Order {
  id: number
  orderNo: string
  userId: number
  appointmentId: number
  packageName?: string
  amount: number
  status: OrderStatus
  paymentMethod: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
}
