import { Response } from "express"
import { AuthRequest } from "../../middleware/auth"
import { userService } from "./user.service"
import { success } from "../../shared/utils/response"

export class UserController {
  async getAll(req: AuthRequest, res: Response) {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 20
    const result = userService.getAllUsers(page, pageSize)
    success(res, result)
  }

  async getById(req: AuthRequest, res: Response) {
    const user = userService.getUserById(parseInt(req.params.id))
    success(res, user)
  }

  async updateProfile(req: AuthRequest, res: Response) {
    const user = userService.updateProfile(req.userId!, req.body)
    success(res, user, "更新成功")
  }

  // 管理员
  async toggleStatus(req: AuthRequest, res: Response) {
    const user = userService.toggleUserStatus(parseInt(req.params.id), req.userId!)
    success(res, user, user.status === "active" ? "用户已启用" : "用户已禁用")
  }
}

export const userController = new UserController()
