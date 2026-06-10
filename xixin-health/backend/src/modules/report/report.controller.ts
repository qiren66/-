import { Response } from "express"
import { AuthRequest } from "../../middleware/auth"
import { reportService } from "./report.service"
import { success } from "../../shared/utils/response"

export class ReportController {
  async getUserReports(req: AuthRequest, res: Response) {
    const list = await reportService.getUserReports(req.userId!)
    success(res, list)
  }

  async getReportById(req: AuthRequest, res: Response) {
    const report = await reportService.getReportById(req.userId!, parseInt(req.params.id))
    success(res, report)
  }

  async getCompareData(req: AuthRequest, res: Response) {
    const years = req.query.years
      ? (req.query.years as string).split(",").map(Number)
      : undefined
    const data = await reportService.getCompareData(req.userId!, years)
    success(res, data)
  }

  async getAllReports(req: AuthRequest, res: Response) {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 20
    const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined
    const result = reportService.getAllReports(page, pageSize, userId)
    success(res, result)
  }
}

export const reportController = new ReportController()
