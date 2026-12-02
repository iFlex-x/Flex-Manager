# Changelog

All notable changes to Flex Manager are documented here.

## [2.0.0] — 2026-12-02

### Added

- Complete React 19 + TypeScript + Vite rewrite with a dark, reference-matched dashboard.
- Eight workspace-scoped pages: Dashboard, Tools, Accounts, Workspaces, Usage, Activity, Backup & Restore, Settings.
- Full CRUD for tools, accounts, workspaces and usage events with confirmation dialogs and toasts.
- Quota metrics, status bands, burn rate, projected exhaustion date and reset countdown.
- Dashboard widgets: 8 stat cards, 14-day usage chart, top tools, quick launch, category donut, recent activity and notifications.
- Complete English/Persian dictionaries with RTL layout, localized numbers, percentages and dates via `Intl`.
- Dark, light and system themes persisted in `localStorage`.
- JSON backup export/import, data reset, and CSV export for usage history.
- v1 → v2 data migration and defensive schema normalization on every load/import.
- Responsive layouts: desktop sidebar, tablet rail, mobile drawer, and table-to-card conversion.
- Accessible dialogs (focus trap, Esc, scroll lock, focus restore), skip link and reduced-motion support.
- Unit tests (Vitest) for quota, usage colors, dictionaries and data migration.
- Playwright end-to-end suite for CRUD, filters, downloads, backup, settings, notifications, persistence and responsive layouts.
- Live deployment smoke test (`npm run smoke:live`) and responsive breakpoint audit (`npm run audit:responsive`).
- SPA fallback (`404.html`) for direct URL loading on GitHub Pages.

### Changed

- Data model is now workspace-scoped with a versioned `flex-manager:data:v2` localStorage key.
- Default theme is dark to match the reference design.
- Seed data now mirrors the reference screenshot and reset restores that initial state.
- Deployment target remains the `gh-pages` branch with Vite base `/Flex-Manager/`.

### Removed

- Obsolete add-account and usage-entry dialog implementations.
- Manual sidebar-collapse control; tablet rail is now media-query driven.

### Notes

- This is a local-first web app. There is **no backend, database, account sync or server-side storage**. All data stays in the current browser's `localStorage`.
- Quota values are entered manually; no provider API keys are stored or requested.
- The legacy demo remains available at tag `v1.0-demo` and in `legacy/`.
