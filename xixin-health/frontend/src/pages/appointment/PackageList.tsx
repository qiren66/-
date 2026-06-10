import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, Check, Star, Heart } from "lucide-react"
import * as appointmentApi from "@/api/appointment"
import type { HealthPackage } from "@/types/appointment"

export function PackageList() {
  const [packages, setPackages] = useState<HealthPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const navigate = useNavigate()

  const fetchPackages = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await appointmentApi.getPackages()
      setPackages(data)
    } catch {
      setError("加载套餐列表失败，请稍后重试")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPackages() }, [])

  const categories = ["all", "basic", "standard", "comprehensive", "premium"]
  const catLabels: Record<string, string> = { all: "全部", basic: "基础", standard: "标准", comprehensive: "全面", premium: "高端" }

  const filtered = selectedCategory === "all" ? packages : packages.filter((p) => p.category === selectedCategory)

  if (loading) return <Loading className="py-20" text="加载体检套餐..." />
  if (error) return <ErrorState message={error} onRetry={fetchPackages} />

  const highlightIdx = 2 // "全面体检套餐" as featured

  return (
    <div className="space-y-6">
      <PageHeader title="体检预约" description="选择适合您的体检套餐，开始健康管理之旅" />

      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <Button key={cat} variant={selectedCategory === cat ? "default" : "outline"} size="sm"
            className={selectedCategory === cat ? "btn-gradient" : ""}
            onClick={() => setSelectedCategory(cat)}>
            {catLabels[cat]}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="border-0 shadow-card">
          <CardContent className="p-16 text-center">
            <Heart className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-muted-foreground">暂无可选套餐</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {filtered.map((pkg, i) => {
            const isFeatured = i === highlightIdx
            return (
              <Card key={pkg.id} className={`border-0 flex flex-col card-hover animate-fade-in-up delay-${Math.min(i + 1, 4)} ${isFeatured ? "shadow-lg ring-2 ring-primary/20" : "shadow-card"}`}>
                {isFeatured && (
                  <div className="gradient-primary text-white text-center py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 rounded-t-xl">
                    <Star className="h-3 w-3" /> 推荐套餐
                  </div>
                )}
                <CardHeader className={!isFeatured ? "" : ""}>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg leading-tight">{pkg.name}</CardTitle>
                    <Badge variant={pkg.status === "active" ? "default" : "secondary"}
                      className={pkg.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : ""}>
                      {pkg.status === "active" ? "可预约" : "已下线"}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm leading-relaxed">{pkg.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-3">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{pkg.duration}分钟</span>
                    <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5" />{pkg.items?.length ?? 0}项检查</span>
                  </div>
                  {pkg.items && pkg.items.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {pkg.items.slice(0, 4).map((item) => (
                        <span key={item} className="text-[11px] px-2 py-0.5 rounded-md bg-muted/60 text-muted-foreground">{item}</span>
                      ))}
                      {pkg.items.length > 4 && (
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-muted/60 text-muted-foreground">+{pkg.items.length - 4}</span>
                      )}
                    </div>
                  )}
                  <div className="pt-2">
                    <span className="text-3xl font-bold text-foreground tracking-tight">¥{pkg.price}</span>
                    <span className="text-sm text-muted-foreground ml-1">/ 人</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className={`w-full ${isFeatured ? "btn-gradient" : ""} rounded-xl font-medium`}
                    onClick={() => navigate(`/appointment/book/${pkg.id}`)} disabled={pkg.status !== "active"}>
                    立即预约
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
