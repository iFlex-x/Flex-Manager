import type { ApiConnection, ApiErrorKind, ApiStatus, ProviderDef } from './types'

export interface ApiTestResult {
  status: Extract<ApiStatus, 'connected' | 'invalid' | 'error'>
  error?: ApiErrorKind
  httpStatus?: number
  checkedAt: string
}

export interface ApiTestOptions {
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

/** رکورد ذخیره‌شده‌ی یک سرویس‌دهنده را پیدا می‌کند */
export function connectionFor(
  connections: ApiConnection[],
  providerId: string,
): ApiConnection | undefined {
  return connections.find((connection) => connection.providerId === providerId)
}

/** نمایش امن بخشی از کلید؛ هرگز کلید کامل را در متن نشان نمی‌دهیم */
export function maskKey(key: string): string {
  const trimmed = key.trim()
  if (!trimmed) return ''
  if (trimmed.length <= 8) return '••••••••'
  return `••••••••${trimmed.slice(-4)}`
}

/**
 * با یک درخواست واقعی و مستقیم از مرورگر، اعتبار کلید را می‌سنجد.
 * - 2xx → متصل
 * - 401/403 → کلید رد شد
 * - 429 → محدودیت نرخ
 * - خطای شبکه/CORS یا timeout → خطا
 */
export async function testProviderKey(
  provider: ProviderDef,
  rawKey: string,
  options: ApiTestOptions = {},
): Promise<ApiTestResult> {
  const checkedAt = new Date().toISOString()
  const key = rawKey.trim()

  if (!provider.api) {
    return { status: 'error', error: 'unknown', checkedAt }
  }
  if (!key) {
    return { status: 'error', error: 'missing', checkedAt }
  }

  const fetchImpl = options.fetchImpl ?? fetch
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 12_000)

  try {
    const response = await fetchImpl(provider.api.testUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal: controller.signal,
    })

    if (response.ok) {
      return { status: 'connected', httpStatus: response.status, checkedAt }
    }
    if (response.status === 401 || response.status === 403) {
      return {
        status: 'invalid',
        error: 'invalid',
        httpStatus: response.status,
        checkedAt,
      }
    }
    if (response.status === 429) {
      return {
        status: 'error',
        error: 'rateLimit',
        httpStatus: response.status,
        checkedAt,
      }
    }
    return {
      status: 'error',
      error: 'http',
      httpStatus: response.status,
      checkedAt,
    }
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError'
    return {
      status: 'error',
      error: aborted ? 'timeout' : 'network',
      checkedAt,
    }
  } finally {
    clearTimeout(timer)
  }
}
