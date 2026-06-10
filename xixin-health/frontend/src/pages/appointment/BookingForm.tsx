import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { PageHeader } from "@/components/common/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Calendar, Clock, MapPin, CheckCircle2, Package, Check } from "lucide-react"
import * as appointmentApi from "@/api/appointment"
import type { HealthPackage } from "@/types/appointment"

export function BookingForm() {
  const { packageId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ appointmentDate: "", timeSlot: "08:00-10:00", hospital: "", address: "", notes: "" })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [pkg, setPkg] = useState<HealthPackage | null>(null)

  const timeSlots = ["08:00-10:00", "10:00-12:00", "13:00-15:00", "15:00-17:00"]

  // 获取套餐信息
  useEffect(() => {
    const fetchPackage = async () => {
      try {
        const packages = await appointmentApi.getPackages()
        const found = packages.find((p) => p.id === Number(packageId))
        if (found) setPkg(found)
      } catch { console.error("Failed to load package info") }
    }
    fetchPackage()
  }, [packageId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!form.appointmentDate || !form.hospital || !form.address) {
      setError("请填写完整的预约信息")
      return
    }
    setLoading(true)
    try {
      await appointmentApi.createAppointment({ packageId: Number(packageId), ...form })
      setSuccess(true)
    } catch {
      setError("预约提交失败，请重试")
    } finally {
      setLoading(false)
    }
  }

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }))

  if (success) {
    return (
      <div className="space-y-6 max-w-lg mx-auto">
        <PageHeader title="预约成功" />
        <Card className="border-0 shadow-card animate-scale-in">
          <CardContent className="p-12 text-center space-y-5">
            <div className="w-20 h-20 rounded-2xl bg-emerald-50 ring-2 ring-emerald-100 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2">预约提交成功！</h2>
              <p className="text-muted-foreground text-sm">请等待确认，您可在"我的预约"中查看进度</p>
            </div>
            <div className="flex gap-3 justify-center pt-4">
              <Button onClick={() => navigate("/appointment/my")} className="btn-gradient rounded-xl">查看预约</Button>
              <Button variant="outline" onClick={() => navigate("/dashboard")} className="rounded-xl">返回首页</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <PageHeader title="填写预约信息" action={
        <Button variant="ghost" onClick={() => navigate(-1)} className="rounded-xl"><ArrowLeft className="mr-2 h-4 w-4" />返回</Button>
      } />

      {/* 套餐信息摘要 */}
      {pkg && (
        <Card className="border-0 shadow-card border-l-4 border-l-primary animate-fade-in">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-50 ring-1 ring-brand-100 flex items-center justify-center flex-shrink-0">
                <Package className="h-5 w-5 text-brand-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base mb-1">{pkg.name}</h3>
                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{pkg.description}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{pkg.duration}分钟</span>
                  <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5" />{pkg.items?.length ?? 0}项检查</span>
                  <span className="text-xl font-bold text-foreground">¥{pkg.price}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-0 shadow-card animate-fade-in">
        <CardHeader><CardTitle className="text-lg">预约表单</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><Calendar className="h-4 w-4 text-muted-foreground" />预约日期 *</Label>
              <Input type="date" value={form.appointmentDate} onChange={(e) => update("appointmentDate", e.target.value)}
                     min={new Date().toISOString().split("T")[0]}
                     className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><Clock className="h-4 w-4 text-muted-foreground" />预约时段 *</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {timeSlots.map((slot) => (
                  <Button key={slot} type="button" variant={form.timeSlot === slot ? "default" : "outline"}
                    className={`rounded-xl text-sm ${form.timeSlot === slot ? "btn-gradient" : ""}`}
                    onClick={() => update("timeSlot", slot)}>
                    {slot}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><MapPin className="h-4 w-4 text-muted-foreground" />体检机构 *</Label>
              <Input placeholder="例如：熙心健康体检中心（朝阳店）" value={form.hospital} onChange={(e) => update("hospital", e.target.value)}
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><MapPin className="h-4 w-4 text-muted-foreground" />机构地址 *</Label>
              <Input placeholder="体检机构详细地址" value={form.address} onChange={(e) => update("address", e.target.value)}
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">备注</Label>
              <Input placeholder="如有特殊需求请备注（选填）" value={form.notes} onChange={(e) => update("notes", e.target.value)}
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>

            {error && <div className="text-sm text-destructive bg-destructive/8 border border-destructive/15 rounded-xl px-4 py-3 animate-scale-in">{error}</div>}

            <Button type="submit" className="w-full btn-gradient h-11 rounded-xl font-semibold text-base" size="lg" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />提交中...</span>
              ) : "确认预约"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
