import { useState } from "react"
import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar"
import { Header } from "./Header"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/store/appStore"

export function AppLayout() {
  const { sidebarCollapsed, toggleSidebar } = useAppStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background noise-overlay">
      {/* 侧边栏 */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* 主内容区 */}
      <div
        className={cn(
          "transition-all duration-300 ease-smooth",
          sidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-[250px]",
          "ml-0"
        )}
      >
        {/* 顶部栏 */}
        <Header
          sidebarCollapsed={sidebarCollapsed}
          onMobileMenuOpen={() => setMobileOpen(true)}
        />

        {/* 页面内容 */}
        <main className="pt-[68px] p-5 sm:p-6 lg:p-8 min-h-screen">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
