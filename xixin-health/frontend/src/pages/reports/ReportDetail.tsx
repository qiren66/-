import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, TrendingUp, Award, Brain, AlertTriangle, Shield, Lightbulb, Activity, RefreshCw } from "lucide-react"
import * as reportApi from "@/api/report"
import type { HealthReport, ResultFlag, AIInterpretation } from "@/types/report"

const flagBadge: Record<ResultFlag, { label: string; className: string }> = {
  normal: { label: "正常", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  abnormal_high: { label: "偏高 ↑", className: "bg-red-50 text-red-700 border-red-200" },
  abnormal_low: { label: "偏低 ↓", className: "bg-amber-50 text-amber-700 border-amber-200" },
}

const riskBadge: Record<string, { label: string; className: string }> = {
  low: { label: "低风险", className: "bg-blue-50 text-blue-700 border-blue-200" },
  medium: { label: "中风险", className: "bg-amber-50 text-amber-700 border-amber-200" },
  high: { label: "高风险", className: "bg-red-50 text-red-700 border-red-200" },
}

export function ReportDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState<HealthReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [aiData, setAiData] = useState<AIInterpretation | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState("")

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await reportApi.getReportById(Number(id))
        setReport(data)
      } catch {
        console.error("Failed to load report")
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [id])

  const handleAIInterpret = async () => {
    if (!report) return
    setAiLoading(true)
    setAiError("")
    try {
      const result = await reportApi.getAIInterpretation(report.id)
      setAiData(result)
    } catch (err: any) {
      const msg = err?.response?.data?.message || "AI 解读生成失败，请稍后重试"
      setAiError(msg)
    } finally {
      setAiLoading(false)
    }
  }

  if (loading) return <Loading className="py-20" text="加载报告详情..." />
  if (!report) return <Card className="border-0 shadow-card"><CardContent className="p-16 text-center text-muted-foreground">报告未找到</CardContent></Card>

  const categories = [...new Set(report.items?.map((i) => i.itemCategory) ?? [])]
  const scoreColor = report.overallScore >= 80 ? "text-white" : report.overallScore >= 60 ? "text-amber-200" : "text-red-200"

  return (
    <div className="space-y-6">
      <PageHeader title="报告详情" action={
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleAIInterpret}
            disabled={aiLoading}
            className="rounded-xl"
          >
            {aiLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                AI 分析中...
              </span>
            ) : (
              <><Brain className="mr-2 h-4 w-4" />{aiData ? "重新解读" : "AI 解读"}</>
            )}
          </Button>
          <Button variant="ghost" onClick={() => navigate(-1)} className="rounded-xl"><ArrowLeft className="mr-2 h-4 w-4" />返回</Button>
        </div>
      } />

      {/* 报告摘要 */}
      <Card className="border-0 shadow-lg gradient-hero text-white overflow-hidden animate-fade-in">
        <CardContent className="p-6 sm:p-8">
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-6">
            <div>
              <p className="text-white/60 text-sm mb-1">{report.reportDate}</p>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-1">{report.hospital}</h2>
              <p className="text-white/50 text-sm">报告编号：{report.reportNo}</p>
              <p className="text-white/70 text-sm mt-3 max-w-lg">{report.summary}</p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <div className="text-center">
                <div className="flex items-center gap-2 justify-center mb-1">
                  <Award className="h-5 w-5 text-white/70" />
                  <span className={`text-5xl font-bold tracking-tight ${scoreColor}`}>{report.overallScore}</span>
                </div>
                <p className="text-white/50 text-xs">健康评分</p>
              </div>
              <Button
                onClick={handleAIInterpret}
                disabled={aiLoading}
                className="bg-white/20 hover:bg-white/30 text-white border border-white/30 rounded-xl backdrop-blur-sm h-11 px-5 font-medium transition-all"
              >
                {aiLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    AI 分析中...
                  </span>
                ) : (
                  <><Brain className="mr-2 h-5 w-5" />{aiData ? "重新解读" : "AI 智能解读"}</>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI 解读入口 - 未生成时显示 */}
      {!aiData && !aiLoading && (
        <Card
          className="border-0 shadow-card border-l-4 border-l-primary cursor-pointer hover:shadow-card-hover transition-all animate-fade-in-up"
          onClick={handleAIInterpret}
        >
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Brain className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground">AI 智能解读</h3>
              <p className="text-sm text-muted-foreground mt-0.5">由 AI 为您分析异常指标、评估健康风险、提供个性化改善建议</p>
            </div>
            <Button className="btn-gradient rounded-xl flex-shrink-0" disabled={aiLoading}>
              {aiLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  分析中
                </span>
              ) : (
                <><Brain className="mr-2 h-4 w-4" />生成解读</>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* AI 解读结果 */}
      {aiError && (
        <Card className="border-0 shadow-card border-l-4 border-l-destructive animate-scale-in">
          <CardContent className="p-5 flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
            <p className="text-sm text-destructive">{aiError}</p>
            <Button variant="outline" size="sm" onClick={handleAIInterpret} className="ml-auto rounded-lg">
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />重试
            </Button>
          </CardContent>
        </Card>
      )}

      {aiData && (
        <div className="space-y-4 animate-fade-in-up">
          {/* AI 总结 */}
          <Card className="border-0 shadow-card border-l-4 border-l-primary animate-fade-in">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                AI 智能解读
                <Badge variant="outline" className="ml-2 text-xs font-normal">
                  {aiData.model}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm leading-relaxed text-foreground">{aiData.summary}</p>
              <p className="text-xs text-muted-foreground">
                生成时间：{new Date(aiData.generatedAt).toLocaleString("zh-CN")}
              </p>
            </CardContent>
          </Card>

          {/* 异常指标分析 */}
          {aiData.abnormalAnalysis.length > 0 && (
            <Card className="border-0 shadow-card animate-fade-in-up delay-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  异常指标分析
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {aiData.abnormalAnalysis.map((item, idx) => {
                  const rb = riskBadge[item.risk] || riskBadge.low
                  return (
                    <div key={idx} className={`p-4 rounded-xl border ${item.risk === "high" ? "bg-red-50/50 border-red-100" : item.risk === "medium" ? "bg-amber-50/50 border-amber-100" : "bg-blue-50/50 border-blue-100"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">{item.name}</span>
                          <span className="text-sm text-muted-foreground">{item.value} {item.unit}</span>
                          <Badge variant="outline" className="text-xs">{item.flag}</Badge>
                        </div>
                        <Badge variant="outline" className={rb.className}>{rb.label}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.explanation}</p>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          )}

          {/* 健康风险评估 */}
          <Card className="border-0 shadow-card animate-fade-in-up delay-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-500" />
                健康风险评估
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {aiData.healthRisks.map((risk, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                    <span className="leading-relaxed">{risk}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* 改善建议 */}
          <Card className="border-0 shadow-card animate-fade-in-up delay-3">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-emerald-500" />
                改善建议
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {aiData.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* 生活方式指导 */}
          <Card className="border-0 shadow-card animate-fade-in-up delay-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-violet-500" />
                生活方式指导
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {aiData.lifestyleGuidance.map((guide, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-1.5 flex-shrink-0" />
                    <span className="leading-relaxed">{guide}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* 免责声明 */}
          <div className="px-4 py-3 rounded-xl bg-muted/40 border border-border/50">
            <p className="text-xs text-muted-foreground leading-relaxed flex items-start gap-2">
              <Shield className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-muted-foreground/60" />
              {aiData.disclaimer}
            </p>
          </div>
        </div>
      )}

      {/* 指标分类 Tab */}
      <Tabs defaultValue={categories[0] || "all"} className="w-full animate-fade-in-up delay-2">
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/40 p-1 rounded-xl">
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat} className="rounded-lg text-xs sm:text-sm">{cat}</TabsTrigger>
          ))}
        </TabsList>
        {categories.map((cat) => (
          <TabsContent key={cat} value={cat}>
            <Card className="border-0 shadow-card">
              <CardContent className="p-0">
                <table className="w-full table-refined" role="table" aria-label={`${cat}指标详情`}>
                  <thead>
                    <tr className="border-b text-left text-sm">
                      <th className="px-5 py-3.5 font-semibold text-foreground">指标名称</th>
                      <th className="px-5 py-3.5 font-semibold text-foreground">检测值</th>
                      <th className="px-5 py-3.5 font-semibold text-foreground">参考范围</th>
                      <th className="px-5 py-3.5 font-semibold text-foreground">判定</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.items?.filter((i) => i.itemCategory === cat).map((item) => {
                      const fb = flagBadge[item.resultFlag]
                      const isAbnormal = item.resultFlag !== "normal"
                      return (
                        <tr key={item.id} className={`border-b last:border-0 text-sm ${isAbnormal ? "bg-red-50/40" : ""}`}>
                          <td className="px-5 py-3.5 font-medium">{item.itemName}</td>
                          <td className={`px-5 py-3.5 ${isAbnormal ? "text-destructive font-bold" : ""}`}>
                            {item.value} <span className="text-xs text-muted-foreground font-normal">{item.unit}</span>
                          </td>
                          <td className="px-5 py-3.5 text-muted-foreground">{item.referenceRangeMin} ~ {item.referenceRangeMax}</td>
                          <td className="px-5 py-3.5">
                            <Badge variant="outline" className={fb.className}>{fb.label}</Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
