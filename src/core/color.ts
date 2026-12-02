export interface UsageColors {
  solid: string
  soft: string
}

/**
 * مقیاس رنگ مصرف بر اساس بازه‌های مشخص:
 *   ۰–۲۰٪   سبز
 *   ۲۰–۴۰٪  سبز → زرد
 *   ۴۰–۶۰٪  زرد
 *   ۶۰–۸۰٪  نارنجی
 *   ۸۰–۱۰۰٪ قرمز
 * فقط بازه‌ی ۲۰–۴۰٪ به‌صورت پیوسته ترکیب می‌شود تا گذار نرم باشد.
 */
function hueFor(p: number): number {
  if (p < 20) return 142
  if (p < 40) return 142 + ((48 - 142) * (p - 20)) / 20
  if (p < 60) return 48
  if (p < 80) return 25
  return 0
}

export function usageColors(percent: number): UsageColors {
  const p = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0))
  const h = Math.round(hueFor(p))
  return {
    solid: `hsl(${h} 85% 45%)`,
    soft: `hsl(${h} 85% 45% / 0.16)`,
  }
}
