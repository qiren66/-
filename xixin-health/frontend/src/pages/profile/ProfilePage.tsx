import { useState, useEffect } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { User, Heart, Mail, Phone, Ruler, Weight, Droplets, AlertCircle, Lock, Eye, EyeOff } from "lucide-react"
import * as userApi from "@/api/user"
import * as authApi from "@/api/auth"
import { useAuthStore } from "@/store/authStore"
import type { User as UserType } from "@/types/user"

export function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Partial<UserType>>({})
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (user) setForm({ name: user.name, phone: user.phone, email: user.email, height: user.height, weight: user.weight, bloodType: user.bloodType, allergyInfo: user.allergyInfo })
  }, [user])

  const handleSave = async () => {
    setLoading(true)
    setError("")
    try {
      const updated = await userApi.updateProfile(form)
      setUser(updated)
      setEditing(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败，请重试")
    } finally {
      setLoading(false)
    }
  }

  const update = (field: string, value: string | number | null) => setForm((f) => ({ ...f, [field]: value }))

  // 修改密码状态
  const [pwdForm, setPwdForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" })
  const [pwdLoading, setPwdLoading] = useState(false)
  const [pwdMsg, setPwdMsg] = useState("")
  const [pwdError, setPwdError] = useState("")
  const [showOldPwd, setShowOldPwd] = useState(false)

  const handlePasswordChange = async () => {
    setPwdError("")
    setPwdMsg("")
    if (!pwdForm.oldPassword || !pwdForm.newPassword || !pwdForm.confirmPassword) {
      setPwdError("请填写所有密码字段")
      return
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError("两次新密码输入不一致")
      return
    }
    if (pwdForm.newPassword.length < 6) {
      setPwdError("新密码至少6个字符")
      return
    }
    setPwdLoading(true)
    try {
      await authApi.changePassword(pwdForm)
      setPwdMsg("密码修改成功")
      setPwdForm({ oldPassword: "", newPassword: "", confirmPassword: "" })
      setTimeout(() => setPwdMsg(""), 3000)
    } catch (err: any) {
      setPwdError(err?.response?.data?.message || "密码修改失败")
    } finally {
      setPwdLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader title="个人信息" description="管理您的个人和健康档案" />

      {/* Profile Header Card */}
      <Card className="border-0 shadow-card overflow-hidden animate-fade-in">
        <div className="h-24 gradient-hero" />
        <CardContent className="px-6 pb-6 -mt-10">
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center ring-4 ring-card shadow-lg">
              <User className="h-9 w-9 text-white" />
            </div>
            <div className="pb-1">
              <h2 className="text-xl font-bold">{user?.name || "用户"}</h2>
              <p className="text-sm text-muted-foreground">{user?.role === "admin" ? "管理员" : "普通用户"} · {user?.phone}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Form */}
      <Card className="border-0 shadow-card animate-fade-in-up delay-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">基本信息</CardTitle>
          {!editing && (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="rounded-xl">编辑信息</Button>
          )}
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-muted-foreground" />姓名</Label>
              <Input value={form.name || ""} onChange={(e) => update("name", e.target.value)} disabled={!editing}
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-muted-foreground" />手机号</Label>
              <Input value={form.phone || ""} disabled
                className="h-11 bg-muted/30 border-border/40 opacity-60" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-muted-foreground" />邮箱</Label>
              <Input value={form.email || ""} onChange={(e) => update("email", e.target.value)} disabled={!editing} placeholder="选填"
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><Droplets className="h-3.5 w-3.5 text-muted-foreground" />血型</Label>
              <Input value={form.bloodType || ""} onChange={(e) => update("bloodType", e.target.value)} disabled={!editing} placeholder="选填"
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60" />
            </div>
          </div>

          <Separator />
          <h4 className="font-semibold text-sm flex items-center gap-1.5"><Heart className="h-3.5 w-3.5 text-primary" />健康信息</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><Ruler className="h-3.5 w-3.5 text-muted-foreground" />身高 (cm)</Label>
              <Input type="number" value={form.height ?? ""} onChange={(e) => update("height", e.target.value ? Number(e.target.value) : null)} disabled={!editing} placeholder="选填"
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><Weight className="h-3.5 w-3.5 text-muted-foreground" />体重 (kg)</Label>
              <Input type="number" value={form.weight ?? ""} onChange={(e) => update("weight", e.target.value ? Number(e.target.value) : null)} disabled={!editing} placeholder="选填"
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-1.5"><AlertCircle className="h-3.5 w-3.5 text-muted-foreground" />过敏史</Label>
              <Input value={form.allergyInfo || ""} onChange={(e) => update("allergyInfo", e.target.value)} disabled={!editing} placeholder="无"
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-60" />
            </div>
          </div>

          {editing && (
            <div className="flex gap-3 pt-2">
              <Button onClick={handleSave} disabled={loading} className="btn-gradient rounded-xl">
                {loading ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />保存中...</span>
                ) : "保存修改"}
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)} className="rounded-xl">取消</Button>
            </div>
          )}
          {saved && <span className="text-sm text-emerald-600 font-medium animate-fade-in">✓ 已保存</span>}
          {error && <span className="text-sm text-destructive animate-fade-in">{error}</span>}
        </CardContent>
      </Card>

      {/* 修改密码 */}
      <Card className="border-0 shadow-card animate-fade-in-up delay-3">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Lock className="h-4 w-4 text-primary" />修改密码</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">旧密码</Label>
            <div className="relative">
              <Input type={showOldPwd ? "text" : "password"} value={pwdForm.oldPassword}
                onChange={(e) => setPwdForm((f) => ({ ...f, oldPassword: e.target.value }))}
                placeholder="请输入当前密码" className="h-11 pr-10 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
              <button type="button" onClick={() => setShowOldPwd(!showOldPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                {showOldPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">新密码</Label>
              <Input type="password" value={pwdForm.newPassword}
                onChange={(e) => setPwdForm((f) => ({ ...f, newPassword: e.target.value }))}
                placeholder="至少6个字符" className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">确认新密码</Label>
              <Input type="password" value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                placeholder="再次输入新密码" className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
          </div>
          <div className="flex gap-3 items-center pt-1">
            <Button onClick={handlePasswordChange} disabled={pwdLoading} className="btn-gradient rounded-xl">
              {pwdLoading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />处理中...</span>
              ) : "修改密码"}
            </Button>
            {pwdMsg && <span className="text-sm text-emerald-600 font-medium animate-fade-in">✓ {pwdMsg}</span>}
            {pwdError && <span className="text-sm text-destructive animate-fade-in">{pwdError}</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
