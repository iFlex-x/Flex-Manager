import {
  Activity,
  BarChart3,
  DatabaseBackup,
  Flower2,
  KeyRound,
  Layers,
  LayoutDashboard,
  Settings,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useApp } from '../app/context'
import { sectionPath, sectionTitle, type Section } from '../app/router'
import { APP_VERSION } from '../core/version'

const NAV: { id: Section; icon: LucideIcon }[] = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'tools', icon: Wrench },
  { id: 'accounts', icon: KeyRound },
  { id: 'workspaces', icon: Layers },
  { id: 'usage', icon: BarChart3 },
  { id: 'activity', icon: Activity },
  { id: 'backup', icon: DatabaseBackup },
  { id: 'settings', icon: Settings },
]

interface Props {
  mobileOpen: boolean
  onClose: () => void
}

export default function Sidebar({ mobileOpen, onClose }: Props) {
  const { t, section, navigate } = useApp()

  return (
    <aside className={`sidebar${mobileOpen ? ' is-open' : ''}`} aria-label={t.appTitle}>
      <div className="brand-row">
        <a
          className="brand"
          href={sectionPath('dashboard')}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            navigate('dashboard')
            onClose()
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            <Flower2 size={18} />
          </span>
          <span className="brand-text">{t.appTitle}</span>
        </a>
        <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label={t.closeMenu}>
          <X size={17} aria-hidden="true" />
        </button>
      </div>

      <nav className="nav" aria-label={t.appTitle}>
        {NAV.map((item) => {
          const Icon = item.icon
          const active = section === item.id
          return (
            <a
              key={item.id}
              href={sectionPath(item.id)}
              className={`nav-item${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              title={sectionTitle(item.id, t)}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                navigate(item.id)
                onClose()
              }}
            >
              <Icon size={17} aria-hidden="true" />
              <span className="nav-label">{sectionTitle(item.id, t)}</span>
            </a>
          )
        })}
      </nav>

      <div className="sidebar-foot">
        <span className="sidebar-foot-note">
          <span className="status-dot dot-ok" aria-hidden="true" />
          {t.localFirst}
        </span>
        <span className="sidebar-version">{APP_VERSION}</span>
      </div>
    </aside>
  )
}
