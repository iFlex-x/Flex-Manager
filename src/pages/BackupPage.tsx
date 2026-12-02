import { useRef, useState, type ChangeEvent } from 'react'
import {
  Database,
  Download,
  HardDrive,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { useApp } from '../app/context'
import { downloadFile } from '../core/derive'
import { formatNumber } from '../core/format'
import { APP_VERSION } from '../core/version'
import { exportData, parseImport } from '../platform/storage'
import { seedData } from '../data/seed'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'

function formatBytes(bytes: number, lang: 'en' | 'fa'): string {
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US'
  if (bytes < 1024) {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(bytes)} B`
  }
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / 1024)} KB`
}

export default function BackupPage() {
  const { data, t, lang, replaceData, confirm, notify } = useApp()
  const fileRef = useRef<HTMLInputElement>(null)
  const [includeApiKeys, setIncludeApiKeys] = useState(false)
  const bytes = new Blob([JSON.stringify(data)]).size

  function doExport() {
    downloadFile(
      `flex-manager-backup-${new Date().toISOString().slice(0, 10)}.json`,
      exportData(data, { includeApiKeys }),
      'application/json',
    )
    notify(t.exported)
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    let text = ''
    try {
      text = await file.text()
    } catch {
      notify(t.importErrorInvalid)
      return
    }
    const result = parseImport(text)
    if (!result.data) {
      notify(result.error === 'invalid' ? t.importErrorInvalid : t.importErrorSchema)
      return
    }
    const next = result.data
    confirm({
      title: t.importJson,
      body: t.importHint,
      confirmLabel: t.importJson,
      cancelLabel: t.cancel,
      danger: true,
      onConfirm: () => {
        replaceData(next)
        notify(t.imported)
      },
    })
  }

  function reset() {
    confirm({
      title: t.resetConfirmTitle,
      body: t.resetConfirmBody,
      confirmLabel: t.resetNow,
      cancelLabel: t.cancel,
      danger: true,
      onConfirm: () => {
        replaceData(seedData())
        notify(t.resetSuccess)
      },
    })
  }

  return (
    <div>
      <PageHeader title={t.backupTitle} subtitle={t.backupSubtitle} />

      <div className="backup-grid">
        <Panel title={t.dataSummary}>
          <div className="summary-grid">
            <div className="summary-item">
              <span>{t.workspaces}</span>
              <strong>{formatNumber(data.workspaces.length, lang)}</strong>
            </div>
            <div className="summary-item">
              <span>{t.tools}</span>
              <strong>{formatNumber(data.tools.length, lang)}</strong>
            </div>
            <div className="summary-item">
              <span>{t.accounts}</span>
              <strong>{formatNumber(data.accounts.length, lang)}</strong>
            </div>
            <div className="summary-item">
              <span>{t.sessions}</span>
              <strong>{formatNumber(data.events.length, lang)}</strong>
            </div>
          </div>
          <div className="storage-line">
            <HardDrive size={15} aria-hidden="true" />
            <span>
              {t.storageUsage}: <strong>{formatBytes(bytes, lang)}</strong>
            </span>
            <span className="muted">· {APP_VERSION}</span>
          </div>
        </Panel>

        <Panel title={t.exportJson}>
          <div className="backup-actions">
            <div className="backup-action">
              <span className="backup-action-icon" aria-hidden="true">
                <Download size={17} />
              </span>
              <div className="backup-action-text">
                <strong>{t.exportJson}</strong>
                <span>{t.localOnlyNote}</span>
              </div>
              <button type="button" className="btn btn-primary" onClick={doExport}>
                <Download size={15} aria-hidden="true" />
                {t.exportJson}
              </button>
            </div>

            <div className="backup-option">
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={includeApiKeys}
                  onChange={(event) => setIncludeApiKeys(event.target.checked)}
                />
                <span>{t.includeApiKeys}</span>
              </label>
              <p className={`backup-key-warning${includeApiKeys ? ' is-danger' : ''}`}>
                {includeApiKeys ? t.apiKeysIncluded : t.apiKeysExcluded} {t.includeApiKeysHint}
              </p>
            </div>

            <div className="backup-action">
              <span className="backup-action-icon" aria-hidden="true">
                <Upload size={17} />
              </span>
              <div className="backup-action-text">
                <strong>{t.importJson}</strong>
                <span>{t.importHint}</span>
              </div>
              <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
                <Upload size={15} aria-hidden="true" />
                {t.chooseFile}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={handleFile}
              />
            </div>

            <div className="backup-action">
              <span className="backup-action-icon is-danger" aria-hidden="true">
                <RotateCcw size={17} />
              </span>
              <div className="backup-action-text">
                <strong>{t.resetData}</strong>
                <span>{t.resetConfirmBody}</span>
              </div>
              <button type="button" className="btn btn-danger-ghost" onClick={reset}>
                <RotateCcw size={15} aria-hidden="true" />
                {t.resetNow}
              </button>
            </div>
          </div>
        </Panel>
      </div>

      <div className="panel local-note">
        <span className="local-note-icon" aria-hidden="true">
          <ShieldCheck size={19} />
        </span>
        <div>
          <h3>{t.localFirst}</h3>
          <p>{t.localOnlyNote}</p>
        </div>
        <span className="local-note-badge">
          <Database size={14} aria-hidden="true" />
          {t.noBackend}
        </span>
      </div>
    </div>
  )
}
