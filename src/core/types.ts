// مدل داده‌ی مرکزی برنامه — بدون وابستگی به UI یا مرورگر.

export type QuotaUnit = 'tokens' | 'messages' | 'requests' | 'credits' | 'usd' | 'days'

export type LimitKind = 'daily' | 'weekly' | 'monthly' | 'rolling' | 'total' | 'balance'

export type AccountStatus = 'ok' | 'warning' | 'critical' | 'exhausted' | 'unknown'

export type ToolCategory = 'assistant' | 'developer' | 'idle'

/** سطح رایگان اعلام‌شده توسط سرویس‌دهنده */
export type FreeTierKind = 'freeTier' | 'trialCredits' | 'monthlyCredits' | 'freeModels' | 'freeTokens'

/** اطلاعات لازم برای اتصال مستقیم مرورگر به API سرویس‌دهنده */
export interface ProviderApiDef {
  /** صفحه‌ی رسمی ساخت/مدیریت کلید API */
  keyUrl: string
  /** endpoint سبک برای اعتبارسنجی کلید با درخواست واقعی */
  testUrl: string
  freeTier: FreeTierKind
}

/** تعریف یک سرویس/پلتفرم هوش مصنوعی (نام برندها ترجمه نمی‌شود) */
export interface ProviderDef {
  id: string
  name: string
  short: string
  color: string
  supportsApi: boolean
  defaultUnit: QuotaUnit
  defaultLimitKind: LimitKind
  docsUrl?: string
  website?: string
  api?: ProviderApiDef
}

/** وضعیت آخرین تست اتصال یک کلید API */
export type ApiStatus = 'untested' | 'connected' | 'invalid' | 'error'

/** نوع خطای تست اتصال — برای ترجمه در UI ذخیره می‌شود */
export type ApiErrorKind =
  | 'missing'
  | 'invalid'
  | 'rateLimit'
  | 'http'
  | 'network'
  | 'timeout'
  | 'unknown'

/** کلید API یک سرویس‌دهنده که فقط در همین مرورگر ذخیره می‌شود */
export interface ApiConnection {
  providerId: string
  key: string
  status: ApiStatus
  lastCheckedAt?: string
  lastError?: ApiErrorKind
}

/** فضای کاری: ابزارها و اکانت‌ها داخل یک workspace قرار می‌گیرند */
export interface Workspace {
  id: string
  name: string
  isDefault?: boolean
  createdAt: string
}

/** یک ابزار (نرم‌افزار/سرویس) که کاربر در آن کار می‌کند */
export interface Tool {
  id: string
  workspaceId: string
  name: string
  providerId: string
  category: ToolCategory
  connected: boolean
  url?: string
  /** رنگ اختیاری برای نشان ابزار؛ اگر نباشد از رنگ provider استفاده می‌شود */
  color?: string
  createdAt: string
  updatedAt: string
}

/** یک اکانت مشخص روی یک سرویس با سهمیه */
export interface Account {
  id: string
  workspaceId: string
  toolId?: string
  providerId: string
  label: string
  plan: string
  unit: QuotaUnit
  limitKind: LimitKind
  quotaTotal: number
  quotaUsed: number
  resetAt?: string
  lastCheckedAt?: string
  note?: string
  createdAt: string
  updatedAt: string
}

/** یک رخداد مصرف/سشن */
export interface UsageEvent {
  id: string
  workspaceId: string
  toolId?: string
  accountId?: string
  /** مقدار مصرف از واحد اکانت (مثلاً توکن یا دلار) */
  amount: number
  /** مدت سشن به ثانیه — برای نمودار «زمان صرف‌شده» */
  durationSec: number
  at: string
  note?: string
}

/** پروفایل محلی (بدون احراز هویت) */
export interface Profile {
  name: string
  role: string
}

export interface AppData {
  version: 2
  profile: Profile
  workspaces: Workspace[]
  tools: Tool[]
  accounts: Account[]
  events: UsageEvent[]
  /** شناسه‌های اعلان‌هایی که کاربر «خوانده‌شده» علامت زده است */
  dismissedNotifications: string[]
  /** کلیدهای API ذخیره‌شده در همین مرورگر (بدون رمزنگاری) */
  apiConnections: ApiConnection[]
}

/** خروجی محاسباتی نمایش یک اکانت */
export interface AccountMetrics {
  remaining: number
  percentUsed: number
  status: AccountStatus
  dailyBurn: number
  daysLeft: number | null
  hitDate: string | null
  resetsInDays: number | null
}

export type ActivityKind = 'usage' | 'tool' | 'account' | 'workspace'

export interface ActivityItem {
  id: string
  kind: ActivityKind
  title: string
  detail?: string
  at: string
}

export type NotificationSeverity = 'info' | 'success' | 'warning' | 'danger'

export interface AppNotification {
  id: string
  severity: NotificationSeverity
  title: string
  description: string
  at: string
}
