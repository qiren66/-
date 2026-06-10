import { packages, appointments, orders, nextId, persistCollection, AppointmentRecord } from "../../database/store"
import { AppError } from "../../shared/errors/AppError"
import { AppointmentErrors } from "../../shared/errors/messages"

type CreateAppointmentData = Pick<AppointmentRecord, "appointmentDate" | "timeSlot" | "hospital" | "address"> & {
  packageId: number
  notes?: string | null
}

function generateOrderNo(): string {
  const now = new Date()
  const date = now.toISOString().slice(0, 10).replace(/-/g, "")
  const seq = String(nextId()).padStart(4, "0")
  return `XIXIN${date}${seq}`
}

export class AppointmentService {
  getPackages() {
    return packages.filter((p) => p.status === "active")
  }

  getAllPackagesAdmin() {
    return packages
  }

  getUserAppointments(userId: number) {
    return appointments.filter((a) => a.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  createAppointment(userId: number, data: CreateAppointmentData) {
    const pkg = packages.find((p) => p.id === Number(data.packageId))
    if (!pkg) throw AppError.notFound(AppointmentErrors.PACKAGE_NOT_FOUND)
    const now = new Date().toISOString()
    const apt: AppointmentRecord = {
      id: nextId(), userId, packageId: pkg.id, packageName: pkg.name,
      appointmentDate: data.appointmentDate, timeSlot: data.timeSlot,
      status: "pending", hospital: data.hospital, address: data.address,
      notes: data.notes || null, createdAt: now, updatedAt: now,
    }
    appointments.push(apt)
    persistCollection("appointments")

    // 自动创建对应订单
    const order = {
      id: nextId(),
      orderNo: generateOrderNo(),
      userId,
      appointmentId: apt.id,
      packageName: pkg.name,
      amount: pkg.price,
      status: "pending" as const,
      paymentMethod: null,
      paidAt: null,
      createdAt: now,
    }
    orders.push(order)
    persistCollection("orders")

    return apt
  }

  cancelAppointment(userId: number, id: number) {
    const apt = appointments.find((a) => a.id === id && a.userId === userId)
    if (!apt) throw AppError.notFound(AppointmentErrors.APPOINTMENT_NOT_FOUND)
    if (apt.status !== "pending") throw new AppError(AppointmentErrors.CANCEL_NOT_ALLOWED)
    apt.status = "cancelled"
    apt.updatedAt = new Date().toISOString()
    persistCollection("appointments")

    // 同步取消关联的待付款订单
    const relatedOrder = orders.find((o) => o.appointmentId === id && o.status === "pending")
    if (relatedOrder) {
      relatedOrder.status = "cancelled"
      persistCollection("orders")
    }

    return apt
  }

  // 管理员：获取所有预约
  getAllAppointments(page = 1, pageSize = 20, status?: string) {
    let list = [...appointments].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    if (status) list = list.filter((a) => a.status === status)
    const total = list.length
    const start = (page - 1) * pageSize
    return { list: list.slice(start, start + pageSize), total, page, pageSize }
  }

  // 管理员：更新预约状态
  updateAppointmentStatus(id: number, status: AppointmentRecord["status"]) {
    const apt = appointments.find((a) => a.id === id)
    if (!apt) throw AppError.notFound(AppointmentErrors.APPOINTMENT_NOT_FOUND)
    apt.status = status
    apt.updatedAt = new Date().toISOString()
    persistCollection("appointments")
    return apt
  }

  // 管理员：创建套餐
  createPackage(data: { name: string; description?: string; price: number; duration?: number; items?: string[]; category?: string }) {
    const pkg = {
      id: nextId(),
      name: data.name,
      description: data.description || "",
      price: Number(data.price),
      duration: Number(data.duration) || 60,
      items: data.items || [],
      category: data.category || "standard",
      status: "active" as const,
      image: null,
    }
    packages.push(pkg)
    persistCollection("packages")
    return pkg
  }

  // 管理员：更新套餐
  updatePackage(id: number, data: { name?: string; description?: string; price?: number; duration?: number; items?: string[]; category?: string }) {
    const pkg = packages.find((p) => p.id === id)
    if (!pkg) throw AppError.notFound(AppointmentErrors.PACKAGE_NOT_FOUND)
    if (data.name !== undefined) pkg.name = data.name
    if (data.description !== undefined) pkg.description = data.description
    if (data.price !== undefined) pkg.price = Number(data.price)
    if (data.duration !== undefined) pkg.duration = Number(data.duration)
    if (data.items !== undefined) pkg.items = data.items
    if (data.category !== undefined) pkg.category = data.category
    persistCollection("packages")
    return pkg
  }

  // 管理员：切换套餐状态
  togglePackageStatus(id: number) {
    const pkg = packages.find((p) => p.id === id)
    if (!pkg) throw AppError.notFound(AppointmentErrors.PACKAGE_NOT_FOUND)
    pkg.status = pkg.status === "active" ? "inactive" : "active"
    persistCollection("packages")
    return pkg
  }
}

export const appointmentService = new AppointmentService()
