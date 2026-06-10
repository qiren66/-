import { Router, Response } from "express"
import { orderController } from "./order.controller"
import { authMiddleware, AuthRequest } from "../../middleware/auth"
import { roleMiddleware } from "../../middleware/role"
import { asyncHandler } from "../../middleware/asyncHandler"

const router = Router()

// 用户路由
router.get("/", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => orderController.getUserOrders(req, res)))
router.put("/:id/pay", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => orderController.payOrder(req, res)))
router.put("/:id/cancel", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => orderController.cancelOrder(req, res)))

// 管理员路由
router.get("/admin/all", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => orderController.getAllOrders(req, res)))

export default router
