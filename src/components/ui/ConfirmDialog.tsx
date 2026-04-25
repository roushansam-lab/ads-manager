'use client'
import { AlertTriangle } from 'lucide-react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'warning' | 'info'
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  variant = 'danger', onConfirm, onCancel
}: ConfirmDialogProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-modal p-6 w-full max-w-sm animate-fade-in">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 ${
          variant === 'danger' ? 'bg-danger-light' : variant === 'warning' ? 'bg-warning-light' : 'bg-info-light'
        }`}>
          <AlertTriangle className={`w-5 h-5 ${
            variant === 'danger' ? 'text-danger' : variant === 'warning' ? 'text-warning' : 'text-info'
          }`} />
        </div>
        <h3 className="text-base font-semibold text-ink-primary mb-1">{title}</h3>
        <p className="text-sm text-ink-secondary mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm font-medium rounded-lg border border-surface-3 text-ink-secondary hover:bg-surface-1 transition-colors">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors ${
            variant === 'danger' ? 'bg-danger hover:bg-danger/90' :
            variant === 'warning' ? 'bg-warning hover:bg-warning/90' : 'bg-brand-500 hover:bg-brand-600'
          }`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
