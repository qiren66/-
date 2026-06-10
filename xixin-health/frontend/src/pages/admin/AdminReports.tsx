import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, TrendingUp } from "lucide-react"
import * as reportApi from "@/api/report"
import type { HealthReport } from "@/types/report"

export function AdminReports() {
  const [reports, setReports] = useState<HealthReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  const fetchReports = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await reportApi.getAdminReports({ page: 1, pageSize: 50 })
      setReports(data.list || [])
      setTotal(data.total || 0)
    } catch { setError("加载报告列表失败") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchReports() }, [fetchReports])

  if (loading) return <Loading className="py-20" text="加载报告数据..." />
  if (error) return <ErrorState message={error} onRetry={fetchReports} />

  return (
    <div className="space-y-6">
      <PageHeader title="报告管理" description={`管理所有体检报告（共 ${total} 份）`} />

      <Card className="border-0 shadow-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full table-refined" role="table">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-sm">
                  <th className="px-5 py-3.5 font-semibold">ID</th>
                  <th className="px-5 py-3.5 font-semibold">报告编号</th>
                  <th className="px-5 py-3.5 font-semibold">用户ID</th>
                  <th className="px-5 py-3.5 font-semibold">报告日期</th>
                  <th className="px-5 py-3.5 font-semibold">体检机构</th>
                  <th className="px-5 py-3.5 font-semibold">评分</th>
                  <th className="px-5 py-3.5 font-semibold">异常项</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => {
                  const abnormalCount = report.items?.filter((i) => i.resultFlag !== "normal").length ?? 0
                  const scoreColor = report.overallScore >= 80 ? "text-emerald-600" : report.overallScore >= 60 ? "text-amber-600" : "text-destructive"
                  return (
                    <tr key={report.id} className="border-b last:border-0 text-sm">
                      <td className="px-5 py-3.5">{report.id}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-mono text-xs">{report.reportNo}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">#{report.userId}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{report.reportDate}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{report.hospital}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <TrendingUp className={`h-3.5 w-3.5 ${scoreColor}`} />
                          <span className={`font-bold ${scoreColor}`}>{report.overallScore}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {abnormalCount > 0 ? (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">{abnormalCount}项异常</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">全部正常</Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
