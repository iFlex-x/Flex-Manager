import type { AccountStatus, ActivityKind, QuotaUnit, ToolCategory } from '../core/types'

export type Lang = 'en' | 'fa'

export interface Dict {
  /* shell */
  appTitle: string
  appSubtitle: string
  dashboard: string
  tools: string
  accounts: string
  workspaces: string
  usage: string
  activity: string
  backup: string
  settings: string
  switchWorkspace: string
  admin: string
  theme: string
  themeSystem: string
  themeLight: string
  themeDark: string
  accentColor: string
  accentGreen: string
  accentBlue: string
  accentViolet: string
  accentOrange: string
  accentRose: string
  accentTeal: string
  openMenu: string
  closeMenu: string
  toggleSidebar: string
  skipToContent: string

  /* dashboard */
  welcomeBack: string
  welcomeUser: string
  workspaceSub: string
  addTool: string
  totalTools: string
  connected: string
  disconnected: string
  connectedSub: string
  disconnectedSub: string
  accountsActive: string
  workspacesCount: string
  withTools: string
  usage7Days: string
  usage30Days: string
  sessionsRecorded: string
  sessionsTotal: string
  runningNow: string
  noRunning: string
  usageChart: string
  usageChartSub: string
  noData: string
  topTools: string
  topToolsSub: string
  quickAccess: string
  duration: string
  durationHint: string
  minutes: string
  byTime30: string
  chartTimeSub: string
  quickAccessSub: string
  allTools: string
  launch: string
  toolsByCategory: string
  recentActivity: string
  recentActivitySub: string
  viewAll: string
  notifications: string
  unread: string
  markAllRead: string
  noNotifications: string
  sessionStarted: string
  toolCreated: string
  accountAdded: string
  workspaceCreated: string
  notifToolConnectedTitle: string
  notifToolConnectedDesc: string
  notifToolDisconnectedTitle: string
  notifToolDisconnectedDesc: string
  notifLowQuotaTitle: string
  notifLowQuotaDesc: string
  notifExhaustedTitle: string
  notifExhaustedDesc: string
  notifResetTitle: string
  notifResetDesc: string

  /* common */
  add: string
  edit: string
  delete: string
  cancel: string
  save: string
  close: string
  search: string
  all: string
  actions: string
  details: string
  name: string
  notes: string
  optional: string
  yes: string
  no: string
  confirmDelete: string
  confirmDeleteBody: string
  deleteNow: string
  none: string
  never: string
  active: string
  inactive: string
  unknown: string
  of: string
  sessions: string
  session: string
  workspace: string
  statusLabel: string
  total: string
  saveChanges: string
  created: string
  updated: string
  deleted: string
  copy: string
  copied: string
  toolLabel: string
  noResults: string
  clearFilters: string
  saved: string
  defaultSuffix: string
  importHint: string
  sessionsOne: string
  timeUnits: Record<'s' | 'm' | 'h' | 'd', string>

  /* tools page */
  toolsTitle: string
  toolsSubtitle: string
  toolName: string
  provider: string
  category: string
  connectedLabel: string
  url: string
  noUrl: string
  emptyTools: string
  emptyToolsSub: string
  addToolTitle: string
  editToolTitle: string
  toolSessions: string
  launchTool: string
  searchTools: string
  filterCategory: string
  toolNameRequired: string
  invalidUrl: string
  otherProvider: string
  categoryAssistant: string
  categoryDeveloper: string
  categoryIdle: string

  /* accounts page */
  accountsTitle: string
  accountsSubtitle: string
  addAccount: string
  editAccount: string
  plan: string
  unit: string
  limitKind: string
  quotaTotal: string
  quotaUsed: string
  remaining: string
  resetsAt: string
  lastChecked: string
  note: string
  searchAccounts: string
  filterStatus: string
  sortBy: string
  sortUsage: string
  sortName: string
  sortStatus: string
  emptyAccounts: string
  emptyAccountsSub: string
  quotaLabel: string
  limitDaily: string
  limitWeekly: string
  limitMonthly: string
  limitRolling: string
  limitTotal: string
  limitBalance: string
  addAccountTitle: string
  editAccountTitle: string
  labelRequired: string
  invalidNumbers: string
  usedExceedsTotal: string

  /* api keys */
  apiKeysTab: string
  apiVaultSubtitle: string
  apiKey: string
  apiKeyPlaceholder: string
  apiKeyHint: string
  showKey: string
  hideKey: string
  testConnection: string
  testingConnection: string
  apiConnected: string
  apiInvalid: string
  apiError: string
  apiUntested: string
  apiLastChecked: string
  apiNeverTested: string
  getApiKey: string
  removeApiKey: string
  apiKeyRemoved: string
  apiKeyRequired: string
  apiSecurityTitle: string
  apiSecurityBody: string
  apiDirectNote: string
  apiTestInvalid: string
  apiTestRateLimit: string
  apiTestHttp: string
  apiTestNetwork: string
  apiTestTimeout: string
  apiTestMissing: string
  freeTier: string
  freeTierFree: string
  freeTierTrial: string
  freeTierMonthly: string
  freeTierModels: string
  freeTierTokens: string
  providersConfigured: string
  providersConnected: string
  providersSearch: string
  freeTierNote: string
  includeApiKeys: string
  includeApiKeysHint: string
  apiKeysExcluded: string
  apiKeysIncluded: string

