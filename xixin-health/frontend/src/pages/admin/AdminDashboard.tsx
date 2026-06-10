import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Package, FileText, TrendingUp, ShieldCheck, Activity } from "lucide-react"
import * as analysisApi from "@/api/analysis"
import { useFetch } from "@/hooks/useFetch"

export function AdminDashboard() {
  const { data: stats, loading, error, refetch } = useFetch(() => analysisApi.getAdminStats(), [])

  if (loading) return <Loading className="py-20" text="加载统计数据..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  const statCards = [
    { label: "注册用户", value: stats?.totalUsers ?? 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50", ring: "ring-blue-100" },
    { label: "体检套餐", value: stats?.totalPackages ?? 0, icon: Package, color: "text-brand-600", bg: "bg-brand-50", ring: "ring-brand-100" },
    { label: "今日预约", value: stats?.todayAppointments ?? 0, icon: FileText, color: "text-emerald-600", bg: "bg-emerald-50", ring: "ring-emerald-100" },
    { label: "异常报告", value: stats?.abnormalReports ?? 0, icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-50", ring: "ring-amber-100" },
  ]

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl gradient-hero p-6 sm:p-8 text-white animate-fade-in">
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center border border-white/20">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">管理后台</h2>
            <p className="text-white/60 text-sm mt-0.5">熙心健康体检平台管理系统</p>
          </div>
        </div>
        <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/5 blur-2xl" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon
          return (
            <Card key={card.label} className={`border-0 shadow-card stat-card card-hover animate-fade-in-up delay-${i + 1}`}>
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${card.bg} ring-1 ${card.ring} flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">{card.label}</p>
                    <p className="text-3xl font-bold tracking-tight">{card.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="border-0 shadow-card animate-fade-in-up delay-5">
        <CardContent className="p-8 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 ring-1 ring-emerald-100 flex items-center justify-center">
            <Activity className="h-5 w-5 text-emerald-500" />
          </div>
          <div>
            <p className="font-semibold text-sm">系统运行正常</p>
            <p className="text-sm text-muted-foreground">所有服务状态良好，欢迎使用熙心健康管理后台</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
