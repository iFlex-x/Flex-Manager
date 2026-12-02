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

  /* dashboard additions */
  dashboard: string
  welcomeBack: string
  welcomeSub: string
  totalTools: string
  connected: string
  disconnected: string
  allSystems: string
  notifications: string
  usageChart: string
  usageChartSub: string
  topTools: string
  topToolsSub: string
  noData: string
  quickAccess: string
  quickAccessSub: string
  toolsByCategory: string
  launch: string
  aiAssistant: string
  developerTool: string
  idle: string
  recentActivity: string
  recentActivitySub: string
  sessionStarted: string
  toolCreated: string
  accountAdded: string
  addTool: string
  usage: string
  settings: string
  logUsage: string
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
    dashboard: 'Dashboard',
    welcomeBack: 'Welcome back',
    welcomeSub: 'Showing data for workspace “Main Workspace”',
    totalTools: 'Total tools',
    connected: 'connected',
    disconnected: 'disconnected',
    allSystems: 'All systems operational',
    notifications: 'Notifications',
    usageChart: 'Usage · Last 14 days',
    usageChartSub: 'Total time spent in your tools per day',
    topTools: 'Top tools',
    topToolsSub: 'By time · Last 30 days',
    noData: 'No usage recorded in this period',
    quickAccess: 'Quick access',
    quickAccessSub: 'Pinned and most used tools',
    toolsByCategory: 'Tools by category',
    launch: 'Launch',
    aiAssistant: 'AI Assistant',
    developerTool: 'Developer tool',
    idle: 'Idle',
    recentActivity: 'Recent activity',
    recentActivitySub: 'Latest activity across your tools',
    sessionStarted: 'Session started',
    toolCreated: 'Tool created',
    accountAdded: 'Account added',
    addTool: 'Add tool',
    usage: 'Usage',
    settings: 'Settings',
    logUsage: 'Log usage',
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
    dashboard: 'داشبورد',
    welcomeBack: 'خوش آمدید',
    welcomeSub: 'نمایش داده‌ها برای فضای کار “فضای کار اصلی”',
    totalTools: 'کل ابزارها',
    connected: 'اتصال',
    disconnected: 'بدون اتصال',
    allSystems: 'تمام سیستم‌ها فعال',
    notifications: 'اعلان‌ها',
    usageChart: 'استفاده · ۱۴ روز اخیر',
    usageChartSub: 'زمان کل صرف شده در ابزارها در هر روز',
    topTools: 'برترین ابزارها',
    topToolsSub: 'بر اساس زمان · ۳۰ روز اخیر',
    noData: 'بدون استفاده در این دوره',
    quickAccess: 'دسترسی سریع',
    quickAccessSub: 'ابزارهای ثابت و پراستفاده',
    toolsByCategory: 'ابزارها بر اساس دسته',
    launch: 'شروع',
    aiAssistant: 'کمکگر هوش مصنوعی',
    developerTool: 'ابزار توسعه‌دهنده',
    idle: 'غیرفعال',
    recentActivity: 'فعالیت اخیر',
    recentActivitySub: 'آخرین فعالیت در ابزارهایت',
    sessionStarted: 'شروع سشن',
    toolCreated: 'ابزار ایجاد شد',
    accountAdded: 'اکانت اضافه شد',
    addTool: 'افزودن ابزار',
    usage: 'استفاده',
    settings: 'تنظیمات',
    logUsage: 'ثبت مصرف',
  },
}

export function getDict(lang: Lang): Dict {
  return DICTS[lang]
}
