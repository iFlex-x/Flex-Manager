import type { Account, AppData, UsageEvent } from '../core/types'

const DAY = 86_400_000

function iso(offsetDays: number, hourShift = 0): string {
  return new Date(Date.now() + offsetDays * DAY + hourShift * 3_600_000).toISOString()
}

/** داده‌ی نمونه برای نمایش دمو. با «بازنشانی» همیشه همین دوباره ساخته می‌شود. */
export function seedData(): AppData {
  const createdAt = iso(-30)

  const accounts: Account[] = [
    {
      id: 'acc-deepseek',
      providerId: 'deepseek',
      label: 'DeepSeek · Main account',
      plan: 'Pay-as-you-go',
      unit: 'usd',
      limitKind: 'balance',
      quotaTotal: 20,
      quotaUsed: 14.6,
      lastCheckedAt: iso(0, -2),
      note: 'Balance read from the official API.',
      createdAt,
      updatedAt: iso(0),
    },
    {
      id: 'acc-chatgpt',
      providerId: 'chatgpt',
      label: 'ChatGPT · Free',
      plan: 'Free',
      unit: 'messages',
      limitKind: 'rolling',
      quotaTotal: 40,
      quotaUsed: 36,
      resetAt: iso(0, 5),
      note: '5-hour rolling window.',
      createdAt,
      updatedAt: iso(0),
    },
    {
      id: 'acc-claude',
      providerId: 'claude',
      label: 'Claude · Free',
      plan: 'Free',
      unit: 'messages',
      limitKind: 'rolling',
      quotaTotal: 30,
      quotaUsed: 12,
      resetAt: iso(0, 8),
      createdAt,
      updatedAt: iso(0),
    },
    {
      id: 'acc-gemini',
      providerId: 'gemini',
      label: 'Gemini · AI Studio',
      plan: 'Free tier',
      unit: 'requests',
      limitKind: 'daily',
      quotaTotal: 1500,
      quotaUsed: 620,
      resetAt: iso(1),
      createdAt,
      updatedAt: iso(0),
    },
    {
      id: 'acc-openrouter',
      providerId: 'openrouter',
      label: 'OpenRouter · Credits',
      plan: 'Prepaid',
      unit: 'usd',
      limitKind: 'balance',
      quotaTotal: 10,
      quotaUsed: 9.7,
      lastCheckedAt: iso(0, -1),
      createdAt,
      updatedAt: iso(0),
    },
  ]

  const events: UsageEvent[] = []
  const add = (accountId: string, amount: number, daysAgo: number) => {
    events.push({
      id: `${accountId}-${daysAgo}`,
      accountId,
      amount,
      at: iso(-daysAgo),
      note: 'Daily usage',
    })
  }

  for (let d = 6; d >= 0; d--) {
    add('acc-deepseek', 1.4 + (d % 3) * 0.2, d)
    add('acc-chatgpt', 4 + (d % 2), d)
    add('acc-claude', 2, d)
    add('acc-gemini', 80, d)
    add('acc-openrouter', 0.9, d)
  }

  return { version: 1, accounts, events }
}
