import {
  ArrowRightLeft,
  CheckCircle2,
  KeyRound,
  Layers,
  Pencil,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react'
import { useApp } from '../app/context'
import { formatDateTime } from '../core/derive'
import { formatNumber } from '../core/format'
import { fmt } from '../i18n/translations'
import PageHeader from '../components/PageHeader'

export default function WorkspacesPage() {
  const {
    data,
    t,
    lang,
    workspace,
    openWorkspace,
    setActiveWorkspace,
    confirm,
    deleteWorkspace,
    notify,
  } = useApp()

  function remove(workspaceId: string, name: string, isDefault: boolean) {
    if (isDefault) {
      notify(t.cannotDeleteDefault)
      return
    }
    const toolCount = data.tools.filter((tool) => tool.workspaceId === workspaceId).length
    const accountCount = data.accounts.filter((account) => account.workspaceId === workspaceId).length
    if (toolCount > 0 || accountCount > 0) {
      notify(t.cannotDeleteNonEmpty)
      return
    }
    confirm({
      title: t.confirmDelete,
      body: fmt(t.deleteWorkspaceBody, { name }),
      confirmLabel: t.deleteNow,
      cancelLabel: t.cancel,
      danger: true,
      onConfirm: () => {
        deleteWorkspace(workspaceId)
        notify(t.deleted)
      },
    })
  }

  return (
    <div>
      <PageHeader title={t.workspacesTitle} subtitle={t.workspacesSubtitle}>
        <button type="button" className="btn btn-primary" onClick={() => openWorkspace()}>
          <Plus size={16} aria-hidden="true" />
          {t.addWorkspace}
        </button>
      </PageHeader>

      <div className="workspace-grid">
        {data.workspaces.map((item) => {
          const toolCount = data.tools.filter((tool) => tool.workspaceId === item.id).length
          const accountCount = data.accounts.filter((account) => account.workspaceId === item.id).length
          const active = workspace.id === item.id
          return (
            <article className={`workspace-card${active ? ' is-active' : ''}`} key={item.id}>
              <div className="workspace-head">
                <span className="workspace-icon" aria-hidden="true">
                  <Layers size={17} />
                </span>
                <div className="workspace-title">
                  <h3>{item.name}</h3>
                  <div className="workspace-badges">
                    {item.isDefault ? <span className="chip">{t.defaultWorkspace}</span> : null}
                    {active ? (
                      <span className="chip chip-accent">
                        <CheckCircle2 size={11} aria-hidden="true" />
                        {t.activeWorkspace}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="workspace-stats">
                <span>
                  <Wrench size={14} aria-hidden="true" />
                  {fmt(toolCount === 1 ? t.toolCountOne : t.toolCount, {
                    count: formatNumber(toolCount, lang),
                  })}
                </span>
                <span>
                  <KeyRound size={14} aria-hidden="true" />
                  {fmt(accountCount === 1 ? t.accountCountOne : t.accountCount, {
                    count: formatNumber(accountCount, lang),
                  })}
                </span>
              </div>

              <div className="workspace-foot">
                <span className="muted">
                  {t.created}: {formatDateTime(item.createdAt, lang)}
                </span>
                <div className="row-actions">
                  {!active ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setActiveWorkspace(item.id)}
                    >
                      <ArrowRightLeft size={14} aria-hidden="true" />
                      {t.setActive}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => openWorkspace(item)}
                    aria-label={`${t.edit} ${item.name}`}
                    title={t.edit}
                  >
                    <Pencil size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn is-danger"
                    onClick={() => remove(item.id, item.name, !!item.isDefault)}
                    aria-label={`${t.delete} ${item.name}`}
                    title={t.delete}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
