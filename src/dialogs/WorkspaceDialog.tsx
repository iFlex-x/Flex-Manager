import { useState } from 'react'
import { useApp } from '../app/context'
import { uid } from '../core/derive'
import type { Workspace } from '../core/types'
import Modal from '../components/Modal'

interface Props {
  workspace?: Workspace
  onClose: () => void
  onSave: (workspace: Workspace) => void
}

export default function WorkspaceDialog({ workspace, onClose, onSave }: Props) {
  const { t } = useApp()
  const [name, setName] = useState(workspace?.name ?? '')
  const [error, setError] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (!name.trim()) {
      setError(t.workspaceNameRequired)
      return
    }
    onSave({
      id: workspace?.id ?? uid('ws'),
      name: name.trim(),
      isDefault: workspace?.isDefault ?? false,
      createdAt: workspace?.createdAt ?? new Date().toISOString(),
    })
  }

  return (
    <Modal title={workspace ? t.editWorkspaceTitle : t.addWorkspaceTitle} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="ws-name">{t.workspaceName}</label>
          <input
            id="ws-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Client A"
            autoFocus
          />
        </div>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {t.cancel}
          </button>
          <button type="submit" className="btn btn-primary">
            {workspace ? t.saveChanges : t.addWorkspace}
          </button>
        </div>
      </form>
    </Modal>
  )
}
