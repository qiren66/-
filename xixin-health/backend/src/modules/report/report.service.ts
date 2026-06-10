import { reports } from "../../database/store"
import { AppError } from "../../shared/errors/AppError"
import { ReportErrors } from "../../shared/errors/messages"

export class ReportService {
  getUserReports(userId: number) {
    return reports.filter((r) => r.userId === userId).sort((a, b) => b.reportDate.localeCompare(a.reportDate))
  }

  getReportById(userId: number, id: number) {
    const report = reports.find((r) => r.id === id && r.userId === userId)
    if (!report) throw AppError.notFound(ReportErrors.REPORT_NOT_FOUND)
    return report
  }

  getCompareData(userId: number, years?: number[]) {
    const allowedYears = years?.filter((year) => Number.isInteger(year) && year > 1900)
    const userReports = reports
      .filter((r) => {
        if (r.userId !== userId) return false
        if (!allowedYears?.length) return true
        return allowedYears.includes(new Date(r.reportDate).getFullYear())
      })
      .sort((a, b) => a.reportDate.localeCompare(b.reportDate))
    const reportYears = [...new Set(userReports.map((r) => new Date(r.reportDate).getFullYear().toString()))]

    const indicatorMap = new Map<string, { name: string; category: string; unit: string; values: (null | { year: string; value: string; flag: string })[] }>()
    userReports.forEach((r) => {
      const year = new Date(r.reportDate).getFullYear().toString()
      if (r.items) {
        r.items.forEach((item) => {
          const key = `${item.itemCategory}__${item.itemName}`
          if (!indicatorMap.has(key)) {
            indicatorMap.set(key, { name: item.itemName, category: item.itemCategory, unit: item.unit, values: reportYears.map(() => null) })
          }
          const idx = reportYears.indexOf(year)
          if (idx >= 0) {
            indicatorMap.get(key)!.values[idx] = { year, value: item.value, flag: item.resultFlag }
          }
        })
      }
    })

    return { years: reportYears, indicators: Array.from(indicatorMap.values()) }
  }

  // 管理员：获取所有报告
  getAllReports(page = 1, pageSize = 20, userId?: number) {
    let list = [...reports].sort((a, b) => b.reportDate.localeCompare(a.reportDate))
    if (userId) list = list.filter((r) => r.userId === userId)
    const total = list.length
    const start = (page - 1) * pageSize
    return { list: list.slice(start, start + pageSize), total, page, pageSize }
  }
}

export const reportService = new ReportService()
