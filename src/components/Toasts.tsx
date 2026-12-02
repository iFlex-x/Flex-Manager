import { CheckCircle2 } from 'lucide-react'

export interface ToastItem {
  id: number
  message: string
}

export default function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((item) => (
        <div className="toast" key={item.id}>
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{item.message}</span>
        </div>
      ))}
    </div>
  )
}
