import { Request, Response } from "express"
import { AuthRequest } from "../../middleware/auth"
import { appointmentService } from "./appointment.service"
import { success } from "../../shared/utils/response"

export class AppointmentController {
  async getPackages(_req: Request, res: Response) {
    const list = appointmentService.getPackages()
    success(res, list)
  }

  async getAllPackages(_req: Request, res: Response) {
    const list = appointmentService.getAllPackagesAdmin()
    success(res, list)
  }

  async getUserAppointments(req: AuthRequest, res: Response) {
    const list = appointmentService.getUserAppointments(req.userId!)
    success(res, list)
  }

  async create(req: AuthRequest, res: Response) {
    const apt = appointmentService.createAppointment(req.userId!, req.body)
    success(res, apt, "预约成功")
  }

  async cancel(req: AuthRequest, res: Response) {
    const apt = appointmentService.cancelAppointment(req.userId!, parseInt(req.params.id))
    success(res, apt, "已取消预约")
  }

  // 管理员
  async getAllAppointments(req: AuthRequest, res: Response) {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 20
    const status = req.query.status as string | undefined
    const result = appointmentService.getAllAppointments(page, pageSize, status)
    success(res, result)
  }

  async updateStatus(req: AuthRequest, res: Response) {
    const apt = appointmentService.updateAppointmentStatus(parseInt(req.params.id), req.body.status)
    success(res, apt, "状态已更新")
  }

  async createPackage(req: AuthRequest, res: Response) {
    const pkg = appointmentService.createPackage(req.body)
    success(res, pkg, "套餐创建成功")
  }

  async updatePackage(req: AuthRequest, res: Response) {
    const pkg = appointmentService.updatePackage(parseInt(req.params.id), req.body)
    success(res, pkg, "套餐更新成功")
  }

  async togglePackageStatus(req: AuthRequest, res: Response) {
    const pkg = appointmentService.togglePackageStatus(parseInt(req.params.id))
    success(res, pkg, pkg.status === "active" ? "套餐已上架" : "套餐已下架")
  }
}

export const appointmentController = new AppointmentController()
