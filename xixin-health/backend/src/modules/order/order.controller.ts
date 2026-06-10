import { Response } from "express"
import { AuthRequest } from "../../middleware/auth"
import { orderService } from "./order.service"
import { success } from "../../shared/utils/response"

export class OrderController {
  async getUserOrders(req: AuthRequest, res: Response) {
    const list = orderService.getUserOrders(req.userId!)
    success(res, list)
  }

  async payOrder(req: AuthRequest, res: Response) {
    const order = orderService.payOrder(req.userId!, parseInt(req.params.id))
    success(res, order, "支付成功")
  }

  async cancelOrder(req: AuthRequest, res: Response) {
    const order = orderService.cancelOrder(req.userId!, parseInt(req.params.id))
    success(res, order, "订单已取消")
  }

  // 管理员
  async getAllOrders(req: AuthRequest, res: Response) {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 20
    const status = req.query.status as string | undefined
    const result = orderService.getAllOrders(page, pageSize, status)
    success(res, result)
  }
}

export const orderController = new OrderController()
