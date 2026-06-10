import { reports, appointments, users, packages, orders } from "../../database/store"

export class AnalysisService {

  getDashboardStats(userId: number) {
    const userReports = reports.filter((r) => r.userId === userId)
    const userAppts = appointments.filter((a) => a.userId === userId)
    const pendingAppts = userAppts.filter((a) => a.status === "pending").length

    const latest = userReports.sort((a, b) => b.reportDate.localeCompare(a.reportDate))[0]
    const abnormalCount = latest?.items?.filter((i) => i.resultFlag !== "normal").length ?? 0

    return {
      pendingAppointments: pendingAppts,
      unreadReports: userReports.length,
      abnormalIndicators: abnormalCount,
      healthScore: latest?.overallScore ?? 0,
    }
  }

  getTrendData(userId: number, indicatorName: string) {
    const userReports = reports.filter((r) => r.userId === userId).sort((a, b) => a.reportDate.localeCompare(b.reportDate))
    return userReports.map((r) => {
      const item = r.items?.find((i) => i.itemName === indicatorName)
      return { date: r.reportDate, value: item ? parseFloat(item.value) : 0, label: r.reportDate }
    })
  }

  getRadarData(userId: number) {
    const latest = reports.filter((r) => r.userId === userId).sort((a, b) => b.reportDate.localeCompare(a.reportDate))[0]
    if (!latest) return []
    const categories = [...new Set(latest.items?.map((i) => i.itemCategory) ?? [])]
    return categories.map((cat) => {
      const items = latest.items?.filter((i) => i.itemCategory === cat) ?? []
      const normalCount = items.filter((i) => i.resultFlag === "normal").length
      const score = items.length > 0 ? Math.round((normalCount / items.length) * 100) : 0
      return { category: cat, score, fullMark: 100 }
    })
  }

  getAbnormalAnalysis(userId: number) {
    const userReports = reports.filter((r) => r.userId === userId)
    const allItems = userReports.flatMap((r) => r.items?.filter((i) => i.resultFlag !== "normal") ?? [])

    const categoryMap = new Map<string, Array<{ name: string; flag: string; trend: string }>>()
    allItems.forEach((item) => {
      const cat = item.itemCategory
      if (!categoryMap.has(cat)) categoryMap.set(cat, [])
      categoryMap.get(cat)!.push({ name: item.itemName, flag: item.resultFlag, trend: "stable" })
    })

    const total = allItems.length
    return Array.from(categoryMap.entries()).map(([category, items]) => ({
      category, count: items.length,
      percentage: total > 0 ? Math.round((items.length / total) * 100) : 0,
      items,
    }))
  }

  // 管理员仪表盘真实数据
  getAdminStats() {
    const today = new Date().toISOString().slice(0, 10)
    const totalUsers = users.filter((u) => u.role === "user").length
    const totalPackages = packages.filter((p) => p.status === "active").length
    const todayAppointments = appointments.filter((a) => a.appointmentDate === today).length
    const abnormalReports = reports.filter((r) => r.items?.some((i) => i.resultFlag !== "normal")).length

    return {
      totalUsers,
      totalPackages,
      todayAppointments,
      abnormalReports,
    }
  }
}

export const analysisService = new AnalysisService()
