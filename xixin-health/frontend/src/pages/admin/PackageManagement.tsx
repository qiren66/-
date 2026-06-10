import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, ArrowUpCircle, ArrowDownCircle } from "lucide-react"
import { toast } from "sonner"
import * as appointmentApi from "@/api/appointment"
import type { HealthPackage } from "@/types/appointment"

export function AdminPackageManagement() {
  const [packages, setPackages] = useState<HealthPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPackages = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await appointmentApi.getPackages()
      setPackages(data)
    } catch { setError("加载套餐列表失败") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchPackages() }, [fetchPackages])

  const handleToggleStatus = async (id: number) => {
    try {
      await appointmentApi.togglePackageStatus(id)
      await fetchPackages()
    } catch { setError("操作失败，请稍后重试") }
  }

  if (loading) return <Loading className="py-20" text="加载套餐数据..." />
  if (error) return <ErrorState message={error} onRetry={fetchPackages} />

  return (
    <div className="space-y-6">
      <PageHeader title="套餐管理" description="管理体检套餐信息" action={<Button className="btn-gradient rounded-xl" onClick={() => toast.info("新增套餐功能开发中")}><Plus className="mr-2 h-4 w-4" />新增套餐</Button>} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {packages.map((pkg) => (
          <Card key={pkg.id} className="border-0 shadow-card card-hover">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base">{pkg.name}</h3>
                <Badge variant={pkg.status === "active" ? "success" : "secondary"}>{pkg.status === "active" ? "启用" : "停用"}</Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{pkg.description}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{pkg.duration}分钟 · {pkg.items?.length || 0}项</span>
                <span className="text-lg font-bold text-brand-600">¥{pkg.price}</span>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1 rounded-lg" onClick={() => toast.info("编辑功能开发中")}>编辑</Button>
                <Button variant="outline" size="sm" className={`flex-1 rounded-lg ${pkg.status === "active" ? "text-destructive hover:bg-destructive/10" : "text-emerald-600 hover:bg-emerald-50"}`}
                  onClick={() => handleToggleStatus(pkg.id)}>
                  {pkg.status === "active" ? <><ArrowDownCircle className="mr-1 h-3.5 w-3.5" />下架</> : <><ArrowUpCircle className="mr-1 h-3.5 w-3.5" />上架</>}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
