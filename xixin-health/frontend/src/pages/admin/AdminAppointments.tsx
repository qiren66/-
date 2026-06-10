import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CalendarDays, Clock, MapPin, ChevronDown } from "lucide-react"
import * as appointmentApi from "@/api/appointment"
import type { Appointment } from "@/types/appointment"

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "待确认", className: "bg-amber-50 text-amber-700 border-amber-200" },
  confirmed: { label: "已确认", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  completed: { label: "已完成", className: "bg-blue-50 text-blue-700 border-blue-200" },
  cancelled: { label: "已取消", className: "bg-muted text-muted-foreground border-border" },
}

const statusOptions = [
  { value: "confirmed", label: "确认" },
  { value: "completed", label: "完成" },
  { value: "cancelled", label: "取消" },
]

export function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await appointmentApi.getAdminAppointments({ page: 1, pageSize: 50 })
      setAppointments(data.list || [])
      setTotal(data.total || 0)
    } catch { setError("加载预约列表失败") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchAppointments() }, [fetchAppointments])

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await appointmentApi.updateAppointmentStatus(id, status)
      await fetchAppointments()
    } catch { console.error("Failed to update status") }
  }

  if (loading) return <Loading className="py-20" text="加载预约数据..." />
  if (error) return <ErrorState message={error} onRetry={fetchAppointments} />

  return (
    <div className="space-y-6">
      <PageHeader title="预约管理" description={`管理所有用户体检预约（共 ${total} 条）`} />

      <Card className="border-0 shadow-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full table-refined" role="table">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-sm">
                  <th className="px-5 py-3.5 font-semibold">ID</th>
                  <th className="px-5 py-3.5 font-semibold">用户ID</th>
                  <th className="px-5 py-3.5 font-semibold">套餐</th>
                  <th className="px-5 py-3.5 font-semibold">日期/时段</th>
                  <th className="px-5 py-3.5 font-semibold">机构</th>
                  <th className="px-5 py-3.5 font-semibold">状态</th>
                  <th className="px-5 py-3.5 font-semibold">操作</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => {
                  const st = statusMap[apt.status] || statusMap.pending
                  return (
                    <tr key={apt.id} className="border-b last:border-0 text-sm">
                      <td className="px-5 py-3.5">{apt.id}</td>
                      <td className="px-5 py-3.5">#{apt.userId}</td>
                      <td className="px-5 py-3.5 font-medium">{apt.packageName}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <CalendarDays className="h-3.5 w-3.5" />{apt.appointmentDate}
                          <Clock className="h-3.5 w-3.5 ml-1" />{apt.timeSlot}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">
                        <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{apt.hospital}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="outline" className={st.className}>{st.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        {apt.status === "pending" || apt.status === "confirmed" ? (
                          <div className="flex gap-1.5">
                            {statusOptions.filter((o) => o.value !== apt.status).map((opt) => (
                              <Button key={opt.value} variant="outline" size="sm" className="rounded-lg text-xs h-7"
                                onClick={() => handleStatusChange(apt.id, opt.value)}>
                                {opt.label}
                              </Button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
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
