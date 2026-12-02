import { chromium } from '@playwright/test'

const url = process.env.APP_URL ?? 'http://localhost:5173/'
const width = Number(process.env.W ?? 1440)
const height = Number(process.env.H ?? 1000)
const out = process.env.OUT ?? 'shots/desktop.png'
const clear = process.env.CLEAR === '1'
const theme = process.env.THEME
const lang = process.env.LANG

const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
})
const page = await context.newPage()
const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})
page.on('pageerror', (error) => errors.push(String(error)))

if (clear) {
  await page.addInitScript(() => window.localStorage.clear())
}
if (lang) {
  await page.addInitScript((value) => window.localStorage.setItem('flex-manager:lang', value), lang)
}
if (theme) {
  await page.addInitScript((value) => window.localStorage.setItem('flex-manager:theme', value), theme)
}

await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.screenshot({ path: out, fullPage: true })
console.log(JSON.stringify({ out, errors }, null, 2))
await browser.close()
