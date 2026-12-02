export interface UsageColors {
  solid: string
  soft: string
}

/**
 * رنگ پیوسته بر اساس درصد مصرف:
 * ۰٪ سبز (hue 142) → ۵۰٪ زرد (hue 48) → ۱۰۰٪ قرمز (hue 0)
 */
export function usageColors(percent: number): UsageColors {
  const p = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0))
  const hue = p <= 50 ? 142 - (142 - 48) * (p / 50) : 48 - 48 * ((p - 50) / 50)
  const h = Math.round(hue)
  return {
    solid: `hsl(${h} 85% 45%)`,
    soft: `hsl(${h} 85% 45% / 0.16)`,
  }
}
