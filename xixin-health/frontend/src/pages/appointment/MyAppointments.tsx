import { useState, useEffect } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, MapPin, XCircle, CalendarDays } from "lucide-react"
import * as appointmentApi from "@/api/appointment"
import type { Appointment } from "@/types/appointment"

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "待确认", className: "bg-amber-50 text-amber-700 border-amber-200" },
  confirmed: { label: "已确认", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  completed: { label: "已完成", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cancelled: { label: "已取消", className: "bg-muted text-muted-foreground border-border" },
}

export function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("all")
  const [cancelId, setCancelId] = useState<number | null>(null)

  const fetchAppointments = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await appointmentApi.getAppointments()
      setAppointments(data)
    } catch {
      setError("加载预约列表失败，请稍后重试")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAppointments() }, [])

  const handleCancel = async () => {
    if (cancelId === null) return
    try {
      await appointmentApi.cancelAppointment(cancelId)
      await fetchAppointments()
    } catch {
      setError("取消预约失败，请稍后重试")
    } finally {
      setCancelId(null)
    }
  }

  const filtered = activeTab === "all" ? appointments : appointments.filter((a) => a.status === activeTab)

  const tabs = [
    { key: "all", label: "全部" },
    { key: "pending", label: "待确认" },
    { key: "confirmed", label: "已确认" },
    { key: "completed", label: "已完成" },
  ]

  if (loading) return <Loading className="py-20" text="加载预约数据..." />
  if (error) return <ErrorState message={error} onRetry={fetchAppointments} />

  return (
    <div className="space-y-6">
      <PageHeader title="我的预约" description="查看和管理您的体检预约" />

      <div className="flex gap-2 flex-wrap">
        {tabs.map((tab) => (
          <Button key={tab.key} variant={activeTab === tab.key ? "default" : "outline"} size="sm"
            className={activeTab === tab.key ? "btn-gradient rounded-lg" : "rounded-lg"}
            onClick={() => setActiveTab(tab.key)}>
            {tab.label}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="border-0 shadow-card"><CardContent className="p-16 text-center text-muted-foreground">暂无预约记录</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((apt, i) => {
            const st = statusMap[apt.status] || statusMap.pending
            return (
              <Card key={apt.id} className={`border-0 shadow-card card-hover animate-fade-in-up delay-${Math.min(i + 1, 4)}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-xl bg-brand-50 ring-1 ring-brand-100 flex items-center justify-center flex-shrink-0">
                        <CalendarDays className="h-5 w-5 text-brand-600" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold text-foreground">{apt.packageName || "体检套餐"}</span>
                          <Badge variant="outline" className={st.className}>{st.label}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{apt.appointmentDate} {apt.timeSlot}</span>
                          <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{apt.hospital}</span>
                        </div>
                      </div>
                    </div>
                    {apt.status === "pending" && (
                      <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 rounded-xl" onClick={() => setCancelId(apt.id)}>
                        <XCircle className="mr-1.5 h-3.5 w-3.5" />取消预约
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={cancelId !== null}
        title="确认取消预约"
        description="确定要取消此预约吗？取消后不可恢复。"
        confirmLabel="确认取消"
        variant="destructive"
        onConfirm={handleCancel}
        onCancel={() => setCancelId(null)}
      />
    </div>
  )
}
