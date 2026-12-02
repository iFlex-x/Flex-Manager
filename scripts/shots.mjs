import { chromium } from '@playwright/test'

const browser = await chromium.launch({ channel: 'chrome' })
const errors = []

async function capture(name, path, options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport ?? { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${name}: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`${name}: ${error}`))
  await page.goto(`http://localhost:5173${path}`)
  await page.evaluate(() => localStorage.clear())
  if (options.lang) await page.evaluate((lang) => localStorage.setItem('flex-manager:lang', lang), options.lang)
  if (options.theme) await page.evaluate((theme) => localStorage.setItem('flex-manager:theme', theme), options.theme)
  await page.reload()
  await page.waitForTimeout(600)
  await page.screenshot({ path: `shots/${name}.png`, fullPage: true })
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  console.log(name, 'overflow', overflow)
  await context.close()
}

await capture('page-tools', '/tools')
await capture('page-accounts', '/accounts')
await capture('page-workspaces', '/workspaces')
await capture('page-usage', '/usage')
await capture('page-activity', '/activity')
await capture('page-backup', '/backup')
await capture('page-settings', '/settings')
await capture('dashboard-light', '/', { theme: 'light' })
await capture('dashboard-fa', '/', { lang: 'fa' })
await capture('settings-fa', '/settings', { lang: 'fa' })
await capture('dashboard-mobile', '/', { viewport: { width: 390, height: 844 } })
await capture('accounts-mobile', '/accounts', { viewport: { width: 390, height: 844 } })
await capture('dashboard-tablet', '/', { viewport: { width: 1024, height: 800 } })

console.log(JSON.stringify({ errors }, null, 2))
await browser.close()
