// مدل داده‌ی مرکزی برنامه. هیچ وابستگی به UI یا مرورگر اینجا نیست.

export type QuotaUnit = 'tokens' | 'messages' | 'requests' | 'credits' | 'usd' | 'days'

export type LimitKind = 'daily' | 'weekly' | 'monthly' | 'rolling' | 'total' | 'balance'

export type AccountStatus = 'ok' | 'warning' | 'critical' | 'exhausted' | 'unknown'

/** تعریف یک سرویس/پلتفرم هوش مصنوعی */
export interface ProviderDef {
  id: string
  name: string
  short: string
  color: string
  /** آیا API رسمی برای خواندن سهمیه/موجودی دارد؟ */
  supportsApi: boolean
  defaultUnit: QuotaUnit
  defaultLimitKind: LimitKind
  docsUrl?: string
  notes?: string
}

/** یک اکانت مشخص روی یک سرویس */
export interface Account {
  id: string
  providerId: string
  label: string
  plan: string
  unit: QuotaUnit
  limitKind: LimitKind
  /** سقف کل (یا موجودی اولیه) */
  quotaTotal: number
  /** مقدار مصرف‌شده */
  quotaUsed: number
  /** زمان بازنشانی پنجره (ISO) برای سهمیه‌های زمانی */
  resetAt?: string
  /** آخرین زمان چک/به‌روزرسانی (ISO) */
  lastCheckedAt?: string
  note?: string
  createdAt: string
  updatedAt: string
}

/** یک رخداد مصرف (برای محاسبه‌ی نرخ مصرف و پیش‌بینی) */
export interface UsageEvent {
  id: string
  accountId: string
  amount: number
  at: string
  note?: string
}

export interface AppData {
  version: number
  accounts: Account[]
  events: UsageEvent[]
}

/** خروجی محاسباتی برای نمایش یک اکانت */
export interface AccountMetrics {
  remaining: number
  percentUsed: number
  status: AccountStatus
  /** میانگین مصرف روزانه بر اساس ۷ روز اخیر */
  dailyBurn: number
  /** چند روز تا اتمام (null = بدون داده‌ی کافی) */
  daysLeft: number | null
  /** تاریخ تقریبی رسیدن به محدودیت (ISO) */
  hitDate: string | null
  /** چند روز تا بازنشانی پنجره */
  resetsInDays: number | null
}
