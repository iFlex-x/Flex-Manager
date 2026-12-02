import type { AccountStatus, QuotaUnit } from '../core/types'

export type Lang = 'en' | 'fa'

export interface Dict {
  title: string
  subtitle: string
  version: string
  accounts: string
  needAttention: string
  avgUsage: string
  used: string
  remaining: string
  dailyBurn: string
  untilEmpty: string
  resetsIn: string
  autoApi: string
  manual: string
  footerNote: string
  resetDemo: string
  language: string
  theme: string
  themeSystem: string
  themeLight: string
  themeDark: string
  dayUnit: string
  notAvailable: string
  exhaustedMsg: string
  lessThanOneDay: string
  moreThan999: string
  status: Record<AccountStatus, string>
  units: Record<QuotaUnit, string>
}

export const DICTS: Record<Lang, Dict> = {
  en: {
    title: 'Flex Manager',
    subtitle: 'AI account quota & limit tracker',
    version: 'v2 · Demo',
    accounts: 'Accounts',
    needAttention: 'Need attention',
    avgUsage: 'Avg. usage',
    used: 'used',
    remaining: 'left',
    dailyBurn: 'Daily burn',
    untilEmpty: 'Until empty',
    resetsIn: 'Resets in',
    autoApi: 'Auto API check',
    manual: 'Manual entry',
    footerNote: 'Data is stored only in this browser (localStorage).',
    resetDemo: 'Reset demo data',
    language: 'Language',
    theme: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    dayUnit: 'days',
    notAvailable: '—',
    exhaustedMsg: 'Exhausted',
    lessThanOneDay: 'Less than a day',
    moreThan999: 'Over 999 days',
    status: {
      ok: 'Healthy',
      warning: 'Near limit',
      critical: 'Critical',
      exhausted: 'Exhausted',
      unknown: 'Unknown',
    },
    units: {
      tokens: 'tokens',
      messages: 'messages',
      requests: 'requests',
      credits: 'credits',
      usd: 'USD',
      days: 'days',
    },
  },
  fa: {
    title: 'Flex Manager',
    subtitle: 'ردیاب سهمیه و محدودیت اکانت‌های هوش مصنوعی',
    version: 'نسخه ۲ · دمو',
    accounts: 'اکانت',
    needAttention: 'نیازمند توجه',
    avgUsage: 'میانگین مصرف',
    used: 'مصرف‌شده',
    remaining: 'باقی‌مانده',
    dailyBurn: 'مصرف روزانه',
    untilEmpty: 'تا اتمام',
    resetsIn: 'بازنشانی',
    autoApi: 'چک خودکار API',
    manual: 'ثبت دستی',
    footerNote: 'داده‌ها فقط روی همین مرورگر ذخیره می‌شوند (localStorage).',
    resetDemo: 'بازنشانی داده‌ی نمونه',
    language: 'زبان',
    theme: 'تم',
    themeSystem: 'سیستم',
    themeLight: 'روشن',
    themeDark: 'تیره',
    dayUnit: 'روز',
    notAvailable: '—',
    exhaustedMsg: 'تمام شده',
    lessThanOneDay: 'کمتر از ۱ روز',
    moreThan999: 'بیش از ۹۹۹ روز',
    status: {
      ok: 'سالم',
      warning: 'نزدیک محدودیت',
      critical: 'بحرانی',
      exhausted: 'تمام‌شده',
      unknown: 'نامشخص',
    },
    units: {
      tokens: 'توکن',
      messages: 'پیام',
      requests: 'درخواست',
      credits: 'کردیت',
      usd: 'دلار',
      days: 'روز',
    },
  },
}

export function getDict(lang: Lang): Dict {
  return DICTS[lang]
}
