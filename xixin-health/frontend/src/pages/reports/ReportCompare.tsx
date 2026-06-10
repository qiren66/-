import { useState, useEffect } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { EmptyState } from "@/components/common/EmptyState"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { ArrowUpRight, ArrowDownRight, Minus, BarChart3 } from "lucide-react"
import * as reportApi from "@/api/report"
import type { ReportCompareData } from "@/types/report"

export function ReportCompare() {
  const [data, setData] = useState<ReportCompareData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try { const d = await reportApi.getReportCompare(); setData(d) }
      catch { console.error("Failed to load compare data") }
      finally { setLoading(false) }
    }
    fetchData()
  }, [])

  if (loading) return <Loading className="py-20" text="加载对比数据..." />

  if (!data || !data.years?.length || !data.indicators?.length) {
    return (
      <div className="space-y-6">
        <PageHeader title="历年对比" description="查看体检指标的历年变化趋势" />
        <EmptyState
          icon={<BarChart3 className="h-16 w-16" />}
          title="暂无对比数据"
          description="需要至少两份体检报告才能进行历年对比分析"
        />
      </div>
    )
  }

  // Mock chart data for visualization
  const mockChartData = data?.years?.map((year) => {
    const point: Record<string, string | number> = { year }
    data.indicators?.slice(0, 5).forEach((ind) => {
      const val = ind.values?.find((v) => v?.year === year)
      point[ind.name] = val ? parseFloat(val.value) : 0
    })
    return point
  }) ?? []

  const colors = ["#0D9488", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6"]

  return (
    <div className="space-y-6">
      <PageHeader title="历年报告对比" description="追踪历年体检指标变化趋势" />

      {/* 趋势图 */}
      <Card className="border-0 shadow-card">
        <CardHeader><CardTitle className="text-lg">指标趋势对比</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={mockChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              {data?.indicators?.slice(0, 5).map((ind, i) => (
                <Line key={ind.name} type="monotone" dataKey={ind.name} stroke={colors[i]} strokeWidth={2} dot={{ r: 4 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 指标变化表 */}
      <Card className="border-0 shadow-card">
        <CardHeader><CardTitle className="text-lg">指标变化详情</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data?.indicators?.map((ind) => {
              const values = ind.values?.filter(Boolean) ?? []
              const latest = values[values.length - 1]
              const prev = values.length > 1 ? values[values.length - 2] : null
              let trend = 0
              if (latest && prev) {
                const diff = parseFloat(latest.value) - parseFloat(prev.value)
                trend = diff > 0 ? 1 : diff < 0 ? -1 : 0
              }
              return (
                <div key={ind.name} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <span className="font-medium">{ind.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{ind.unit}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      {values.map((v, i) => v && (
                        <span key={i} className={`text-sm ${i === values.length - 1 ? "font-semibold" : "text-muted-foreground"} ${i > 0 ? "ml-3" : ""}`}>
                          {v.year}: {v.value}
                        </span>
                      ))}
                    </div>
                    <Badge variant={trend > 0 ? "destructive" : trend < 0 ? "success" : "secondary"} className="flex items-center gap-1">
                      {trend > 0 ? <ArrowUpRight className="h-3 w-3" /> : trend < 0 ? <ArrowDownRight className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                      {trend !== 0 ? `${Math.abs(parseFloat(latest?.value ?? "0") - parseFloat(prev?.value ?? "0")).toFixed(1)}` : "稳定"}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
