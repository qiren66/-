import { useState, useEffect, useCallback } from "react"
import { PageHeader } from "@/components/common/PageHeader"
import { Loading } from "@/components/common/Loading"
import { ErrorState } from "@/components/common/ErrorState"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, UserCheck, UserX, Download } from "lucide-react"
import { toast } from "sonner"
import * as userApi from "@/api/user"
import type { User } from "@/types/user"

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await userApi.getUsers({ page: 1, pageSize: 50 }) as any
      setUsers(Array.isArray(data) ? data : (data?.list || []))
      setTotal(data?.total || 0)
    } catch { setError("加载用户列表失败") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleToggleStatus = async (id: number) => {
    try {
      await userApi.toggleUserStatus(id)
      await fetchUsers()
    } catch { setError("操作失败，请稍后重试") }
  }

  const handleExportCSV = () => {
    const headers = ["ID", "用户名", "姓名", "手机号", "角色", "状态"]
    const rows = users.map((u) => [u.id, u.username, u.name, u.phone, u.role === "admin" ? "管理员" : "普通用户", u.status === "active" ? "正常" : "已禁用"])
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n")
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `users_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("用户列表已导出")
  }

  if (loading) return <Loading className="py-20" text="加载用户数据..." />
  if (error) return <ErrorState message={error} onRetry={fetchUsers} />

  return (
    <div className="space-y-6">
      <PageHeader title="用户管理" description={`管理系统注册用户（共 ${total} 人）`} action={<Button variant="outline" onClick={handleExportCSV}><Download className="mr-2 h-4 w-4" />导出列表</Button>} />

      <Card className="border-0 shadow-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full table-refined" role="table" aria-label="用户列表">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-sm">
                  <th className="px-5 py-3.5 font-semibold text-foreground">ID</th>
                  <th className="px-5 py-3.5 font-semibold text-foreground">姓名</th>
                  <th className="px-5 py-3.5 font-semibold text-foreground">手机号</th>
                  <th className="px-5 py-3.5 font-semibold text-foreground">角色</th>
                  <th className="px-5 py-3.5 font-semibold text-foreground">状态</th>
                  <th className="px-5 py-3.5 font-semibold text-foreground">注册时间</th>
                  <th className="px-5 py-3.5 font-semibold text-foreground">操作</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b last:border-0 text-sm">
                    <td className="px-5 py-3.5">{user.id}</td>
                    <td className="px-5 py-3.5 font-medium">{user.name}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{user.phone}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role === "admin" ? "管理员" : "用户"}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={user.status === "active" ? "success" : "secondary"}>{user.status === "active" ? "活跃" : "停用"}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{user.createdAt?.slice(0, 10)}</td>
                    <td className="px-5 py-3.5">
                      {user.role !== "admin" && (
                        <Button variant="outline" size="sm" className={`rounded-lg text-xs h-7 ${user.status === "active" ? "text-destructive hover:bg-destructive/10" : "text-emerald-600 hover:bg-emerald-50"}`}
                          onClick={() => handleToggleStatus(user.id)}>
                          {user.status === "active" ? <><UserX className="mr-1 h-3 w-3" />禁用</> : <><UserCheck className="mr-1 h-3 w-3" />启用</>}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
