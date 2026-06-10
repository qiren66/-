import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Receipt } from "lucide-react"
import * as orderApi from "@/api/order"
import type { Order } from "@/types/order"

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: "待支付", className: "bg-amber-50 text-amber-700 border-amber-200" },
  paid: { label: "已支付", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  used: { label: "已使用", className: "bg-blue-50 text-blue-700 border-blue-200" },
  completed: { label: "已完成", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  refunded: { label: "已退款", className: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "已取消", className: "bg-gray-50 text-gray-500 border-gray-200" },
}

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await orderApi.getAdminOrders({ page: 1, pageSize: 50 })
      setOrders(data.list || [])
      setTotal(data.total || 0)
    } catch { setError("加载订单列表失败") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  if (loading) return <Loading className="py-20" text="加载订单数据..." />
  if (error) return <ErrorState message={error} onRetry={fetchOrders} />

  return (
    <div className="space-y-6">
      <PageHeader title="订单管理" description={`查看所有体检订单（共 ${total} 条）`} />

      <Card className="border-0 shadow-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full table-refined" role="table">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-sm">
                  <th className="px-5 py-3.5 font-semibold">ID</th>
                  <th className="px-5 py-3.5 font-semibold">订单号</th>
                  <th className="px-5 py-3.5 font-semibold">用户ID</th>
                  <th className="px-5 py-3.5 font-semibold">套餐</th>
                  <th className="px-5 py-3.5 font-semibold">金额</th>
                  <th className="px-5 py-3.5 font-semibold">状态</th>
                  <th className="px-5 py-3.5 font-semibold">创建时间</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const st = statusMap[order.status] || statusMap.pending
                  return (
                    <tr key={order.id} className="border-b last:border-0 text-sm">
                      <td className="px-5 py-3.5">{order.id}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Receipt className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="font-mono text-xs">{order.orderNo}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">#{order.userId}</td>
                      <td className="px-5 py-3.5 font-medium">{order.packageName}</td>
                      <td className="px-5 py-3.5 font-bold">¥{order.amount}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant="outline" className={st.className}>{st.label}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">
                        <div className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{order.createdAt}</div>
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
