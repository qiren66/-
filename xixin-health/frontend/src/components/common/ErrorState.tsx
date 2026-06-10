import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AlertCircle, RefreshCw } from "lucide-react"

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  message = "数据加载失败，请稍后重试",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4", className)}>
      <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
        <AlertCircle className="h-7 w-7 text-destructive" />
      </div>
      <h3 className="text-lg font-medium text-foreground mb-2">出错了</h3>
      <p className="text-sm text-muted-foreground text-center max-w-sm mb-4">
        {message}
      </p>
      {onRetry && (
        <Button variant="outline" className="rounded-xl gap-2" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          重新加载
        </Button>
      )}
    </div>
  )
}