  /* workspaces page */
  workspacesTitle: string
  workspacesSubtitle: string
  addWorkspace: string
  editWorkspace: string
  workspaceName: string
  defaultWorkspace: string
  activeWorkspace: string
  setActive: string
  toolCount: string
  toolCountOne: string
  accountCount: string
  accountCountOne: string
  emptyWorkspaces: string
  emptyWorkspacesSub: string
  cannotDeleteDefault: string
  cannotDeleteNonEmpty: string
  addWorkspaceTitle: string
  editWorkspaceTitle: string
  workspaceNameRequired: string
  deleteWorkspaceBody: string

  /* usage page */
  usageTitle: string
  usageSubtitle: string
  addUsage: string
  editUsage: string
  date: string
  when: string
  amount: string
  account: string
  filterTool: string
  range7: string
  range30: string
  range90: string
  rangeAll: string
  totalEvents: string
  exportCsv: string
  emptyUsage: string
  emptyUsageSub: string
  addUsageTitle: string
  editUsageTitle: string
  selectTool: string
  selectAccount: string
  invalidAmount: string
  usageFor: string
  allAccounts: string

  /* activity page */
  activityTitle: string
  activitySubtitle: string
  emptyActivity: string
  emptyActivitySub: string
  filterActivity: string

  /* backup page */
  backupTitle: string
  backupSubtitle: string
  exportJson: string
  importJson: string
  resetData: string
  resetConfirmTitle: string
  resetConfirmBody: string
  resetNow: string
  importSuccess: string
  importErrorInvalid: string
  importErrorSchema: string
  storageUsage: string
  localOnlyNote: string
  chooseFile: string
  dataSummary: string
  resetSuccess: string
  exported: string
  imported: string

  /* settings page */
  settingsTitle: string
  settingsSubtitle: string
  language: string
  languageEn: string
  languageFa: string
  profile: string
  displayName: string
  role: string
  defaultUnit: string
  defaultUnitHint: string
  dataSection: string
  backupLink: string
  about: string
  aboutText: string
  repository: string
  release: string
  version: string
  preferencesSaved: string
  preferences: string
  localFirst: string
  noBackend: string

  /* footer */
  footerNote: string
  allSystems: string

  /* units / status / categories */
  units: Record<QuotaUnit, string>
  status: Record<AccountStatus, string>
  categories: Record<ToolCategory, string>
  activityTags: Record<ActivityKind, string>
  dayUnit: string
  notAvailable: string
  exhaustedMsg: string
  lessThanOneDay: string
  moreThan999: string
  dailyBurn: string
  untilEmpty: string
  resetsIn: string
  autoApi: string
  manual: string
  needAttention: string
  reducedMotion: string
  noPreference: string
}

