import { useState } from 'react'
import { useApp } from '../app/context'
import { PROVIDERS } from '../core/providers'
import { uid } from '../core/derive'
import type { Tool, ToolCategory } from '../core/types'
import Modal from '../components/Modal'

interface Props {
  tool?: Tool
  onClose: () => void
  onSave: (tool: Tool) => void
}

const CATEGORIES: ToolCategory[] = ['assistant', 'developer', 'idle']

export default function ToolDialog({ tool, onClose, onSave }: Props) {
  const { t, workspace } = useApp()
  const [name, setName] = useState(tool?.name ?? '')
  const [providerId, setProviderId] = useState(tool?.providerId ?? 'custom')
  const [category, setCategory] = useState<ToolCategory>(tool?.category ?? 'assistant')
  const [connected, setConnected] = useState(tool?.connected ?? true)
  const [url, setUrl] = useState(tool?.url ?? '')
  const [error, setError] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    const nextName = name.trim()
    if (!nextName) {
      setError(t.toolNameRequired)
      return
    }
    const nextUrl = url.trim()
    if (nextUrl && !/^https?:\/\/\S+$/i.test(nextUrl)) {
      setError(t.invalidUrl)
      return
    }
    const now = new Date().toISOString()
    onSave({
      id: tool?.id ?? uid('tool'),
      workspaceId: tool?.workspaceId ?? workspace.id,
      name: nextName,
      providerId,
      category,
      connected,
      url: nextUrl || undefined,
      color: tool?.color,
      createdAt: tool?.createdAt ?? now,
      updatedAt: now,
    })
  }

  return (
    <Modal title={tool ? t.editToolTitle : t.addToolTitle} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="tool-name">{t.toolName}</label>
          <input
            id="tool-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Cursor"
            autoFocus
          />
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="tool-provider">{t.provider}</label>
            <select
              id="tool-provider"
              value={providerId}
              onChange={(event) => setProviderId(event.target.value)}
            >
              {PROVIDERS.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.id === 'custom' ? t.otherProvider : provider.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="tool-category">{t.category}</label>
            <select
              id="tool-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as ToolCategory)}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {t.categories[item]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="tool-url">
            {t.url} <span className="hint">({t.optional})</span>
          </label>
          <input
            id="tool-url"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://"
            dir="ltr"
          />
        </div>

        <label className="check-row">
          <input
            type="checkbox"
            checked={connected}
            onChange={(event) => setConnected(event.target.checked)}
          />
          <span>{t.connectedLabel}</span>
        </label>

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
            {tool ? t.saveChanges : t.addTool}
          </button>
        </div>
      </form>
    </Modal>
  )
}
