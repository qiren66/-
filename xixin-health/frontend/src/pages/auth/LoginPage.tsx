import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Heart, Eye, EyeOff, Activity, Shield, Clock } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useAuthStore } from "@/store/authStore"

export function LoginPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { login } = useAuth()
  const { isAuthenticated, user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) {
      navigate(user?.role === "admin" ? "/admin" : "/dashboard", { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!username.trim() || !password.trim()) {
      setError("请输入用户名和密码")
      return
    }
    setLoading(true)
    try {
      await login({ username: username.trim(), password })
    } catch {
      setError("用户名或密码错误，请重试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex auth-bg">
      {/* Left Panel - Brand */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden gradient-hero items-center justify-center p-12">
        <div className="relative z-10 max-w-lg text-white">
          <div className="animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm mb-8 border border-white/20">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-3">熙心健康</h1>
            <p className="text-lg text-white/70 font-light leading-relaxed mb-12">
              专业体检管理平台，守护您和家人的每一次心跳
            </p>
          </div>

          <div className="space-y-6 animate-fade-in-up delay-2">
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white/20 transition-colors">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">实时健康追踪</p>
                <p className="text-sm text-white/60">历年指标趋势对比，掌握健康变化</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white/20 transition-colors">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">专业报告分析</p>
                <p className="text-sm text-white/60">AI 智能解读，精准异常预警</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white/20 transition-colors">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium">便捷预约服务</p>
                <p className="text-sm text-white/60">在线选套餐，快速预约体检</p>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative circles */}
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -top-10 -right-10 w-56 h-56 rounded-full bg-white/5 blur-2xl" />
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-[420px] animate-fade-in">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-primary mb-4 shadow-lg shadow-brand-500/20">
              <Heart className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">熙心健康</h1>
            <p className="text-sm text-muted-foreground mt-1">体检管理平台</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">欢迎回来</h2>
            <p className="text-muted-foreground mt-2">登录您的账号查看体检报告和健康数据</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">用户名</Label>
              <Input
                id="username"
                type="text"
                placeholder="请输入用户名"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="h-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">密码</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="请输入密码"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="h-11 pr-11 bg-background border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-destructive bg-destructive/8 border border-destructive/15 rounded-xl px-4 py-3 animate-scale-in" role="alert">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 btn-gradient font-semibold text-base rounded-xl"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  登录中...
                </span>
              ) : "登录"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              还没有账号？
              <Link to="/register" className="text-primary hover:text-primary/80 ml-1.5 font-semibold transition-colors">
                立即注册
              </Link>
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-border/50">
            <p className="text-xs text-muted-foreground/60 text-center">
              演示账号: admin / user1 / user2 · 密码: 123456
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
