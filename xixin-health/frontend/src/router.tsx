import { createBrowserRouter, Navigate } from "react-router-dom"
import { AppLayout } from "@/components/layout/AppLayout"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { AuthGuard } from "@/components/common/AuthGuard"
import { LoginPage } from "@/pages/auth/LoginPage"
import { RegisterPage } from "@/pages/auth/RegisterPage"
import { UserDashboard } from "@/pages/dashboard/UserDashboard"
import { AdminDashboard } from "@/pages/admin/AdminDashboard"
import { PackageList } from "@/pages/appointment/PackageList"
import { BookingForm } from "@/pages/appointment/BookingForm"
import { MyAppointments } from "@/pages/appointment/MyAppointments"
import { ProfilePage } from "@/pages/profile/ProfilePage"
import { OrderList } from "@/pages/orders/OrderList"
import { ReportList } from "@/pages/reports/ReportList"
import { ReportDetail } from "@/pages/reports/ReportDetail"
import { ReportCompare } from "@/pages/reports/ReportCompare"
import { DataVisualization } from "@/pages/analysis/DataVisualization"
import { AbnormalAnalysis } from "@/pages/analysis/AbnormalAnalysis"
import { UserManagement } from "@/pages/admin/UserManagement"
import { AdminPackageManagement } from "@/pages/admin/PackageManagement"
import { AdminAppointments } from "@/pages/admin/AdminAppointments"
import { AdminOrders } from "@/pages/admin/AdminOrders"
import { AdminReports } from "@/pages/admin/AdminReports"

export const router = createBrowserRouter([
  // 公开路由
  {
    path: "/login",
    element: <LoginPage />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
    errorElement: <ErrorBoundary />,
  },

  // 认证路由 - 用户端
  {
    path: "/",
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <UserDashboard /> },
      { path: "appointment", element: <PackageList /> },
      { path: "appointment/book/:packageId", element: <BookingForm /> },
      { path: "appointment/my", element: <MyAppointments /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "orders", element: <OrderList /> },
      { path: "reports", element: <ReportList /> },
      { path: "reports/:id", element: <ReportDetail /> },
      { path: "reports/compare", element: <ReportCompare /> },
      { path: "visualization", element: <DataVisualization /> },
      { path: "analysis", element: <AbnormalAnalysis /> },
    ],
  },

  // 管理员路由
  {
    path: "/admin",
    element: (
      <AuthGuard requiredRole="admin">
        <AppLayout />
      </AuthGuard>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "users", element: <UserManagement /> },
      { path: "packages", element: <AdminPackageManagement /> },
      { path: "appointments", element: <AdminAppointments /> },
      { path: "orders", element: <AdminOrders /> },
      { path: "reports", element: <AdminReports /> },
    ],
  },

  // 404
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />,
  },
])
