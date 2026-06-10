import { memo } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/authStore"
import {
  LayoutDashboard,
  CalendarPlus,
  ClipboardList,
  ShoppingBag,
  FileText,
  BarChart3,
  TrendingUp,
  UserCircle,
  Users,
  Package,
  ChevronLeft,
  Heart,
  CalendarCheck,
  Receipt,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}

const userLinks = [
  { to: "/dashboard", icon: LayoutDashboard, label: "健康总览" },
  { to: "/appointment", icon: CalendarPlus, label: "体检预约" },
  { to: "/appointment/my", icon: CalendarCheck, label: "我的预约" },
  { to: "/orders", icon: ShoppingBag, label: "我的订单" },
  { to: "/reports", icon: FileText, label: "体检报告" },
  { to: "/reports/compare", icon: ClipboardList, label: "历年对比" },
  { to: "/visualization", icon: BarChart3, label: "数据可视化" },
  { to: "/analysis", icon: TrendingUp, label: "异常分析" },
  { to: "/profile", icon: UserCircle, label: "个人信息" },
]

const adminLinks = [
  { to: "/admin", icon: LayoutDashboard, label: "管理总览" },
  { to: "/admin/users", icon: Users, label: "用户管理" },
  { to: "/admin/packages", icon: Package, label: "套餐管理" },
  { to: "/admin/appointments", icon: CalendarCheck, label: "预约管理" },
  { to: "/admin/orders", icon: Receipt, label: "订单管理" },
  { to: "/admin/reports", icon: FileText, label: "报告管理" },
]

export const Sidebar = memo(function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const { user } = useAuthStore()
  const location = useLocation()
  const isAdmin = user?.role === "admin"
  const links = isAdmin ? adminLinks : userLinks

  return (
    <>
      {/* 移动端遮罩 */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={onMobileClose}
        />
      )}

      {/* 侧边栏 */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full bg-card border-r border-border/50 flex flex-col",
          "transition-all duration-300 ease-smooth",
          "shadow-sm",
          collapsed ? "w-[72px]" : "w-[250px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo 区域 */}
        <div className="flex items-center h-[68px] px-4 border-b border-border/40">
          <div className={cn(
            "flex items-center gap-3 overflow-hidden transition-all",
            collapsed && "justify-center w-full"
          )}>
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-md shadow-brand-500/20">
              <Heart className="h-[18px] w-[18px] text-white" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-[15px] text-foreground tracking-tight whitespace-nowrap leading-tight">
                  熙心健康
                </span>
                <span className="text-[10px] text-muted-foreground/70 font-medium uppercase tracking-wider">
                  Health Platform
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 导航链接 */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {!collapsed && (
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50 px-3 mb-2 mt-1">
              {isAdmin ? "管理功能" : "导航菜单"}
            </p>
          )}
          {links.map((link) => {
            const Icon = link.icon
            const isActive = link.to === "/dashboard"
              ? location.pathname === "/dashboard"
              : location.pathname === link.to || location.pathname.startsWith(link.to + "/")
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onMobileClose}
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-[11px] rounded-xl text-[13.5px] font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/[0.08] text-primary nav-active-glow"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  collapsed && "justify-center px-2"
                )}
                title={collapsed ? link.label : undefined}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200",
                  isActive
                    ? "bg-primary/10"
                    : "bg-transparent group-hover:bg-muted",
                )}>
                  <Icon className={cn(
                    "h-[18px] w-[18px] transition-all duration-200",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )} />
                </div>
                {!collapsed && (
                  <span className="truncate">{link.label}</span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* 用户信息 (展开时) */}
        {!collapsed && user && (
          <div className="px-3 pb-2">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-muted/40">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-white">{user.name?.[0] || "U"}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-[11px] text-muted-foreground">{isAdmin ? "管理员" : "普通用户"}</p>
              </div>
            </div>
          </div>
        )}

        {/* 底部折叠按钮 */}
        <Separator className="opacity-40" />
        <div className="p-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className={cn(
              "w-full justify-center text-muted-foreground hover:text-foreground transition-colors",
              collapsed ? "h-9 w-9 p-0" : "justify-start gap-3"
            )}
          >
            <ChevronLeft className={cn(
              "h-4 w-4 transition-transform duration-300",
              collapsed && "rotate-180"
            )} />
            {!collapsed && <span className="text-xs">收起菜单</span>}
          </Button>
        </div>
      </aside>
    </>
  )
})
