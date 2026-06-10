import { Router, Response } from "express"
import { aiController } from "./ai.controller"
import { authMiddleware, AuthRequest } from "../../middleware/auth"
import { asyncHandler } from "../../middleware/asyncHandler"

const router = Router()

// POST /api/ai/reports/:reportId/interpret - 生成 AI 报告解读
// 频率限制由 service 层按用户 ID 控制
router.post(
  "/reports/:reportId/interpret",
  authMiddleware,
  asyncHandler((req: AuthRequest, res: Response) => aiController.interpretReport(req, res))
)

export default router
