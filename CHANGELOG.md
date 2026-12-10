# Changelog

All notable changes to Flex Manager are documented here.

## [2.2.1] — 2026-12-10

### Fixed

- The «Get API key» button for the 74 vault providers imported from the Free-LLM Router catalog now opens each provider's **own official site** instead of the aggregator's page. Every one of the 86 key links was verified in a real browser (Playwright + fetch fallback); DeepInfra now points to `deepinfra.com/dash/keys` and Regolo.ai to its official Sign Up & API Keys docs page.
- Added a unit guard (`tests/unit/providers.test.ts`): every API provider must have an HTTPS key link and none may point to the `free-llm.com` aggregator.
- Added E2E assertions that the vault's «Get API key» links resolve to the official sites (Mistral, Google AI Studio).

### Changed

- Version bumped to `v2.2.1`.

## [2.2.0] — 2026-12-10

### Added

- Expanded the API-key vault from 12 to **86 providers**, importing 74 additional services from the Free-LLM Router catalog (Google AI Studio, Cohere, Requesty, Runcrate, Hanzo AI, LLM.kiwi, AI Horde, Aion Labs, Plugsky, UncensoredLabs, Cloudflare Workers AI, NVIDIA NIM, Kilo AI Gateway, OVH AI, Vercel AI Gateway, Z.AI, ModelScope, FreeInference, Zhipu BigModel, Pollinations.ai, AIHubMix, LLMTR, OrcaRouter, MegaNova AI, Scaleway, Inferbase, NLP Cloud, BazaarLink, Token Harbor, AMD Radeon Cloud, Kado, Fireworks AI, CheapLLM, Routeway, Zro, Kiosapi.id, Qwen Alibaba, Gonka Broker, Moark, SEA-LION, Hyperbolic, SimpleLLM, OpenTyphoon, Cerebras, Baseten, Mixlayer, Inpherio, Regolo.ai, Sail Research, iFlytek Spark Lite, SenseNova, Friendli AI, Dahl Inference, HPC-AI, AxForge, VLM Run, Jina AI, Sarvam AI, Inception Labs, Nous Portal, Hetzner, Volcengine Ark, and more).
- Search box in the API-key vault that filters by provider name, short code, or id.
- Every provider keeps its official key URL and browser-direct test endpoint.

### Changed

- The 12 curated providers stay first in the vault; the rest are sorted alphabetically.
- E2E and responsive-audit expectations updated to 86 cards.
- Version bumped to `v2.2.0`.

## [2.1.2] — 2026-12-03

### Added

- Accent color picker in Settings with 6 presets (green, blue, violet, orange, rose, teal), persisted in `localStorage` and applied across dark/light themes.
- Settings E2E coverage for accent color and reduced-motion persistence.

### Changed

- Refactored hardcoded accent values to theme-aware CSS variables/color-mix.
- Version bumped to `v2.1.2`.

## [2.1.1] — 2026-12-03

### Added

- Reduced-motion preference in Settings, persisted in `localStorage` and applied across the app.

### Changed

- Version bumped to `v2.1.1`.

## [2.1.0] — 2026-12-03

### Added

- Local API-key vault as a second tab on the Accounts page, without changing the 8-item sidebar.
- Twelve browser-compatible providers: Mistral, Hugging Face, Qwen, Zhipu AI, DeepSeek, SiliconFlow, DeepInfra, Novita AI, MiniMax, Nebius, StepFun and Baichuan.
- Official “Get API key” links, free-tier badges and direct-from-browser connection tests for every provider.
- Real key validation with `Authorization: Bearer` requests, distinct connected/rejected/error states, last-checked time and localized error messages.
- Masked key display, show/hide control, and remove-key flow with confirmation.
- Local-only security notice explaining that keys are stored unencrypted in `localStorage` and never sent through a proxy.
- Optional “Include API keys in export” setting; backups exclude keys by default.
- Unit coverage for key masking, request headers, 401/403/429/5xx, network/timeout failures, connection normalization and key-safe exports.
- E2E coverage for testing a key, rejecting an invalid key, persistence after reload, backup inclusion/exclusion, removal and mobile layout.
- Live smoke checks for the 12-provider vault.

### Changed

- Accounts page now has Accounts / API keys tabs.
- Backup export warns when keys are excluded or included in plain text.
- Version bumped to `v2.1.0`.

### Notes

- There is still no backend or database. Keys stay in the current browser and are sent only to the selected provider during a connection test.
- The API test validates authentication only; quota values remain manually entered.
- The legacy demo remains available at tag `v1.0-demo` and in `legacy/`.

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