export const DICTS: Record<Lang, Dict> = {
  en: {
    appTitle: 'Flex Manager',
    appSubtitle: 'AI workspace & quota tracker',
    dashboard: 'Dashboard',
    tools: 'Tools',
    accounts: 'Accounts',
    workspaces: 'Workspaces',
    usage: 'Usage',
    activity: 'Activity',
    backup: 'Backup & Restore',
    settings: 'Settings',
    switchWorkspace: 'Switch workspace',
    admin: 'Admin',
    theme: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    accentColor: 'Accent color',
    accentGreen: 'Green',
    accentBlue: 'Blue',
    accentViolet: 'Violet',
    accentOrange: 'Orange',
    accentRose: 'Rose',
    accentTeal: 'Teal',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    toggleSidebar: 'Toggle sidebar',
    skipToContent: 'Skip to content',

    welcomeBack: 'Welcome back',
    welcomeUser: 'Welcome back, {name}',
    workspaceSub: 'Showing data for workspace “{name}”',
    addTool: 'Add tool',
    totalTools: 'Total tools',
    connected: 'Connected',
    disconnected: 'Disconnected',
    connectedSub: '{percent} of your tools',
    disconnectedSub: 'Need attention',
    accountsActive: '{count} active',
    workspacesCount: 'Workspaces',
    withTools: '{count} with tools',
    usage7Days: 'Usage · 7 days',
    usage30Days: '{count} in 30 days',
    sessionsRecorded: 'Sessions recorded',
    sessionsTotal: '{count} total',
    runningNow: 'Running now',
    noRunning: 'Nothing running',
    usageChart: 'Usage · last 14 days',
    usageChartSub: 'Sessions recorded per day',
    noData: 'No usage recorded in this period',
    topTools: 'Top tools',
    topToolsSub: 'By sessions · last 30 days',
    quickAccess: 'Quick access',
    quickAccessSub: 'Pinned and most used tools',
    duration: 'Duration',
    durationHint: 'Optional — time spent, in minutes',
    minutes: 'min',
    byTime30: 'By time · last 30 days',
    chartTimeSub: 'Total time spent in your tools per day',
    allTools: 'All tools',
    launch: 'Launch',
    toolsByCategory: 'Tools by category',
    recentActivity: 'Recent activity',
    recentActivitySub: 'Latest activity across your tools',
    viewAll: 'View all',
    notifications: 'Notifications',
    unread: 'unread',
    markAllRead: 'Mark all read',
    noNotifications: 'You are all caught up',
    sessionStarted: 'Session started',
    toolCreated: 'Tool created',
    accountAdded: 'Account added',
    workspaceCreated: 'Workspace created',
    notifToolConnectedTitle: 'Tool connected',
    notifToolConnectedDesc: '{name} was added and is connected.',
    notifToolDisconnectedTitle: 'Tool disconnected',
    notifToolDisconnectedDesc: '{name} is disconnected. Reconnect it from the Tools page.',
    notifLowQuotaTitle: 'Quota running low',
    notifLowQuotaDesc: '{name} has used {percent} of its quota.',
    notifExhaustedTitle: 'Quota exhausted',
    notifExhaustedDesc: '{name} has no quota left. Reset or top up.',
    notifResetTitle: 'Reset coming up',
    notifResetDesc: '{name} resets in fewer than 2 days.',

    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    cancel: 'Cancel',
    save: 'Save',
    close: 'Close',
    search: 'Search',
    all: 'All',
    actions: 'Actions',
    details: 'Details',
    name: 'Name',
    notes: 'Notes',
    optional: 'optional',
    yes: 'Yes',
    no: 'No',
    confirmDelete: 'Delete this item?',
    confirmDeleteBody: '“{name}” will be removed permanently. This cannot be undone.',
    deleteNow: 'Delete',
    none: 'None',
    never: 'Never',
    active: 'Active',
    inactive: 'Inactive',
    unknown: 'Unknown',
    of: 'of',
    sessions: 'sessions',
    session: 'session',
    workspace: 'Workspace',
    statusLabel: 'Status',
    total: 'Total',
    saveChanges: 'Save changes',
    created: 'Created',
    updated: 'Updated',
    deleted: 'Deleted',
    copy: 'Copy',
    copied: 'Copied',
    toolLabel: 'Tool',
    noResults: 'No matching results',
    clearFilters: 'Clear filters',
    saved: 'Saved',
    defaultSuffix: '(default)',
    importHint: 'Importing a backup replaces all current data.',
    sessionsOne: '{count} session',
    timeUnits: { s: 's', m: 'm', h: 'h', d: 'd' },

    toolsTitle: 'Tools',
    toolsSubtitle: 'Everything you use in this workspace',
    toolName: 'Tool name',
    provider: 'Provider',
    category: 'Category',
    connectedLabel: 'Connected',
    url: 'Launch URL',
    noUrl: 'No launch URL configured',
    emptyTools: 'No tools yet',
    emptyToolsSub: 'Add your first tool to start tracking sessions.',
    addToolTitle: 'Add tool',
    editToolTitle: 'Edit tool',
    toolSessions: '{count} sessions',
    launchTool: 'Launch tool',
    searchTools: 'Search tools…',
    filterCategory: 'Category',
    toolNameRequired: 'Tool name is required',
    invalidUrl: 'Please enter a valid URL (http:// or https://)',
    otherProvider: 'Other',
    categoryAssistant: 'AI Assistant',
    categoryDeveloper: 'Developer tool',
    categoryIdle: 'Idle',

    accountsTitle: 'Accounts',
    accountsSubtitle: 'Quotas and limits across your AI services',
    addAccount: 'Add account',
    editAccount: 'Edit account',
    plan: 'Plan',
    unit: 'Unit',
    limitKind: 'Limit',
    quotaTotal: 'Quota total',
    quotaUsed: 'Quota used',
    remaining: 'Remaining',
    resetsAt: 'Resets at',
    lastChecked: 'Last checked',
    note: 'Note',
    searchAccounts: 'Search accounts…',
    filterStatus: 'Status',
    sortBy: 'Sort by',
    sortUsage: 'Usage',
    sortName: 'Name',
    sortStatus: 'Status',
    emptyAccounts: 'No accounts yet',
    emptyAccountsSub: 'Add an account to track its quota and usage.',
    quotaLabel: '{used} of {total}',
    limitDaily: 'Daily',
    limitWeekly: 'Weekly',
    limitMonthly: 'Monthly',
    limitRolling: 'Rolling window',
    limitTotal: 'Total',
    limitBalance: 'Balance',
    addAccountTitle: 'Add account',
    editAccountTitle: 'Edit account',
    labelRequired: 'Label is required',
    invalidNumbers: 'Please enter valid numbers',
    usedExceedsTotal: 'Used cannot exceed the total',

    apiKeysTab: 'API keys',
    apiVaultSubtitle: 'Connect your AI providers with keys that stay in this browser',
    apiKey: 'API key',
    apiKeyPlaceholder: 'Paste your API key',
    apiKeyHint: 'Stored only in this browser — sent nowhere except the provider.',
    showKey: 'Show key',
    hideKey: 'Hide key',
    testConnection: 'Test connection',
    testingConnection: 'Testing…',
    apiConnected: 'Connected',
    apiInvalid: 'Key rejected',
    apiError: 'Connection error',
    apiUntested: 'Not tested',
    apiLastChecked: 'Checked {time}',
    apiNeverTested: 'Never tested',
    getApiKey: 'Get API key',
    removeApiKey: 'Remove key',
    apiKeyRemoved: 'API key removed',
    apiKeyRequired: 'Enter an API key first',
    apiSecurityTitle: 'Keys stay in this browser',
    apiSecurityBody:
      'API keys are stored in localStorage without encryption. Anyone with access to this browser or device can read them. Avoid shared computers and use limited-scope keys.',
    apiDirectNote:
      'Connection tests go directly from your browser to the provider. There is no server or third-party proxy.',
    apiTestInvalid: 'The provider rejected this key. Check that it is complete and active.',
    apiTestRateLimit: 'The provider rate-limited the check. Try again in a minute.',
    apiTestHttp: 'The provider returned an unexpected HTTP error.',
    apiTestNetwork: 'Network or CORS error. Check your connection and try again.',
    apiTestTimeout: 'The request timed out. Try again.',
    apiTestMissing: 'Enter an API key first.',
    freeTier: 'Free access',
    freeTierFree: 'Free tier',
    freeTierTrial: 'Trial credits',
    freeTierMonthly: 'Monthly free credits',
    freeTierModels: 'Free models',
    freeTierTokens: 'Free starter tokens',
    providersConfigured: '{count} of {total} configured',
    providersConnected: '{count} connected',
    providersSearch: 'Search providers…',
    freeTierNote: 'Free-tier details are set by each provider and can change.',
    includeApiKeys: 'Include API keys in export',
    includeApiKeysHint: 'Excluded by default. Enable only if you need keys restored.',
    apiKeysExcluded: 'Saved API keys are excluded from this backup.',
    apiKeysIncluded: 'This backup includes API keys in plain text. Keep the file private.',

    workspacesTitle: 'Workspaces',
    workspacesSubtitle: 'Organize tools and accounts by context',
    addWorkspace: 'Add workspace',
    editWorkspace: 'Edit workspace',
    workspaceName: 'Workspace name',
    defaultWorkspace: 'Default',
    activeWorkspace: 'Active',
    setActive: 'Switch to',
    toolCount: '{count} tools',
    toolCountOne: '{count} tool',
    accountCount: '{count} accounts',
    accountCountOne: '{count} account',
    emptyWorkspaces: 'No workspaces',
    emptyWorkspacesSub: 'Create a workspace to group your tools.',
    cannotDeleteDefault: 'The default workspace cannot be deleted.',
    cannotDeleteNonEmpty: 'Remove its tools and accounts before deleting this workspace.',
    addWorkspaceTitle: 'Add workspace',
    editWorkspaceTitle: 'Edit workspace',
    workspaceNameRequired: 'Workspace name is required',
    deleteWorkspaceBody: '“{name}” will be removed permanently.',

    usageTitle: 'Usage',
    usageSubtitle: 'Every recorded session and usage event',
    addUsage: 'Log usage',
    editUsage: 'Edit usage',
    date: 'Date',
    when: 'When',
    amount: 'Amount',
    account: 'Account',
    filterTool: 'Tool',
    range7: 'Last 7 days',
    range30: 'Last 30 days',
    range90: 'Last 90 days',
    rangeAll: 'All time',
    totalEvents: '{count} events',
    exportCsv: 'Export CSV',
    emptyUsage: 'No usage recorded',
    emptyUsageSub: 'Log your first session to see it here.',
    addUsageTitle: 'Log usage',
    editUsageTitle: 'Edit usage',
    selectTool: 'Select a tool',
    selectAccount: 'Optional — link to an account',
    invalidAmount: 'Enter a positive amount',
    usageFor: 'Usage for {name}',
    allAccounts: 'All accounts',

    activityTitle: 'Activity',
    activitySubtitle: 'A timeline of everything that happened',
    emptyActivity: 'No activity yet',
    emptyActivitySub: 'Actions you take will show up here.',
    filterActivity: 'Filter',

    backupTitle: 'Backup & Restore',
    backupSubtitle: 'Your data stays on this device',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    resetData: 'Reset to demo data',
    resetConfirmTitle: 'Reset all data?',
    resetConfirmBody: 'All your tools, accounts, and usage history will be replaced with the demo data.',
    resetNow: 'Reset data',
    importSuccess: 'Backup imported successfully',
    importErrorInvalid: 'This file is not valid JSON',
    importErrorSchema: 'This file does not match the Flex Manager data format',
    storageUsage: 'Storage used',
    localOnlyNote: 'There is no backend or database. Everything is stored in this browser’s localStorage.',
    chooseFile: 'Choose backup file',
    dataSummary: 'Data summary',
    resetSuccess: 'Demo data restored',
    exported: 'Backup downloaded',
    imported: 'Backup imported',

    settingsTitle: 'Settings',
    settingsSubtitle: 'Preferences for this browser',
    language: 'Language',
    languageEn: 'English',
    languageFa: 'فارسی',
    profile: 'Profile',
    displayName: 'Display name',
    role: 'Role',
    defaultUnit: 'Default unit',
    defaultUnitHint: 'Used as the initial unit when adding accounts.',
    dataSection: 'Data',
    backupLink: 'Backup & Restore',
    about: 'About',
    aboutText: 'Flex Manager is a local-first dashboard for AI tools and account quotas.',
    repository: 'Repository',
    release: 'Release',
    version: 'Version',
    preferencesSaved: 'Preferences saved',
    preferences: 'Preferences',
    localFirst: 'Local-first',
    noBackend: 'No backend — data lives in this browser.',

    footerNote: 'Local-first · all data stays in this browser',
    allSystems: 'All systems operational',

    units: {
      tokens: 'tokens',
      messages: 'messages',
      requests: 'requests',
      credits: 'credits',
      usd: 'USD',
      days: 'days',
    },
    status: {
      ok: 'Healthy',
      warning: 'Near limit',
      critical: 'Critical',
      exhausted: 'Exhausted',
      unknown: 'Unknown',
    },
    categories: {
      assistant: 'AI Assistant',
      developer: 'Developer tool',
      idle: 'Idle',
    },
    activityTags: {
      usage: 'usage',
      tool: 'tool',
      account: 'account',
      workspace: 'workspace',
    },
    dayUnit: 'days',
    notAvailable: '—',
    exhaustedMsg: 'Exhausted',
    lessThanOneDay: 'Less than a day',
    moreThan999: 'Over 999 days',
    dailyBurn: 'Daily burn',
    untilEmpty: 'Until empty',
    resetsIn: 'Resets in',
    autoApi: 'Auto API check',
    manual: 'Manual entry',
    needAttention: 'Need attention',
    reducedMotion: 'Reduce motion',
    noPreference: 'No preference',
  },
  fa: {
    appTitle: 'Flex Manager',
    appSubtitle: 'ردیاب فضای کاری و سهمیه‌ی هوش مصنوعی',
    dashboard: 'داشبورد',
    tools: 'ابزارها',
    accounts: 'اکانت‌ها',
    workspaces: 'فضاهای کاری',
    usage: 'مصرف',
    activity: 'فعالیت',
    backup: 'پشتیبان‌گیری و بازیابی',
    settings: 'تنظیمات',
    switchWorkspace: 'تغییر فضای کاری',
    admin: 'مدیر',
    theme: 'تم',
    themeSystem: 'سیستم',
    themeLight: 'روشن',
    themeDark: 'تیره',
    accentColor: 'رنگ تأکیدی',
    accentGreen: 'سبز',
    accentBlue: 'آبی',
    accentViolet: 'بنفش',
    accentOrange: 'نارنجی',
    accentRose: 'صورتی',
    accentTeal: 'سبزآبی',
    openMenu: 'باز کردن منو',
    closeMenu: 'بستن منو',
    toggleSidebar: 'باز و بستن نوار کنار',
    skipToContent: 'پرش به محتوا',

    welcomeBack: 'خوش آمدید',
    welcomeUser: 'خوش آمدید، {name}',
    workspaceSub: 'نمایش داده‌های فضای کاری «{name}»',
    addTool: 'افزودن ابزار',
    totalTools: 'کل ابزارها',
    connected: 'متصل',
    disconnected: 'قطع',
    connectedSub: '{percent} از ابزارهای شما',
    disconnectedSub: 'نیازمند توجه',
    accountsActive: '{count} فعال',
    workspacesCount: 'فضاهای کاری',
    withTools: '{count} دارای ابزار',
    usage7Days: 'مصرف · ۷ روز',
    usage30Days: '{count} در ۳۰ روز',
    sessionsRecorded: 'سشن‌های ثبت‌شده',
    sessionsTotal: '{count} مجموع',
    runningNow: 'در حال اجرا',
    noRunning: 'چیزی در حال اجرا نیست',
    usageChart: 'مصرف · ۱۴ روز اخیر',
    usageChartSub: 'سشن‌های ثبت‌شده در هر روز',
    noData: 'در این دوره مصرفی ثبت نشده',
    topTools: 'برترین ابزارها',
    topToolsSub: 'بر اساس سشن · ۳۰ روز اخیر',
    quickAccess: 'دسترسی سریع',
    quickAccessSub: 'ابزارهای ثابت و پرکاربرد',
    duration: 'مدت',
    durationHint: 'اختیاری — مدت سشن به دقیقه',
    minutes: 'دقیقه',
    byTime30: 'بر اساس زمان · ۳۰ روز اخیر',
    chartTimeSub: 'کل زمان صرف‌شده در ابزارها، به تفکیک روز',
    allTools: 'همه ابزارها',
    launch: 'اجرا',
    toolsByCategory: 'ابزارها بر اساس دسته',
    recentActivity: 'فعالیت اخیر',
    recentActivitySub: 'آخرین فعالیت‌ها در ابزارهای شما',
    viewAll: 'مشاهده همه',
    notifications: 'اعلان‌ها',
    unread: 'خوانده‌نشده',
    markAllRead: 'خواندن همه',
    noNotifications: 'اعلانی وجود ندارد',
    sessionStarted: 'شروع سشن',
    toolCreated: 'ابزار ایجاد شد',
    accountAdded: 'اکانت اضافه شد',
    workspaceCreated: 'فضای کاری ایجاد شد',
    notifToolConnectedTitle: 'ابزار متصل شد',
    notifToolConnectedDesc: '«{name}» اضافه شد و متصل است.',
    notifToolDisconnectedTitle: 'ابزار قطع شد',
    notifToolDisconnectedDesc: '«{name}» قطع است. از صفحه ابزارها دوباره متصل کنید.',
    notifLowQuotaTitle: 'سهمیه در حال اتمام',
    notifLowQuotaDesc: '«{name}» {percent} از سهمیه‌اش را مصرف کرده است.',
    notifExhaustedTitle: 'سهمیه تمام شد',
    notifExhaustedDesc: '«{name}» سهمیه‌ای ندارد. آن را بازنشانی یا شارژ کنید.',
    notifResetTitle: 'بازنشانی نزدیک است',
    notifResetDesc: '«{name}» در کمتر از ۲ روز بازنشانی می‌شود.',

    add: 'افزودن',
    edit: 'ویرایش',
    delete: 'حذف',
    cancel: 'لغو',
    save: 'ذخیره',
    close: 'بستن',
    search: 'جستجو',
    all: 'همه',
    actions: 'عملیات',
    details: 'جزئیات',
    name: 'نام',
    notes: 'یادداشت',
    optional: 'اختیاری',
    yes: 'بله',
    no: 'خیر',
    confirmDelete: 'این مورد حذف شود؟',
    confirmDeleteBody: '«{name}» برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.',
    deleteNow: 'حذف',
    none: 'هیچ',
    never: 'هرگز',
    active: 'فعال',
    inactive: 'غیرفعال',
    unknown: 'نامشخص',
    of: 'از',
    sessions: 'سشن',
    session: 'سشن',
    workspace: 'فضای کاری',
    statusLabel: 'وضعیت',
    total: 'کل',
    saveChanges: 'ذخیره تغییرات',
    created: 'ایجاد',
    updated: 'به‌روزرسانی',
    deleted: 'حذف شد',
    copy: 'کپی',
    copied: 'کپی شد',
    toolLabel: 'ابزار',
    noResults: 'نتیجه‌ای یافت نشد',
    clearFilters: 'پاک کردن فیلترها',
    saved: 'ذخیره شد',
    defaultSuffix: '(پیش‌فرض)',
    importHint: 'وارد کردن پشتیبان، همه‌ی داده‌های فعلی را جایگزین می‌کند.',
    sessionsOne: '{count} سشن',
    timeUnits: { s: ' ثانیه', m: ' دقیقه', h: ' ساعت', d: ' روز' },

    toolsTitle: 'ابزارها',
    toolsSubtitle: 'همه‌چیز در این فضای کاری',
    toolName: 'نام ابزار',
    provider: 'سرویس',
    category: 'دسته',
    connectedLabel: 'متصل',
    url: 'نشانی اجرا',
    noUrl: 'نشانی اجرایی تنظیم نشده',
    emptyTools: 'هنوز ابزاری نیست',
    emptyToolsSub: 'اولین ابزار را اضافه کنید تا سشن‌ها ثبت شوند.',
    addToolTitle: 'افزودن ابزار',
    editToolTitle: 'ویرایش ابزار',
    toolSessions: '{count} سشن',
    launchTool: 'اجرای ابزار',
    searchTools: 'جستجوی ابزار…',
    filterCategory: 'دسته',
    toolNameRequired: 'نام ابزار الزامی است',
    invalidUrl: 'نشانی معتبر وارد کنید (http:// یا https://)',
    otherProvider: 'سرویس دیگر',
    categoryAssistant: 'دستیار هوش مصنوعی',
    categoryDeveloper: 'ابزار توسعه',
    categoryIdle: 'غیرفعال',

    accountsTitle: 'اکانت‌ها',
    accountsSubtitle: 'سهمیه‌ها و محدودیت‌های سرویس‌های هوش مصنوعی',
    addAccount: 'افزودن اکانت',
    editAccount: 'ویرایش اکانت',
    plan: 'پلن',
    unit: 'واحد',
    limitKind: 'محدودیت',
    quotaTotal: 'سقف سهمیه',
    quotaUsed: 'مصرف‌شده',
    remaining: 'باقی‌مانده',
    resetsAt: 'زمان بازنشانی',
    lastChecked: 'آخرین بررسی',
    note: 'یادداشت',
    searchAccounts: 'جستجوی اکانت…',
    filterStatus: 'وضعیت',
    sortBy: 'مرتب‌سازی',
    sortUsage: 'مصرف',
    sortName: 'نام',
    sortStatus: 'وضعیت',
    emptyAccounts: 'هنوز اکانتی نیست',
    emptyAccountsSub: 'برای ردیابی سهمیه، یک اکانت اضافه کنید.',
    quotaLabel: '{used} از {total}',
    limitDaily: 'روزانه',
    limitWeekly: 'هفتگی',
    limitMonthly: 'ماهانه',
    limitRolling: 'پنجره چرخشی',
    limitTotal: 'کل',
    limitBalance: 'موجودی',
    addAccountTitle: 'افزودن اکانت',
    editAccountTitle: 'ویرایش اکانت',
    labelRequired: 'برچسب الزامی است',
    invalidNumbers: 'اعداد معتبر وارد کنید',
    usedExceedsTotal: 'مقدار مصرف نمی‌تواند از سقف بیشتر باشد',

    apiKeysTab: 'کلیدهای API',
    apiVaultSubtitle: 'اتصال سرویس‌های هوش مصنوعی با کلیدهایی که در همین مرورگر می‌مانند',
    apiKey: 'کلید API',
    apiKeyPlaceholder: 'کلید API خود را بچسبانید',
    apiKeyHint: 'فقط در این مرورگر ذخیره می‌شود — به‌جز خود سرویس‌دهنده به جایی ارسال نمی‌شود.',
    showKey: 'نمایش کلید',
    hideKey: 'پنهان کردن کلید',
    testConnection: 'تست اتصال',
    testingConnection: 'در حال تست…',
    apiConnected: 'متصل شد',
    apiInvalid: 'کلید رد شد',
    apiError: 'خطای اتصال',
    apiUntested: 'تست‌نشده',
    apiLastChecked: 'بررسی‌شده در {time}',
    apiNeverTested: 'هنوز تست نشده',
    getApiKey: 'دریافت کلید API',
    removeApiKey: 'حذف کلید',
    apiKeyRemoved: 'کلید API حذف شد',
    apiKeyRequired: 'ابتدا کلید API را وارد کنید',
    apiSecurityTitle: 'کلیدها در همین مرورگر می‌مانند',
    apiSecurityBody:
      'کلیدهای API در localStorage و بدون رمزنگاری ذخیره می‌شوند. هر کسی که به این مرورگر یا دستگاه دسترسی داشته باشد می‌تواند آن‌ها را بخواند. از رایانه مشترک استفاده نکنید و کلیدهای کم‌دسترسی بسازید.',
    apiDirectNote:
      'تست اتصال مستقیماً از مرورگر شما به سرویس‌دهنده ارسال می‌شود؛ هیچ سرور یا واسطه‌ی شخص ثالثی وجود ندارد.',
    apiTestInvalid: 'سرویس‌دهنده این کلید را رد کرد. کامل و فعال بودن آن را بررسی کنید.',
    apiTestRateLimit: 'سرویس‌دهنده تعداد درخواست‌ها را محدود کرده است. یک دقیقه بعد دوباره تلاش کنید.',
    apiTestHttp: 'سرویس‌دهنده خطای HTTP غیرمنتظره برگرداند.',
    apiTestNetwork: 'خطای شبکه یا CORS. اتصال اینترنت را بررسی و دوباره تلاش کنید.',
    apiTestTimeout: 'زمان درخواست به پایان رسید. دوباره تلاش کنید.',
    apiTestMissing: 'ابتدا کلید API را وارد کنید.',
    freeTier: 'دسترسی رایگان',
    freeTierFree: 'سطح رایگان',
    freeTierTrial: 'اعتبار آزمایشی',
    freeTierMonthly: 'اعتبار رایگان ماهانه',
    freeTierModels: 'مدل‌های رایگان',
    freeTierTokens: 'توکن رایگان شروع',
    providersConfigured: '{count} از {total} تنظیم‌شده',
    providersConnected: '{count} متصل',
    providersSearch: 'جستجوی سرویس‌دهنده…',
    freeTierNote: 'جزئیات سطح رایگان را هر سرویس‌دهنده تعیین می‌کند و ممکن است تغییر کند.',
    includeApiKeys: 'قرار دادن کلیدهای API در خروجی',
    includeApiKeysHint: 'به‌طور پیش‌فرض حذف می‌شوند. فقط اگر به بازیابی کلیدها نیاز دارید فعال کنید.',
    apiKeysExcluded: 'کلیدهای API ذخیره‌شده در این پشتیبان قرار ندارند.',
    apiKeysIncluded:
      'این پشتیبان شامل کلیدهای API به‌صورت متن ساده است. فایل را محرمانه نگه دارید.',

    workspacesTitle: 'فضاهای کاری',
    workspacesSubtitle: 'ابزارها و اکانت‌ها را بر اساس زمینه دسته‌بندی کنید',
    addWorkspace: 'افزودن فضای کاری',
    editWorkspace: 'ویرایش فضای کاری',
    workspaceName: 'نام فضای کاری',
    defaultWorkspace: 'پیش‌فرض',
    activeWorkspace: 'فعال',
    setActive: 'انتخاب',
    toolCount: '{count} ابزار',
    toolCountOne: '{count} ابزار',
    accountCount: '{count} اکانت',
    accountCountOne: '{count} اکانت',
    emptyWorkspaces: 'فضای کاری‌ای نیست',
    emptyWorkspacesSub: 'برای گروه‌بندی ابزارها یک فضای کاری بسازید.',
    cannotDeleteDefault: 'فضای کاری پیش‌فرض قابل حذف نیست.',
    cannotDeleteNonEmpty: 'قبل از حذف، ابزارها و اکانت‌های آن را بردارید.',
    addWorkspaceTitle: 'افزودن فضای کاری',
    editWorkspaceTitle: 'ویرایش فضای کاری',
    workspaceNameRequired: 'نام فضای کاری الزامی است',
    deleteWorkspaceBody: '«{name}» برای همیشه حذف می‌شود.',

    usageTitle: 'مصرف',
    usageSubtitle: 'همه‌ی سشن‌ها و رخدادهای ثبت‌شده',
    addUsage: 'ثبت مصرف',
    editUsage: 'ویرایش مصرف',
    date: 'تاریخ',
    when: 'زمان',
    amount: 'مقدار',
    account: 'اکانت',
    filterTool: 'ابزار',
    range7: '۷ روز اخیر',
    range30: '۳۰ روز اخیر',
    range90: '۹۰ روز اخیر',
    rangeAll: 'همه زمان‌ها',
    totalEvents: '{count} رخداد',
    exportCsv: 'خروجی CSV',
    emptyUsage: 'مصرفی ثبت نشده',
    emptyUsageSub: 'اولین سشن را ثبت کنید تا اینجا نمایش داده شود.',
    addUsageTitle: 'ثبت مصرف',
    editUsageTitle: 'ویرایش مصرف',
    selectTool: 'یک ابزار انتخاب کنید',
    selectAccount: 'اختیاری — اتصال به اکانت',
    invalidAmount: 'مقدار مثبت وارد کنید',
    usageFor: 'مصرف برای {name}',
    allAccounts: 'همه اکانت‌ها',

    activityTitle: 'فعالیت',
    activitySubtitle: 'خط زمانی همه‌ی رخدادها',
    emptyActivity: 'هنوز فعالیتی نیست',
    emptyActivitySub: 'اقدامات شما اینجا نمایش داده می‌شوند.',
    filterActivity: 'فیلتر',

    backupTitle: 'پشتیبان‌گیری و بازیابی',
    backupSubtitle: 'داده‌های شما روی همین دستگاه می‌مانند',
    exportJson: 'خروجی JSON',
    importJson: 'ورود JSON',
    resetData: 'بازنشانی به داده نمونه',
    resetConfirmTitle: 'همه داده‌ها بازنشانی شود؟',
    resetConfirmBody: 'همه ابزارها، اکانت‌ها و تاریخچه مصرف با داده نمونه جایگزین می‌شوند.',
    resetNow: 'بازنشانی داده',
    importSuccess: 'پشتیبان با موفقیت وارد شد',
    importErrorInvalid: 'این فایل JSON معتبر نیست',
    importErrorSchema: 'این فایل با ساختار داده Flex Manager سازگار نیست',
    storageUsage: 'فضای استفاده‌شده',
    localOnlyNote: 'بک‌اند و دیتابیسی وجود ندارد. همه‌چیز در localStorage همین مرورگر ذخیره می‌شود.',
    chooseFile: 'انتخاب فایل پشتیبان',
    dataSummary: 'خلاصه داده‌ها',
    resetSuccess: 'داده نمونه بازیابی شد',
    exported: 'پشتیبان دانلود شد',
    imported: 'پشتیبان وارد شد',

    settingsTitle: 'تنظیمات',
    settingsSubtitle: 'ترجیحات این مرورگر',
    language: 'زبان',
    languageEn: 'English',
    languageFa: 'فارسی',
    profile: 'پروفایل',
    displayName: 'نام نمایشی',
    role: 'نقش',
    defaultUnit: 'واحد پیش‌فرض',
    defaultUnitHint: 'واحد اولیه هنگام افزودن اکانت استفاده می‌شود.',
    dataSection: 'داده‌ها',
    backupLink: 'پشتیبان‌گیری و بازیابی',
    about: 'درباره',
    aboutText: 'Flex Manager یک داشبورد local-first برای ابزارهای هوش مصنوعی و سهمیه اکانت‌هاست.',
    repository: 'مخزن',
    release: 'انتشار',
    version: 'نسخه',
    preferencesSaved: 'ترجیحات ذخیره شد',
    preferences: 'ترجیحات',
    localFirst: 'Local-first',
    noBackend: 'بدون بک‌اند — داده‌ها در همین مرورگر می‌مانند.',

    footerNote: 'Local-first · همه داده‌ها در همین مرورگر',
    allSystems: 'همه سیستم‌ها فعال',

    units: {
      tokens: 'توکن',
      messages: 'پیام',
      requests: 'درخواست',
      credits: 'کردیت',
      usd: 'دلار',
      days: 'روز',
    },
    status: {
      ok: 'سالم',
      warning: 'نزدیک محدودیت',
      critical: 'بحرانی',
      exhausted: 'تمام‌شده',
      unknown: 'نامشخص',
    },
    categories: {
      assistant: 'دستیار هوش مصنوعی',
      developer: 'ابزار توسعه',
      idle: 'غیرفعال',
    },
    activityTags: {
      usage: 'مصرف',
      tool: 'ابزار',
      account: 'اکانت',
      workspace: 'فضای کاری',
    },
    dayUnit: 'روز',
    notAvailable: '—',
    exhaustedMsg: 'تمام شده',
    lessThanOneDay: 'کمتر از ۱ روز',
    moreThan999: 'بیش از ۹۹۹ روز',
    dailyBurn: 'مصرف روزانه',
    untilEmpty: 'تا اتمام',
    resetsIn: 'بازنشانی',
    autoApi: 'چک خودکار API',
    manual: 'ثبت دستی',
    needAttention: 'نیازمند توجه',
    reducedMotion: 'کاهش حرکات',
    noPreference: 'هیچکاهش',
  },
}

export function getDict(lang: Lang): Dict {
  return DICTS[lang]
}

/** جایگزینی ساده‌ی placeholderها: fmt(t.foo, { name: 'x' }) */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}
