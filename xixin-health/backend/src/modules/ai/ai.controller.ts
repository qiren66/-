import { Response } from "express"
import { AuthRequest } from "../../middleware/auth"
import { aiService } from "./ai.service"
import { success } from "../../shared/utils/response"
import { AppError } from "../../shared/errors/AppError"

export class AIController {
  async interpretReport(req: AuthRequest, res: Response) {
    const reportId = parseInt(req.params.reportId)
    if (isNaN(reportId)) {
      throw new AppError("无效的报告ID", 400)
    }
    const result = await aiService.interpretReport(req.userId!, reportId)
    success(res, result, "AI 解读生成成功")
  }
}

export const aiController = new AIController()
