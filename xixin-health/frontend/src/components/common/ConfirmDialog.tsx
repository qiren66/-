import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "default" | "destructive"
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "确认",
  cancelLabel = "取消",
  variant = "default",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onCancel}>
      <Card className="w-full max-w-sm mx-4 border-0 shadow-xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            {variant === "destructive" && (
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
            )}
            <div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" className="rounded-xl" onClick={onCancel} disabled={loading}>{cancelLabel}</Button>
            <Button
              className={`rounded-xl ${variant === "destructive" ? "bg-destructive text-white hover:bg-destructive/90" : "btn-gradient"}`}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? "处理中..." : confirmLabel}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
