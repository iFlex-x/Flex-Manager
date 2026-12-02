import { useState } from 'react'
import { useApp } from '../app/context'
import { getProvider, PROVIDERS } from '../core/providers'
import { uid } from '../core/derive'
import { fromLocalInput, toLocalInput } from '../core/datetime'
import type { Account, LimitKind, QuotaUnit } from '../core/types'
import Modal from '../components/Modal'

interface Props {
  account?: Account
  onClose: () => void
  onSave: (account: Account) => void
}

const UNITS: QuotaUnit[] = ['tokens', 'messages', 'requests', 'credits', 'usd', 'days']
const LIMITS: LimitKind[] = ['daily', 'weekly', 'monthly', 'rolling', 'total', 'balance']
type LimitLabelKey =
  | 'limitDaily'
  | 'limitWeekly'
  | 'limitMonthly'
  | 'limitRolling'
  | 'limitTotal'
  | 'limitBalance'
const LIMIT_LABEL: Record<LimitKind, LimitLabelKey> = {
  daily: 'limitDaily',
  weekly: 'limitWeekly',
  monthly: 'limitMonthly',
  rolling: 'limitRolling',
  total: 'limitTotal',
  balance: 'limitBalance',
}

export default function AccountDialog({ account, onClose, onSave }: Props) {
  const { t, data, workspace, defaultUnit } = useApp()
  const initialProvider = account?.providerId ?? 'deepseek'
  const initialProviderDef = getProvider(initialProvider)
  const [providerId, setProviderId] = useState(initialProvider)
  const [label, setLabel] = useState(account?.label ?? '')
  const [plan, setPlan] = useState(account?.plan ?? '')
  const [toolId, setToolId] = useState(account?.toolId ?? '')
  const [unit, setUnit] = useState<QuotaUnit>(account?.unit ?? initialProviderDef.defaultUnit ?? defaultUnit)
  const [limitKind, setLimitKind] = useState<LimitKind>(
    account?.limitKind ?? initialProviderDef.defaultLimitKind,
  )
  const [quotaTotal, setQuotaTotal] = useState(account ? String(account.quotaTotal) : '')
  const [quotaUsed, setQuotaUsed] = useState(account ? String(account.quotaUsed) : '')
  const [resetAt, setResetAt] = useState(toLocalInput(account?.resetAt))
  const [note, setNote] = useState(account?.note ?? '')
  const [error, setError] = useState('')

  const tools = data.tools.filter((tool) => tool.workspaceId === workspace.id)

  function handleProviderChange(next: string) {
    setProviderId(next)
    if (!account) {
      const provider = getProvider(next)
      setUnit(provider.defaultUnit)
      setLimitKind(provider.defaultLimitKind)
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (!label.trim()) {
      setError(t.labelRequired)
      return
    }
    const total = quotaTotal.trim() === '' ? 0 : Number(quotaTotal)
    const used = quotaUsed.trim() === '' ? 0 : Number(quotaUsed)
    if (!Number.isFinite(total) || !Number.isFinite(used) || total < 0 || used < 0) {
      setError(t.invalidNumbers)
      return
    }
    if (used > total) {
      setError(t.usedExceedsTotal)
      return
    }
    const now = new Date().toISOString()
    onSave({
      id: account?.id ?? uid('acc'),
      workspaceId: account?.workspaceId ?? workspace.id,
      toolId: toolId || undefined,
      providerId,
      label: label.trim(),
      plan: plan.trim(),
      unit,
      limitKind,
      quotaTotal: total,
      quotaUsed: used,
      resetAt: resetAt ? fromLocalInput(resetAt) : undefined,
      lastCheckedAt: now,
      note: note.trim() || undefined,
      createdAt: account?.createdAt ?? now,
      updatedAt: now,
    })
  }

  return (
    <Modal title={account ? t.editAccountTitle : t.addAccountTitle} onClose={onClose} size="lg">
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="acc-label">{t.name}</label>
            <input
              id="acc-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="DeepSeek — main"
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="acc-plan">
              {t.plan} <span className="hint">({t.optional})</span>
            </label>
            <input
              id="acc-plan"
              value={plan}
              onChange={(event) => setPlan(event.target.value)}
              placeholder="Pay as you go"
            />
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="acc-provider">{t.provider}</label>
            <select
              id="acc-provider"
              value={providerId}
              onChange={(event) => handleProviderChange(event.target.value)}
            >
              {PROVIDERS.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.id === 'custom' ? t.otherProvider : provider.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="acc-tool">
              {t.toolLabel} <span className="hint">({t.optional})</span>
            </label>
            <select id="acc-tool" value={toolId} onChange={(event) => setToolId(event.target.value)}>
              <option value="">{t.none}</option>
              {tools.map((tool) => (
                <option key={tool.id} value={tool.id}>
                  {tool.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-grid form-grid-3">
          <div className="field">
            <label htmlFor="acc-unit">{t.unit}</label>
            <select
              id="acc-unit"
              value={unit}
              onChange={(event) => setUnit(event.target.value as QuotaUnit)}
            >
              {UNITS.map((item) => (
                <option key={item} value={item}>
                  {t.units[item]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="acc-limit">{t.limitKind}</label>
            <select
              id="acc-limit"
              value={limitKind}
              onChange={(event) => setLimitKind(event.target.value as LimitKind)}
            >
              {LIMITS.map((item) => (
                <option key={item} value={item}>
                  {t[LIMIT_LABEL[item]]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="acc-reset">{t.resetsAt}</label>
            <input
              id="acc-reset"
              type="datetime-local"
              value={resetAt}
              onChange={(event) => setResetAt(event.target.value)}
              dir="ltr"
            />
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="acc-total">{t.quotaTotal}</label>
            <input
              id="acc-total"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={quotaTotal}
              onChange={(event) => setQuotaTotal(event.target.value)}
              placeholder="0"
              dir="ltr"
            />
          </div>
          <div className="field">
            <label htmlFor="acc-used">{t.quotaUsed}</label>
            <input
              id="acc-used"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={quotaUsed}
              onChange={(event) => setQuotaUsed(event.target.value)}
              placeholder="0"
              dir="ltr"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="acc-note">
            {t.notes} <span className="hint">({t.optional})</span>
          </label>
          <textarea
            id="acc-note"
            rows={2}
            value={note}
            onChange={(event) => setNote(event.target.value)}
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
            {account ? t.saveChanges : t.addAccount}
          </button>
        </div>
      </form>
    </Modal>
  )
}
