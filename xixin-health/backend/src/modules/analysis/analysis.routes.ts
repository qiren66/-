import { Router, Response } from "express"
import { analysisController } from "./analysis.controller"
import { authMiddleware, AuthRequest } from "../../middleware/auth"
import { roleMiddleware } from "../../middleware/role"
import { asyncHandler } from "../../middleware/asyncHandler"

const router = Router()

router.get("/dashboard", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => analysisController.getDashboard(req, res)))
router.get("/trend", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => analysisController.getTrend(req, res)))
router.get("/radar", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => analysisController.getRadar(req, res)))
router.get("/abnormal", authMiddleware, asyncHandler((req: AuthRequest, res: Response) => analysisController.getAbnormal(req, res)))
router.get("/admin-dashboard", authMiddleware, roleMiddleware("admin"), asyncHandler((req: AuthRequest, res: Response) => analysisController.getAdminDashboard(req, res)))

export default router
