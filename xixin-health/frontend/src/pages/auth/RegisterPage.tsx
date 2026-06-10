import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Heart, Eye, EyeOff, UserPlus, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useAuthStore } from "@/store/authStore"

export function RegisterPage() {
  const [form, setForm] = useState({ name: "", username: "", phone: "", password: "", confirmPassword: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { register } = useAuth()
  const { isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true })
    }
  }, [isAuthenticated, navigate])

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!form.name || !form.username || !form.phone || !form.password) {
      setError("请填写所有必填字段")
      return
    }
    if (form.password !== form.confirmPassword) {
      setError("两次密码输入不一致")
      return
    }
    if (form.phone.length !== 11) {
      setError("请输入正确的手机号")
      return
    }
    setLoading(true)
    try {
      await register({ name: form.name, username: form.username, phone: form.phone, password: form.password })
    } catch {
      setError("注册失败，用户名可能已被使用")
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3
  const strengthLabels = ["", "弱", "中", "强"]
  const strengthColors = ["", "bg-destructive", "bg-warning", "bg-success"]

  return (
    <div className="min-h-screen flex auth-bg">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden gradient-hero items-center justify-center p-12">
        <div className="relative z-10 max-w-md text-white animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm mb-8 border border-white/20">
            <UserPlus className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">开启健康之旅</h1>
          <p className="text-lg text-white/70 font-light leading-relaxed mb-10">
            创建账号，开始记录和管理您的健康档案
          </p>
          <div className="space-y-4">
            {[
              "建立个人健康档案",
              "在线预约优质体检套餐",
              "智能分析历年健康数据",
              "异常指标实时预警提醒",
            ].map((text, i) => (
              <div key={i} className={`flex items-center gap-3 animate-fade-in-up delay-${i + 2}`}>
                <CheckCircle2 className="h-5 w-5 text-white/80 flex-shrink-0" />
                <span className="text-white/90">{text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute top-10 -left-10 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-[440px] animate-fade-in">
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-primary mb-4 shadow-lg shadow-brand-500/20">
              <Heart className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">熙心健康</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">创建账号</h2>
            <p className="text-muted-foreground mt-2">填写信息，建立您的健康档案</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">真实姓名 *</Label>
                <Input id="name" placeholder="请输入姓名" value={form.name} onChange={(e) => update("name", e.target.value)}
                  className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">手机号 *</Label>
                <Input id="phone" placeholder="请输入手机号" maxLength={11} value={form.phone} onChange={(e) => update("phone", e.target.value)}
                  className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">用户名 *</Label>
              <Input id="username" placeholder="设置登录用户名" value={form.username} onChange={(e) => update("username", e.target.value)} autoComplete="username"
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reg-pwd" className="text-sm font-medium">密码 *</Label>
              <div className="relative">
                <Input id="reg-pwd" type={showPassword ? "text" : "password"} placeholder="设置密码（至少6位）" value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  className="h-11 pr-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.password && (
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex-1 flex gap-1">
                    {[1, 2, 3].map((level) => (
                      <div key={level} className={`h-1 flex-1 rounded-full transition-all duration-300 ${passwordStrength >= level ? strengthColors[passwordStrength] : "bg-muted"}`} />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">{strengthLabels[passwordStrength]}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPwd" className="text-sm font-medium">确认密码 *</Label>
              <Input id="confirmPwd" type="password" placeholder="再次输入密码" value={form.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="text-xs text-destructive mt-1">两次密码输入不一致</p>
              )}
            </div>

            {error && (
              <div className="text-sm text-destructive bg-destructive/8 border border-destructive/15 rounded-xl px-4 py-3 animate-scale-in" role="alert">{error}</div>
            )}

            <Button type="submit" className="w-full h-11 btn-gradient font-semibold text-base rounded-xl mt-2" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  注册中...
                </span>
              ) : "注册账号"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              已有账号？
              <Link to="/login" className="text-primary hover:text-primary/80 ml-1.5 font-semibold transition-colors">去登录</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
