'use client'
import { useEffect } from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { useAppStore } from '@/lib/store/app-store'

const icons = {
  success: <CheckCircle2 className="w-4 h-4 text-success" />,
  error: <AlertCircle className="w-4 h-4 text-danger" />,
  warning: <AlertTriangle className="w-4 h-4 text-warning" />,
  info: <Info className="w-4 h-4 text-info" />,
}

const bgMap = {
  success: 'border-l-success bg-success-light',
  error: 'border-l-danger bg-danger-light',
  warning: 'border-l-warning bg-warning-light',
  info: 'border-l-info bg-info-light',
}

export default function ToastContainer() {
  const { toasts, removeToast } = useAppStore()

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onClose }: { toast: any; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000)
    return () => clearTimeout(t)
  }, [onClose])

  return (
    <div className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg border-l-4 shadow-elevated animate-slide-up ${bgMap[toast.type as keyof typeof bgMap]}`}>
      <div className="shrink-0 mt-0.5">{icons[toast.type as keyof typeof icons]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink-primary">{toast.title}</p>
        {toast.message && <p className="text-xs text-ink-secondary mt-0.5">{toast.message}</p>}
      </div>
      <button onClick={onClose} className="shrink-0 text-ink-tertiary hover:text-ink-secondary">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
