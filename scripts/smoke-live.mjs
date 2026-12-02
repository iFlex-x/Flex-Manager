import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const base = (process.env.SMOKE_BASE_URL ?? 'https://iflex-x.github.io/Flex-Manager/').replace(
  /\/?$/,
  '/',
)
const expectedVersion = process.env.SMOKE_VERSION ?? 'v2.1.0'
const failures = []
const checks = []

function check(name, condition, detail = '') {
  checks.push({ name, ok: Boolean(condition), detail })
  if (!condition) failures.push(detail ? `${name}: ${detail}` : name)
}

const browser = await chromium.launch({ channel: 'chrome' })

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const pageErrors = []
  const failedResources = []
  page.on('pageerror', (error) => pageErrors.push(String(error)))
  page.on('response', (response) => {
    if (response.status() >= 400 && response.request().resourceType() !== 'document') {
      failedResources.push(`${response.status()} ${response.url()}`)
    }
  })

  const response = await page.goto(base, { waitUntil: 'networkidle' })
  check('dashboard responds successfully', response?.status() === 200, `status ${response?.status()}`)
  check('React root is present', (await page.locator('#root').count()) === 1)
  check(
    'deployed version matches',
    (await page.locator('#root').getAttribute('data-app-version')) === expectedVersion,
    `expected ${expectedVersion}`,
  )
  check('eight stat cards render', (await page.locator('.stat-card').count()) === 8)
  check(
    'dashboard heading renders',
    await page.getByRole('heading', { name: 'Welcome back, Ario' }).isVisible(),
  )

  await page.goto(`${base}tools`, { waitUntil: 'networkidle' })
  check(
    'direct /tools link opens the app',
    await page.getByRole('heading', { name: 'Tools', exact: true }).isVisible(),
  )
  await page.reload({ waitUntil: 'networkidle' })
  check(
    'reloading /tools keeps the section',
    await page.getByRole('heading', { name: 'Tools', exact: true }).isVisible(),
  )

  await page.goto(`${base}accounts`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'API keys', exact: true }).click()
  check('API key vault renders twelve providers', (await page.locator('.api-card').count()) === 12)
  check(
    'API key security notice renders',
    await page.getByText('Keys stay in this browser').isVisible(),
  )

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base, { waitUntil: 'networkidle' })
  check('mobile menu button is available', await page.locator('.menu-btn').isVisible())
  const mobileOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  check('mobile has no horizontal overflow', mobileOverflow <= 2, `${mobileOverflow}px`)

  await page.setViewportSize({ width: 820, height: 900 })
  await page.reload({ waitUntil: 'networkidle' })
  check('tablet rail hides the menu button', !(await page.locator('.menu-btn').isVisible()))
  const tabletOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  check('tablet has no horizontal overflow', tabletOverflow <= 2, `${tabletOverflow}px`)

  check('no uncaught page errors', pageErrors.length === 0, pageErrors.join('; '))
  check('all subresources load', failedResources.length === 0, failedResources.join('; '))

  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(base, { waitUntil: 'networkidle' })
  mkdirSync('shots', { recursive: true })
  await page.screenshot({ path: 'shots/live-final.png', fullPage: true })
} finally {
  await browser.close()
}

for (const item of checks) {
  console.log(`${item.ok ? 'PASS' : 'FAIL'}  ${item.name}${item.detail ? ` (${item.detail})` : ''}`)
}

if (failures.length > 0) {
  console.error(`\nSmoke test failed with ${failures.length} problem(s).`)
  process.exitCode = 1
} else {
  console.log(`\nLive smoke test passed for ${base} (${expectedVersion}).`)
}
