import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Bell, ChevronDown, Menu, Monitor, Moon, Sun } from 'lucide-react'
import { useApp } from '../app/context'
import { sectionPath, type Section } from '../app/router'
import { formatRelative } from '../core/derive'
import { formatNumber } from '../core/format'

interface Props {
  onOpenMenu: () => void
}

export default function Topbar({ onOpenMenu }: Props) {
  const {
    data,
    t,
    lang,
    theme,
    setTheme,
    workspace,
    setActiveWorkspace,
    notifications,
    unreadNotifications,
    markNotificationsRead,
    navigate,
    section,
  } = useApp()
  const [notifOpen, setNotifOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!notifOpen) return
    const onMouseDown = (event: globalThis.MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setNotifOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNotifOpen(false)
    }
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [notifOpen])

  useEffect(() => {
    setNotifOpen(false)
  }, [section])

  function follow(event: MouseEvent<HTMLAnchorElement>, target: Section) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(target)
  }

  const unreadIds = new Set(unreadNotifications.map((item) => item.id))
  const initial = data.profile.name.trim().charAt(0) || 'F'
  const themeLabel =
    theme === 'dark' ? t.themeDark : theme === 'light' ? t.themeLight : t.themeSystem
  const ThemeIcon = theme === 'dark' ? Sun : theme === 'light' ? Moon : Monitor
  const nextTheme = theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark'

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn menu-btn" onClick={onOpenMenu} aria-label={t.openMenu}>
          <Menu size={18} aria-hidden="true" />
        </button>

        <label className="workspace-switch" title={t.switchWorkspace}>
          <span className="sr-only">{t.switchWorkspace}</span>
          <select
            value={workspace.id}
            onChange={(event) => setActiveWorkspace(event.target.value)}
            aria-label={t.switchWorkspace}
          >
            {data.workspaces.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.isDefault ? ` ${t.defaultSuffix}` : ''}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="workspace-chevron" aria-hidden="true" />
        </label>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="icon-btn"
          onClick={() => setTheme(nextTheme)}
          aria-label={`${t.theme}: ${themeLabel}`}
          title={`${t.theme}: ${themeLabel}`}
        >
          <ThemeIcon size={18} aria-hidden="true" />
        </button>

        <div className="popover-wrap" ref={popoverRef}>
          <button
            type="button"
            className="icon-btn notif-button"
            onClick={() => setNotifOpen((open) => !open)}
            aria-label={`${t.notifications}${
              unreadNotifications.length ? ` (${formatNumber(unreadNotifications.length, lang)})` : ''
            }`}
            aria-expanded={notifOpen}
            aria-haspopup="dialog"
          >
            <Bell size={18} aria-hidden="true" />
            {unreadNotifications.length > 0 ? (
              <span className="notif-dot" aria-hidden="true" />
            ) : null}
          </button>

          {notifOpen ? (
            <div className="popover notification-popover" role="dialog" aria-label={t.notifications}>
              <div className="popover-head">
                <div className="popover-title">
                  <strong>{t.notifications}</strong>
                  <span>
                    {formatNumber(unreadNotifications.length, lang)} {t.unread}
                  </span>
                </div>
                <button
                  type="button"
                  className="link-btn"
                  disabled={unreadNotifications.length === 0}
                  onClick={() => {
                    markNotificationsRead(notifications.map((item) => item.id))
                    setNotifOpen(false)
                  }}
                >
                  {t.markAllRead}
                </button>
              </div>
              <div className="popover-list">
                {notifications.length === 0 ? (
                  <p className="popover-empty">{t.noNotifications}</p>
                ) : (
                  notifications.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`notif-row${unreadIds.has(item.id) ? ' is-unread' : ''}`}
                      onClick={() => {
                        markNotificationsRead([item.id])
                        setNotifOpen(false)
                      }}
                    >
                      <span className={`status-dot dot-${item.severity}`} aria-hidden="true" />
                      <span className="notif-content">
                        <span className="notif-title">{item.title}</span>
                        <span className="notif-desc">{item.description}</span>
                      </span>
                      <span className="notif-time">{formatRelative(item.at, lang)}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>

        <a
          className="profile"
          href={sectionPath('settings')}
          onClick={(event) => follow(event, 'settings')}
          title={t.settings}
        >
          <span className="avatar" aria-hidden="true">
            {initial}
          </span>
          <span className="profile-name">{data.profile.name}</span>
          <span className="role-badge">{data.profile.role}</span>
          <ChevronDown size={14} className="profile-chevron" aria-hidden="true" />
        </a>
      </div>
    </header>
  )
}
