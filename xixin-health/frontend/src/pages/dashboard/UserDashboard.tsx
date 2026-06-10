import { Link } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CalendarPlus, FileText, AlertTriangle, TrendingUp, ArrowRight, Heart, Activity, Sparkles } from "lucide-react"
import * as analysisApi from "@/api/analysis"
import { useFetch } from "@/hooks/useFetch"

export function UserDashboard() {
  const { data: stats, loading, error, refetch } = useFetch(() => analysisApi.getDashboardStats(), [])

  if (loading) return <Loading className="py-20" text="加载健康数据..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  const statCards = [
    { label: "待处理预约", value: stats?.pendingAppointments ?? 0, icon: CalendarPlus, color: "text-brand-600", bg: "bg-brand-50", ring: "ring-brand-100" },
    { label: "待查看报告", value: stats?.unreadReports ?? 0, icon: FileText, color: "text-blue-600", bg: "bg-blue-50", ring: "ring-blue-100" },
    { label: "异常指标", value: stats?.abnormalIndicators ?? 0, icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50", ring: "ring-amber-100" },
  ]

  const healthScore = stats?.healthScore ?? 0
  const scoreColor = healthScore >= 80 ? "text-emerald-600" : healthScore >= 60 ? "text-amber-600" : "text-destructive"
  const scoreLabel = healthScore >= 80 ? "健康良好" : healthScore >= 60 ? "需要关注" : "建议就医"

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl gradient-hero p-6 sm:p-8 text-white animate-fade-in">
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-white/80" />
              <span className="text-sm text-white/70 font-medium">健康数据概览</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1">今日健康状况</h2>
            <p className="text-white/60 text-sm">基于最近一次体检报告的综合评估</p>
          </div>
          <div className="flex items-center gap-6">
            {/* Score Ring */}
            <div className="score-ring w-20 h-20 sm:w-24 sm:h-24" style={{ "--score": healthScore } as React.CSSProperties}>
              <div className="score-ring-inner">
                <div className="text-center">
                  <span className="text-2xl sm:text-3xl font-bold">{healthScore || "-"}</span>
                  <p className="text-[10px] text-muted-foreground -mt-0.5">分</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative */}
        <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute right-20 -top-4 w-24 h-24 rounded-full bg-white/5 blur-xl" />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon
          return (
            <Card key={card.label} className={`border-0 shadow-card card-hover stat-card animate-fade-in-up delay-${i + 1}`}>
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${card.bg} ring-1 ${card.ring} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">{card.label}</p>
                    <p className="text-3xl font-bold text-foreground tracking-tight mt-0.5">
                      {card.value}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Health Score Detail + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Health Score Card */}
        <Card className="border-0 shadow-card animate-fade-in-up delay-4">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-sm">健康评分</h3>
            </div>
            <div className="flex items-end gap-3 mb-3">
              <span className={`text-5xl font-bold tracking-tight ${scoreColor}`}>{healthScore || "-"}</span>
              <span className="text-sm text-muted-foreground pb-2">/ 100</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                healthScore >= 80 ? "bg-emerald-50 text-emerald-700" : healthScore >= 60 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"
              }`}>
                {healthScore >= 80 ? "↑" : healthScore >= 60 ? "→" : "↓"} {scoreLabel}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Quick Action Cards */}
        <Link to="/appointment" className="group animate-fade-in-up delay-5">
          <Card className="h-full border-0 shadow-card hover:shadow-card-hover transition-all duration-300">
            <CardContent className="p-6 flex flex-col h-full">
              <div className="w-10 h-10 rounded-xl bg-brand-50 ring-1 ring-brand-100 flex items-center justify-center mb-4">
                <CalendarPlus className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="font-semibold mb-1">体检预约</h3>
              <p className="text-sm text-muted-foreground mb-4 flex-1">在线选择套餐，快速预约体检</p>
              <span className="text-sm text-primary font-semibold inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                去预约 <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </CardContent>
          </Card>
        </Link>

        <Link to="/reports" className="group animate-fade-in-up delay-6">
          <Card className="h-full border-0 shadow-card hover:shadow-card-hover transition-all duration-300">
            <CardContent className="p-6 flex flex-col h-full">
              <div className="w-10 h-10 rounded-xl bg-blue-50 ring-1 ring-blue-100 flex items-center justify-center mb-4">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-1">体检报告</h3>
              <p className="text-sm text-muted-foreground mb-4 flex-1">查看历年报告，追踪健康变化</p>
              <span className="text-sm text-primary font-semibold inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                查看报告 <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Bottom quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in-up delay-6">
        {[
          { to: "/analysis", icon: TrendingUp, label: "异常分析", desc: "指标追踪", color: "text-rose-500", bg: "bg-rose-50", ring: "ring-rose-100" },
          { to: "/visualization", icon: Activity, label: "数据可视化", desc: "趋势图表", color: "text-violet-500", bg: "bg-violet-50", ring: "ring-violet-100" },
          { to: "/orders", icon: Heart, label: "我的订单", desc: "体检订单", color: "text-brand-500", bg: "bg-brand-50", ring: "ring-brand-100" },
          { to: "/profile", icon: FileText, label: "健康档案", desc: "个人信息", color: "text-amber-500", bg: "bg-amber-50", ring: "ring-amber-100" },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.to} to={item.to} className="group">
              <Card className="border-0 shadow-sm hover:shadow-card transition-all duration-300">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg ${item.bg} ring-1 ${item.ring} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`h-4 w-4 ${item.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
