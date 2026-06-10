import { orders, appointments, persistCollection } from "../../database/store"
import { AppError } from "../../shared/errors/AppError"
import { OrderErrors } from "../../shared/errors/messages"

export class OrderService {
  getUserOrders(userId: number) {
    return orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  payOrder(userId: number, id: number) {
    const order = orders.find((o) => o.id === id && o.userId === userId)
    if (!order) throw AppError.notFound(OrderErrors.ORDER_NOT_FOUND)
    // 幂等性：已支付的订单直接返回
    if (order.status === "paid" || order.status === "completed" || order.status === "used") return order
    if (order.status !== "pending") throw new AppError(OrderErrors.PAY_NOT_ALLOWED)
    order.status = "paid"
    order.paymentMethod = "在线支付"
    order.paidAt = new Date().toISOString()
    persistCollection("orders")

    // 更新关联预约状态
    if (order.appointmentId) {
      const apt = appointments.find((a) => a.id === order.appointmentId)
      if (apt && apt.status === "pending") {
        apt.status = "confirmed"
        apt.updatedAt = new Date().toISOString()
        persistCollection("appointments")
      }
    }
    return order
  }

  cancelOrder(userId: number, id: number) {
    const order = orders.find((o) => o.id === id && o.userId === userId)
    if (!order) throw AppError.notFound(OrderErrors.ORDER_NOT_FOUND)
    if (order.status !== "pending") throw new AppError(OrderErrors.CANCEL_NOT_ALLOWED)
    order.status = "cancelled"
    persistCollection("orders")

    // 取消关联预约
    if (order.appointmentId) {
      const apt = appointments.find((a) => a.id === order.appointmentId)
      if (apt && apt.status === "pending") {
        apt.status = "cancelled"
        apt.updatedAt = new Date().toISOString()
        persistCollection("appointments")
      }
    }
    return order
  }

  // 管理员：获取所有订单
  getAllOrders(page = 1, pageSize = 20, status?: string) {
    let list = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    if (status) list = list.filter((o) => o.status === status)
    const total = list.length
    const start = (page - 1) * pageSize
    return { list: list.slice(start, start + pageSize), total, page, pageSize }
  }
}

export const orderService = new OrderService()
