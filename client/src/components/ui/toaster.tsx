import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

function ToastWithProgress({ 
  id, 
  title, 
  description, 
  action, 
  duration,
  ...props 
}: any) {
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    if (!duration || duration <= 0) return

    const startTime = Date.now()
    const intervalId = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100)
      setProgress(remaining)
      
      if (remaining === 0) {
        clearInterval(intervalId)
      }
    }, 16) // ~60fps

    return () => clearInterval(intervalId)
  }, [duration])

  return (
    <Toast {...props}>
      <div className="grid gap-1 w-full">
        {title && <ToastTitle>{title}</ToastTitle>}
        {description && (
          <ToastDescription>{description}</ToastDescription>
        )}
        {duration && duration > 0 && (
          <div className="mt-2 w-full h-1 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-chart-2 transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
      {action}
      <ToastClose />
    </Toast>
  )
}

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function (toast) {
        return <ToastWithProgress key={toast.id} {...toast} />
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
