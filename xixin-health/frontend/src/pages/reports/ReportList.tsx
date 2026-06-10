import { Link, useNavigate } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, AlertTriangle, Eye, TrendingUp, BarChart3 } from "lucide-react"
import * as reportApi from "@/api/report"
import { useFetch } from "@/hooks/useFetch"

export function ReportList() {
  const { data, loading, error, refetch } = useFetch(() => reportApi.getReports(), [])
  const reports = data ?? []
  const navigate = useNavigate()

  if (loading) return <Loading className="py-20" text="加载报告数据..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="space-y-6">
      <PageHeader
        title="体检报告"
        description="查看历年体检报告，追踪健康变化轨迹"
        action={
          <Button variant="outline" asChild className="rounded-xl">
            <Link to="/reports/compare"><BarChart3 className="mr-2 h-4 w-4" />历年对比</Link>
          </Button>
        }
      />

      {reports.length === 0 ? (
        <Card className="border-0 shadow-card">
          <CardContent className="p-16 text-center space-y-4">
            <FileText className="h-14 w-14 text-muted-foreground/15 mx-auto" />
            <p className="text-muted-foreground">暂无体检报告</p>
            <Button asChild className="btn-gradient rounded-xl"><Link to="/appointment">去预约体检</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((report, i) => {
            const abnormalCount = report.items?.filter((i) => i.resultFlag !== "normal").length ?? 0
            const scoreColor = report.overallScore >= 80 ? "text-emerald-600" : report.overallScore >= 60 ? "text-amber-600" : "text-destructive"
            return (
              <Card key={report.id}
                className={`border-0 shadow-card cursor-pointer card-hover animate-fade-in-up delay-${Math.min(i + 1, 4)}`}
                onClick={() => navigate(`/reports/${report.id}`)}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ring-1 ${abnormalCount > 0 ? "bg-amber-50 ring-amber-100" : "bg-brand-50 ring-brand-100"}`}>
                        {abnormalCount > 0
                          ? <AlertTriangle className="h-5 w-5 text-amber-500" />
                          : <FileText className="h-5 w-5 text-brand-500" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5 mb-1">
                          <span className="font-semibold">{report.reportDate} 体检报告</span>
                          {abnormalCount > 0 && (
                            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[11px]">
                              {abnormalCount}项异常
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{report.hospital} · 编号 {report.reportNo}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center gap-1.5 justify-end">
                          <TrendingUp className="h-4 w-4 text-primary" />
                          <span className={`text-3xl font-bold tracking-tight ${scoreColor}`}>{report.overallScore}</span>
                          <span className="text-sm text-muted-foreground">分</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-muted/60"
                        onClick={(e) => { e.stopPropagation(); navigate(`/reports/${report.id}`) }}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
