import { useState, useEffect, useCallback } from "react"
import { Link } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, Receipt, CreditCard, XCircle, ShoppingBag } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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

export function OrderList() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<{ orderId: number; action: "pay" | "cancel" } | null>(null)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const data = await orderApi.getOrders()
      setOrders(data)
    } catch {
      console.error("Failed to load orders")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const handlePay = async (id: number) => {
    setActionLoading(id)
    try {
      await orderApi.payOrder(id)
      await fetchOrders()
    } catch {
      console.error("Payment failed")
    } finally {
      setActionLoading(null)
      setConfirmDialog(null)
    }
  }

  const handleCancel = async (id: number) => {
    setActionLoading(id)
    try {
      await orderApi.cancelOrder(id)
      await fetchOrders()
    } catch {
      console.error("Cancel failed")
    } finally {
      setActionLoading(null)
      setConfirmDialog(null)
    }
  }

  if (loading) return <Loading className="py-20" text="加载订单数据..." />

  return (
    <div className="space-y-6">
      <PageHeader title="我的订单" description="查看和管理体检订单" />

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-muted/40 p-1 rounded-xl gap-1">
          <TabsTrigger value="all" className="rounded-lg">全部</TabsTrigger>
          <TabsTrigger value="pending" className="rounded-lg">待支付</TabsTrigger>
          <TabsTrigger value="paid" className="rounded-lg">已支付</TabsTrigger>
          <TabsTrigger value="completed" className="rounded-lg">已完成</TabsTrigger>
        </TabsList>

        {["all", "pending", "paid", "completed"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            {orders.filter((o) => tab === "all" || o.status === tab).length === 0 ? (
              <Card className="border-0 shadow-card">
                <CardContent className="p-16 text-center space-y-4">
                  <ShoppingBag className="h-12 w-12 text-muted-foreground/20 mx-auto" />
                  <p className="text-muted-foreground">暂无订单记录</p>
                  <Button asChild className="btn-gradient rounded-xl"><Link to="/appointment">去预约体检</Link></Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {orders.filter((o) => tab === "all" || o.status === tab).map((order, i) => {
                  const st = statusMap[order.status] || statusMap.pending
                  const isLoading = actionLoading === order.id
                  return (
                    <Card key={order.id} className={`border-0 shadow-card card-hover animate-fade-in-up delay-${Math.min(i + 1, 4)}`}>
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                          <div className="flex items-start gap-4">
                            <div className="w-11 h-11 rounded-xl bg-brand-50 ring-1 ring-brand-100 flex items-center justify-center flex-shrink-0">
                              <Receipt className="h-5 w-5 text-brand-600" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5">
                                <span className="font-semibold">{order.packageName || "体检套餐"}</span>
                                <Badge variant="outline" className={st.className}>{st.label}</Badge>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>订单号：{order.orderNo}</span>
                                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{order.createdAt}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-2xl font-bold text-foreground tracking-tight">¥{order.amount}</span>
                            {order.status === "pending" && (
                              <div className="flex gap-2">
                                <Button size="sm" className="btn-gradient rounded-lg" disabled={isLoading}
                                  onClick={() => setConfirmDialog({ orderId: order.id, action: "pay" })}>
                                  {isLoading ? "处理中..." : <><CreditCard className="mr-1.5 h-3.5 w-3.5" />支付</>}
                                </Button>
                                <Button size="sm" variant="outline" className="rounded-lg text-destructive hover:bg-destructive/10" disabled={isLoading}
                                  onClick={() => setConfirmDialog({ orderId: order.id, action: "cancel" })}>
                                  <XCircle className="mr-1.5 h-3.5 w-3.5" />取消
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* 确认对话框 */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
          <Card className="w-full max-w-sm mx-4 border-0 shadow-xl animate-scale-in">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-lg font-bold">
                {confirmDialog.action === "pay" ? "确认支付" : "确认取消"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {confirmDialog.action === "pay"
                  ? "确定要支付此订单吗？支付后预约将自动确认。"
                  : "确定要取消此订单吗？取消后不可恢复。"}
              </p>
              <div className="flex gap-3 justify-end">
                <Button variant="outline" className="rounded-xl" onClick={() => setConfirmDialog(null)}>取消</Button>
                <Button
                  className={`rounded-xl ${confirmDialog.action === "pay" ? "btn-gradient" : "bg-destructive text-white hover:bg-destructive/90"}`}
                  onClick={() => confirmDialog.action === "pay" ? handlePay(confirmDialog.orderId) : handleCancel(confirmDialog.orderId)}
                >
                  {confirmDialog.action === "pay" ? "确认支付" : "确认取消"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
