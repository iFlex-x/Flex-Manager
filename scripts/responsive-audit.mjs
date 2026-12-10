import { chromium } from '@playwright/test'

const base = (process.env.AUDIT_BASE_URL ?? 'http://localhost:5173/').replace(/\/?$/, '/')
const widths = [320, 360, 390, 414, 640, 720, 768, 820, 1024, 1280, 1440, 1920]
const languages = ['en', 'fa']
const browser = await chromium.launch({ channel: 'chrome' })
const rows = []

async function inspect(page, lang, label, width, height) {
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.setViewportSize({ width, height })
  await page.goto(base)
  await page.evaluate(() => window.localStorage.clear())
  await page.evaluate((value) => window.localStorage.setItem('flex-manager:lang', value), lang)
  await page.reload()
  await page.waitForTimeout(150)

  const result = await page.evaluate(() => {
    const sidebar = document.querySelector('.sidebar')
    const menu = document.querySelector('.menu-btn')
    const app = document.querySelector('.app')
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      direction: document.documentElement.dir,
      sidebarPosition: sidebar ? getComputedStyle(sidebar).position : 'missing',
      menuVisible: menu ? getComputedStyle(menu).display !== 'none' : false,
      rail: app ? getComputedStyle(app).getPropertyValue('--sidebar-w').trim() : 'missing',
    }
  })

  const mobile = width <= 720
  const expectedRail = mobile || width > 1180 ? '210px' : '76px'
  const problems = []
  if (Math.abs(result.overflow) > 2) problems.push(`overflow ${result.overflow}px`)
  if (result.menuVisible !== mobile) problems.push(`menu visible=${result.menuVisible}`)
  if (result.sidebarPosition !== (mobile ? 'fixed' : 'sticky')) {
    problems.push(`sidebar position=${result.sidebarPosition}`)
  }
  if (result.rail !== expectedRail) problems.push(`rail=${result.rail}, expected ${expectedRail}`)
  if (result.direction !== (lang === 'fa' ? 'rtl' : 'ltr')) {
    problems.push(`direction=${result.direction}`)
  }
  if (errors.length > 0) problems.push(`page errors: ${errors.join('; ')}`)

  await page.goto(`${base}accounts`)
  await page
    .getByRole('button', {
      name: lang === 'fa' ? 'کلیدهای API' : 'API keys',
      exact: true,
    })
    .click()
  const apiCards = await page.locator('.api-card').count()
  if (apiCards !== 86) problems.push(`api cards=${apiCards}`)
  const apiOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  if (Math.abs(apiOverflow) > 2) problems.push(`api vault overflow ${apiOverflow}px`)

  rows.push({
    lang,
    layout: mobile ? 'mobile' : width > 1180 ? 'desktop' : 'tablet',
    viewport: label,
    direction: result.direction,
    menu: result.menuVisible ? 'drawer' : 'hidden',
    rail: result.rail,
    overflow: result.overflow,
    problems: problems.join(', '),
  })
  await page.close()
}

for (const lang of languages) {
  for (const width of widths) {
    const page = await browser.newPage()
    await inspect(page, lang, `${width}x${width < 600 ? 844 : 900}`, width, width < 600 ? 844 : 900)
  }
}

for (const [width, height] of [
  [844, 390],
  [812, 375],
  [640, 360],
]) {
  const page = await browser.newPage()
  await inspect(page, 'en', `${width}x${height}`, width, height)
}

console.table(rows)
const problems = rows.filter((row) => row.problems)
console.log(`checked ${rows.length} viewports; ${problems.length} problem(s)`)
if (problems.length > 0) {
  console.log(JSON.stringify(problems, null, 2))
  process.exitCode = 1
}

await browser.close()
