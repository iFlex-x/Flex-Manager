import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

async function seed(page: Page) {
  await page.goto('/')
  await page.evaluate(() => window.localStorage.clear())
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Welcome back, Ario' })).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await seed(page)
})

test('dashboard matches the reference structure', async ({ page }) => {
  await expect(page.locator('.stat-card')).toHaveCount(8)
  await expect(page.getByText('Usage · last 14 days')).toBeVisible()
  await expect(page.getByText('Top tools')).toBeVisible()
  await expect(page.getByText('Quick access')).toBeVisible()
  await expect(page.getByText('Tools by category')).toBeVisible()
  await expect(page.getByText('Recent activity')).toBeVisible()
  await expect(page.locator('.notif-dot')).toHaveCount(1)
  await expect(page.locator('.dash-notif')).toHaveCount(4)
  await expect(page.locator('.dashboard')).not.toContainText('undefined')
  await expect(page.locator('.dashboard')).not.toContainText('NaN')
})

test('all sections navigate without runtime errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  const sections = [
    ['Tools', 'Tools', 'Add tool'],
    ['Accounts', 'Accounts', 'Add account'],
    ['Workspaces', 'Workspaces', 'Add workspace'],
    ['Usage', 'Usage', 'Log usage'],
    ['Activity', 'Activity', ''],
    ['Backup & Restore', 'Backup & Restore', ''],
    ['Settings', 'Settings', ''],
    ['Dashboard', 'Welcome back, Ario', ''],
  ] as const
  for (const [nav, title, action] of sections) {
    await page.getByRole('link', { name: nav, exact: true }).click()
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
    if (action) await expect(page.getByRole('button', { name: action, exact: true })).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('tool create, search, toggle, edit and delete', async ({ page }) => {
  await page.getByRole('link', { name: 'Tools', exact: true }).click()
  await page.getByRole('button', { name: 'Add tool', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Tool name').fill('Cursor')
  await dialog.getByLabel('Provider').selectOption('openai')
  await dialog.getByLabel('Category').selectOption('developer')
  await dialog.getByLabel(/Launch URL/).fill('https://cursor.com')
  await page.getByRole('button', { name: 'Add tool', exact: true }).last().click()
  await expect(page.getByRole('heading', { name: 'Cursor', exact: true })).toBeVisible()

  await page.getByPlaceholder('Search tools').fill('cursor')
  await expect(page.locator('.tool-card')).toHaveCount(1)
  await page.getByPlaceholder('Search tools').fill('missing')
  await expect(page.getByText('No matching results')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()

  const card = page.locator('.tool-card', { hasText: 'Cursor' })
  await card.getByRole('button', { name: 'Connected' }).click()
  await expect(card.getByRole('button', { name: 'Disconnected' })).toBeVisible()

  await card.getByRole('button', { name: 'Edit Cursor' }).click()
  await page.getByLabel('Tool name').fill('Cursor Pro')
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Cursor Pro', exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Delete Cursor Pro' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Cursor Pro', exact: true })).toHaveCount(0)
})

test('account and usage flows update dashboard totals', async ({ page }) => {
  await page.getByRole('link', { name: 'Accounts', exact: true }).click()
  await page.getByRole('button', { name: 'Add account', exact: true }).click()
  await page.getByLabel('Name').fill('OpenAI Team')
  await page.getByLabel('Plan (optional)').fill('Pro')
  await page.getByLabel('Quota total').fill('100')
  await page.getByLabel('Quota used').fill('25')
  await page.getByRole('button', { name: 'Add account', exact: true }).last().click()
  await expect(page.locator('.account-cell-text', { hasText: 'OpenAI Team' })).toBeVisible()
  await expect(
    page.locator('.data-table tr', { hasText: 'OpenAI Team' }).locator('.usage-cell'),
  ).toContainText('25%')

  await page.getByRole('link', { name: 'Usage', exact: true }).click()
  await page.getByRole('button', { name: 'Log usage', exact: true }).first().click()
  await page.getByRole('dialog').getByLabel(/Account/).selectOption({ label: 'OpenAI Team' })
  await page.getByLabel('Amount').fill('10')
  await page.getByLabel(/Duration/).fill('35')
  await page.getByRole('button', { name: 'Log usage', exact: true }).last().click()
  await expect(page.getByRole('cell', { name: 'OpenAI Team' })).toBeVisible()
  await expect(page.locator('.filter-meta')).toContainText('35m')

  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.locator('.stat-card', { hasText: 'Usage · 7 days' })).toContainText('35m')
  await expect(page.locator('.stat-card', { hasText: 'Sessions recorded' })).toContainText('3')
})

test('API key vault tests, persists, backs up and removes a key', async ({ page }) => {
  const validKey = 'good-mistral-key-1234'
  await page.route('https://api.mistral.ai/v1/models', async (route) => {
    const auth = route.request().headers()['authorization']
    await route.fulfill({
      status: auth === `Bearer ${validKey}` ? 200 : 401,
      contentType: 'application/json',
      body: '{}',
    })
  })

  await page.getByRole('link', { name: 'Accounts', exact: true }).click()
  await page.getByRole('button', { name: 'API keys', exact: true }).click()

  await expect(
    page.getByText('Connect your AI providers with keys that stay in this browser'),
  ).toBeVisible()
  await expect(page.getByText('Keys stay in this browser')).toBeVisible()
  await expect(page.locator('.api-card')).toHaveCount(86)

  const card = page.locator('[data-api-provider="mistral"]')
  await expect(card).toContainText('Free tier')
  // The "Get a free key" button must open the provider's own official site — never the aggregator.
  await expect(card.getByRole('link', { name: 'Get API key' })).toHaveAttribute(
    'href',
    'https://console.mistral.ai/api-keys',
  )
  const googleCard = page.locator('[data-api-provider="google-ai-studio"]')
  await expect(googleCard.getByRole('link', { name: 'Get API key' })).toHaveAttribute(
    'href',
    'https://aistudio.google.com',
  )
  await card.getByLabel('API key').fill('bad-key')
  await card.getByRole('button', { name: 'Test connection' }).click()
  await expect(card.locator('.status-pill')).toHaveText('Key rejected')
  await expect(card.locator('.api-error')).toContainText('rejected this key')

  await card.getByLabel('API key').fill(validKey)
  await card.getByRole('button', { name: 'Test connection' }).click()
  await expect(card.locator('.status-pill')).toHaveText('Connected')
  await expect(page.locator('.toast', { hasText: 'Mistral — Connected' })).toBeVisible()

  await page.reload()
  await page.getByRole('button', { name: 'API keys', exact: true }).click()
  const persisted = page.locator('[data-api-provider="mistral"]')
  await expect(persisted.getByLabel('API key')).toHaveValue(validKey)
  await expect(persisted.locator('.status-pill')).toHaveText('Connected')
  await expect(persisted.locator('.api-masked')).toHaveText('••••••••1234')

  await page.getByRole('link', { name: 'Backup & Restore', exact: true }).click()
  const safeDownloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export JSON', exact: true }).click()
  const safeDownload = await safeDownloadPromise
  const safePath = await safeDownload.path()
  expect(safePath).not.toBeNull()
  expect(readFileSync(safePath!, 'utf8')).not.toContain(validKey)

  await page.getByLabel('Include API keys in export').check()
  const fullDownloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export JSON', exact: true }).click()
  const fullDownload = await fullDownloadPromise
  const fullPath = await fullDownload.path()
  expect(fullPath).not.toBeNull()
  expect(readFileSync(fullPath!, 'utf8')).toContain(validKey)

  await page.getByRole('link', { name: 'Accounts', exact: true }).click()
  await page.getByRole('button', { name: 'API keys', exact: true }).click()
  const removeCard = page.locator('[data-api-provider="mistral"]')
  await removeCard.getByRole('button', { name: 'Remove key Mistral' }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(removeCard.getByLabel('API key')).toHaveValue('')
  await expect(removeCard.locator('.status-pill')).toHaveText('Not tested')
})

test('notifications mark all read', async ({ page }) => {
  await expect(page.getByText('4 unread')).toBeVisible()
  await page.getByRole('button', { name: 'Mark all read' }).last().click()
  await expect(page.getByText('0 unread')).toBeVisible()
  await expect(page.locator('.notif-dot')).toHaveCount(0)
})

test('workspace create, switch, scope and delete', async ({ page }) => {
  await page.getByRole('link', { name: 'Workspaces', exact: true }).click()
  await page.getByRole('button', { name: 'Add workspace', exact: true }).click()
  await page.getByLabel('Workspace name').fill('Client A')
  await page.getByRole('button', { name: 'Add workspace', exact: true }).last().click()
  await expect(page.getByRole('heading', { name: 'Client A', exact: true })).toBeVisible()
  await expect(page.locator('.workspace-card', { hasText: 'Client A' })).toContainText('Active')

  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect(page.locator('.stat-card', { hasText: 'Total tools' })).toContainText('0')
  await expect(page.locator('.page-head p')).toContainText('Client A')

  await page.locator('.workspace-switch select').selectOption({ label: 'Main Workspace (default)' })
  await expect(page.locator('.stat-card', { hasText: 'Total tools' })).toContainText('3')

  await page.getByRole('link', { name: 'Workspaces', exact: true }).click()
  await page.locator('.workspace-card', { hasText: 'Client A' }).getByRole('button', { name: 'Delete Client A' }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Client A', exact: true })).toHaveCount(0)
})

test('settings persist profile, language, direction and theme', async ({ page }) => {
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await page.getByLabel('Display name').fill('Sara Ahmadi')
  await page.getByLabel('Role').fill('Owner')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.locator('.profile-name')).toHaveText('Sara Ahmadi')

  await page.getByRole('button', { name: 'فارسی' }).click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
  await expect(page.getByRole('heading', { name: 'تنظیمات' })).toBeVisible()

  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')

  await page.getByRole('button', { name: 'Light' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Dark' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: 'Blue', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'blue')

  await page.getByRole('button', { name: 'Reduce motion', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('style', /animation-duration/)

  await page.reload()
  await expect(page.locator('.profile-name')).toHaveText('Sara Ahmadi')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'blue')
})

test('backup export, reset and invalid import', async ({ page }) => {
  await page.getByRole('link', { name: 'Backup & Restore', exact: true }).click()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export JSON', exact: true }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^flex-manager-backup-.*\.json$/)

  await page.getByRole('button', { name: 'Reset data' }).click()
  await page.getByRole('button', { name: 'Reset data', exact: true }).last().click()
  await expect(page.getByRole('heading', { name: 'Backup & Restore' })).toBeVisible()

  await page.locator('input[type=file]').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{nope'),
  })
  await expect(page.locator('.toast', { hasText: 'not valid JSON' })).toBeVisible()
})

test('usage CSV export downloads', async ({ page }) => {
  await page.getByRole('link', { name: 'Usage', exact: true }).click()
  await page.getByRole('button', { name: 'Log usage', exact: true }).first().click()
  await page.getByLabel('Amount').fill('3')
  await page.getByRole('button', { name: 'Log usage', exact: true }).last().click()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/\.csv$/)
})

test('deep links and reload open the requested section', async ({ page }) => {
  await page.goto('/tools')
  await expect(page.getByRole('heading', { name: 'Tools', exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Tools', exact: true })).toBeVisible()

  await page.goto('/accounts')
  await expect(page.getByRole('heading', { name: 'Accounts', exact: true })).toBeVisible()

  await page.goto('/usage')
  await expect(page.getByRole('heading', { name: 'Usage', exact: true })).toBeVisible()
})

test('responsive: mobile drawer, tablet rail, desktop sidebar without overflow', async ({
  page,
}) => {
  const menuButton = page.getByRole('button', { name: 'Open menu' })
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

  await page.setViewportSize({ width: 375, height: 812 })
  await page.reload()
  await expect(menuButton).toBeVisible()
  await menuButton.click()
  await expect(page.locator('.sidebar')).toHaveClass(/is-open/)
  await page.getByRole('link', { name: 'Accounts', exact: true }).click()
  await expect(page.locator('.data-table')).toBeVisible()
  await expect(page.locator('.data-table thead')).toBeHidden()
  expect(await overflow()).toBeLessThanOrEqual(2)

  await page.getByRole('button', { name: 'API keys', exact: true }).click()
  await expect(page.locator('.api-card').first()).toBeVisible()
  expect(await overflow()).toBeLessThanOrEqual(2)

  await page.setViewportSize({ width: 820, height: 812 })
  await page.reload()
  await expect(menuButton).toBeHidden()
  await expect(page.locator('.sidebar')).toBeVisible()
  const tabletRail = await page
    .locator('.app')
    .evaluate((element) => getComputedStyle(element).getPropertyValue('--sidebar-w').trim())
  expect(tabletRail).toBe('76px')
  expect(await overflow()).toBeLessThanOrEqual(2)

  await page.evaluate(() => window.localStorage.setItem('flex-manager:lang', 'fa'))
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('.menu-btn')).toBeHidden()
  expect(await overflow()).toBeLessThanOrEqual(2)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await expect(page.locator('.menu-btn')).toBeVisible()
  await page.locator('.menu-btn').click()
  await expect(page.locator('.sidebar')).toHaveClass(/is-open/)
  expect(await overflow()).toBeLessThanOrEqual(2)

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.reload()
  await expect(page.locator('.menu-btn')).toBeHidden()
  const desktopSidebar = await page
    .locator('.app')
    .evaluate((element) => getComputedStyle(element).getPropertyValue('--sidebar-w').trim())
  expect(desktopSidebar).toBe('210px')
  expect(await overflow()).toBeLessThanOrEqual(2)
})
