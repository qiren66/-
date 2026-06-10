import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts"
import * as analysisApi from "@/api/analysis"
import type { TrendData, RadarData } from "@/types/analysis"

const INDICATOR_OPTIONS = [
  { value: "总胆固醇", label: "总胆固醇" },
  { value: "甘油三酯", label: "甘油三酯" },
  { value: "空腹血糖", label: "空腹血糖" },
  { value: "收缩压", label: "收缩压" },
  { value: "舒张压", label: "舒张压" },
  { value: "白细胞计数", label: "白细胞计数" },
  { value: "血红蛋白", label: "血红蛋白" },
  { value: "谷丙转氨酶", label: "谷丙转氨酶" },
  { value: "肌酐", label: "肌酐" },
]

export function DataVisualization() {
  const [trendData, setTrendData] = useState<TrendData[]>([])
  const [radarData, setRadarData] = useState<RadarData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIndicator, setSelectedIndicator] = useState("总胆固醇")

  const fetchTrendData = useCallback(async (indicator: string) => {
    try {
      const trend = await analysisApi.getTrendData(indicator)
      setTrendData(trend)
    } catch { console.error("Failed to load trend data") }
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [trend, radar] = await Promise.all([
          analysisApi.getTrendData(selectedIndicator),
          analysisApi.getRadarData(),
        ])
        setTrendData(trend)
        setRadarData(radar)
      } catch { console.error("Failed to load visualization data") }
      finally { setLoading(false) }
    }
    fetchData()
  }, [])

  const handleIndicatorChange = async (indicator: string) => {
    setSelectedIndicator(indicator)
    await fetchTrendData(indicator)
  }

  if (loading) return <Loading className="py-20" text="加载可视化数据..." />

  return (
    <div className="space-y-6">
      <PageHeader title="数据可视化" description="查看您的健康数据图表" />

      <Tabs defaultValue="trend" className="w-full">
        <TabsList>
          <TabsTrigger value="trend">趋势分析</TabsTrigger>
          <TabsTrigger value="radar">能力雷达图</TabsTrigger>
        </TabsList>

        <TabsContent value="trend">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <CardTitle className="text-lg">指标变化趋势</CardTitle>
                <select
                  value={selectedIndicator}
                  onChange={(e) => handleIndicatorChange(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                >
                  {INDICATOR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </CardHeader>
            <CardContent>
              {trendData.length === 0 ? (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  暂无「{selectedIndicator}」的趋势数据
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" name={selectedIndicator} stroke="#0D9488" strokeWidth={3} dot={{ r: 6, fill: "#0D9488" }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="radar">
          <Card className="border-0 shadow-card">
            <CardHeader><CardTitle className="text-lg">多维健康评估</CardTitle></CardHeader>
            <CardContent>
              {radarData.length === 0 ? (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  暂无雷达图数据
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#E2E8F0" />
                    <PolarAngleAxis dataKey="category" tick={{ fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar name="当前评分" dataKey="score" stroke="#0D9488" fill="#14B8A6" fillOpacity={0.3} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
