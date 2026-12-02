import { copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

// GitHub Pages برای مسیرهای ناشناخته فایل 404.html را برمی‌گرداند.
// با کپی index.html در آن، روتینگ سمت کلاینت (SPA) سالم می‌ماند.
const dist = join(process.cwd(), 'dist')
const index = join(dist, 'index.html')

if (existsSync(index)) {
  copyFileSync(index, join(dist, '404.html'))
  console.log('postbuild: dist/404.html ساخته شد (SPA fallback)')
} else {
  console.warn('postbuild: dist/index.html پیدا نشد')
}
