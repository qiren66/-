import { Router, Response } from "express"
import { reportController } from "./report.controller"
import { authMiddleware, AuthRequest } from "../../middleware/auth"
import { roleMiddleware } from "../../middleware/role"
import { asyncHandler } from "../../middleware/asyncHandler"

const router = Router()

// 管理员路由（必须在 /:id 之前）
router.get("/admin/all", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => reportController.getAllReports(req, res)))

// 用户路由
router.get("/compare", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => reportController.getCompareData(req, res)))
router.get("/", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => reportController.getUserReports(req, res)))
router.get("/:id", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => reportController.getReportById(req, res)))

export default router
