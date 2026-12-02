import { AlertTriangle } from 'lucide-react'
import type { ConfirmRequest } from '../app/context'
import Modal from './Modal'

interface Props extends ConfirmRequest {
  onCancel: () => void
}

export default function ConfirmDialog({ title, body, confirmLabel, cancelLabel, danger, onConfirm, onCancel }: Props) {
  return (
    <Modal title={title} onClose={onCancel} size="md">
      <div className="confirm-body">
        {danger && (
          <span className="confirm-icon" aria-hidden="true">
            <AlertTriangle size={20} />
          </span>
        )}
        <p>{body}</p>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
