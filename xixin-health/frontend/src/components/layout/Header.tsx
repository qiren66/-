import { memo } from "react"
import { Link } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { toast } from "sonner"
import {
  Bell,
  LogOut,
  Menu,
  User,
  Search,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface HeaderProps {
  sidebarCollapsed: boolean
  onMobileMenuOpen: () => void
}

export const Header = memo(function Header({ sidebarCollapsed, onMobileMenuOpen }: HeaderProps) {
  const { user } = useAuthStore()
  const { logout } = useAuth()

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-30 h-[68px] glass border-b border-border/40 transition-all duration-300 ease-smooth",
        sidebarCollapsed ? "left-[72px]" : "left-[250px]",
        "max-lg:left-0"
      )}
    >
      <div className="flex items-center justify-between h-full px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-9 w-9 rounded-lg"
            onClick={onMobileMenuOpen}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">欢迎回来</span>
            <span className="font-semibold text-foreground">{user?.name || "用户"}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={() => toast.info("搜索功能开发中")}>
            <Search className="h-[18px] w-[18px]" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground relative"
            onClick={() => toast.info("通知功能开发中")}>
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive ring-2 ring-card" />
          </Button>

          <div className="w-px h-6 bg-border/60 mx-1" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0 hover:ring-2 hover:ring-primary/20 transition-all">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="gradient-primary text-white text-sm font-bold">
                    {user?.name?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 rounded-xl" align="end">
              <DropdownMenuLabel className="font-normal py-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-white">{user?.name?.[0] || "U"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm">{user?.name || "用户"}</span>
                    <span className="text-xs text-muted-foreground">
                      {user?.role === "admin" ? "管理员" : "普通用户"}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/profile" className="cursor-pointer flex items-center rounded-lg mx-1">
                  <User className="mr-2.5 h-4 w-4 text-muted-foreground" />
                  个人信息
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer flex items-center rounded-lg mx-1 focus:bg-destructive/10">
                <LogOut className="mr-2.5 h-4 w-4" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
})
