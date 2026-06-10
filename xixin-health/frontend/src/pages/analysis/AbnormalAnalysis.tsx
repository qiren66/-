import { useState, useEffect } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, ArrowUpRight, ArrowDownRight, Minus, Heart } from "lucide-react"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import * as analysisApi from "@/api/analysis"
import type { AbnormalCategory } from "@/types/analysis"

const PIE_COLORS = ["#EF4444", "#F59E0B", "#3B82F6", "#0D9488", "#8B5CF6", "#EC4899"]

const trendIcons: Record<string, React.ReactNode> = {
  rising: <ArrowUpRight className="h-4 w-4 text-destructive" />,
  falling: <ArrowDownRight className="h-4 w-4 text-emerald-500" />,
  stable: <Minus className="h-4 w-4 text-muted-foreground" />,
}

const trendLabels: Record<string, string> = { rising: "上升趋势", falling: "下降趋势", stable: "稳定" }

export function AbnormalAnalysis() {
  const [data, setData] = useState<AbnormalCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const d = await analysisApi.getAbnormalAnalysis()
      setData(d)
    } catch {
      setError("加载异常分析数据失败，请稍后重试")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  if (loading) return <Loading className="py-20" text="分析异常数据..." />
  if (error) return <ErrorState message={error} onRetry={fetchData} />

  const pieData = data.map((d) => ({ name: d.category, value: d.count }))

  return (
    <div className="space-y-6">
      <PageHeader title="异常数据分析" description="分析体检异常指标及健康趋势" />

      {/* 异常分布饼图 */}
      {data.length > 0 && (
        <Card className="border-0 shadow-card">
          <CardHeader><CardTitle>异常指标分布</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={110} paddingAngle={5} dataKey="value" label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* 异常详情 */}
      <div className="space-y-4">
        {data.map((category) => (
          <Card key={category.category} className="border-0 shadow-card">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  {category.category}
                </CardTitle>
                <Badge variant="destructive">{category.count}项异常</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {category.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                    <span className="font-medium text-sm">{item.name}</span>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="flex items-center gap-1">
                        {trendIcons[item.trend] || null}
                        {trendLabels[item.trend] || item.trend}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data.length === 0 && (
        <Card className="border-0 shadow-card">
          <CardContent className="p-16 text-center">
            <Heart className="h-14 w-14 text-emerald-200 mx-auto mb-4" />
            <p className="text-muted-foreground">恭喜！当前没有发现异常指标</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
