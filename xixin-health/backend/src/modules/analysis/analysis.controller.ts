import { Response } from "express"
import { AuthRequest } from "../../middleware/auth"
import { analysisService } from "./analysis.service"
import { success } from "../../shared/utils/response"

export class AnalysisController {
  async getDashboard(req: AuthRequest, res: Response) {
    const data = await analysisService.getDashboardStats(req.userId!)
    success(res, data)
  }

  async getTrend(req: AuthRequest, res: Response) {
    const indicator = (req.query.indicator as string) || "总胆固醇"
    const data = await analysisService.getTrendData(req.userId!, indicator)
    success(res, data)
  }

  async getRadar(req: AuthRequest, res: Response) {
    const data = await analysisService.getRadarData(req.userId!)
    success(res, data)
  }

  async getAbnormal(req: AuthRequest, res: Response) {
    const data = await analysisService.getAbnormalAnalysis(req.userId!)
    success(res, data)
  }

  async getAdminDashboard(_req: AuthRequest, res: Response) {
    const data = analysisService.getAdminStats()
    success(res, data)
  }
}

export const analysisController = new AnalysisController()
