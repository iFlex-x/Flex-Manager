export interface UsageColors {
  solid: string
  soft: string
}

interface Stop {
  p: number
  hue: number
}

/**
 * مقیاس رنگ بر اساس بازه‌های درخواستی:
 *   ۰–۲۰٪  سبز        (hue 142)
 *   ۲۰–۴۰٪ سبز→زرد    (142 → 48)
 *   ۴۰–۶۰٪ زرد        (hue 48)
 *   ۶۰–۸۰٪ زرد→نارنجی (48 → 25)
 *   ۸۰–۱۰۰٪ نارنجی→قرمز (25 → 0)
 * بین نقاط به‌صورت خطی درهم‌آمیخته می‌شود تا انتقال نرم باشد.
 */
const STOPS: Stop[] = [
  { p: 0, hue: 142 },
  { p: 20, hue: 142 },
  { p: 40, hue: 48 },
  { p: 60, hue: 48 },
  { p: 80, hue: 25 },
  { p: 100, hue: 0 },
]

function hueFor(p: number): number {
  for (let i = 1; i < STOPS.length; i++) {
    const a = STOPS[i - 1]
    const b = STOPS[i]
    if (p <= b.p) {
      const span = b.p - a.p || 1
      const t = (p - a.p) / span
      return a.hue + (b.hue - a.hue) * t
    }
  }
  return STOPS[STOPS.length - 1].hue
}

export function usageColors(percent: number): UsageColors {
  const p = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0))
  const h = Math.round(hueFor(p))
  return {
    solid: `hsl(${h} 85% 45%)`,
    soft: `hsl(${h} 85% 45% / 0.16)`,
  }
}
