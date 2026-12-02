import { describe, expect, it, vi } from 'vitest'
import { maskKey, testProviderKey } from '../../src/core/apiConnection'
import { getProvider } from '../../src/core/providers'

const mistral = getProvider('mistral')

function statusFetch(status: number) {
  return vi.fn(async () => new Response('{}', { status })) as unknown as typeof fetch
}

describe('maskKey', () => {
  it('never exposes the full secret', () => {
    expect(maskKey('')).toBe('')
    expect(maskKey('short')).toBe('••••••••')
    expect(maskKey('sk-1234567890abcdef')).toBe('••••••••cdef')
    expect(maskKey('sk-1234567890abcdef')).not.toContain('1234567890')
  })
})

describe('testProviderKey', () => {
  it('sends the key to the provider test endpoint', async () => {
    const fetchImpl = statusFetch(200)
    const result = await testProviderKey(mistral, '  secret-key  ', { fetchImpl })

    expect(result.status).toBe('connected')
    expect(result.httpStatus).toBe(200)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.mistral.ai/v1/models')
    expect(init.method).toBe('GET')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret-key')
  })

  it.each([401, 403])('marks HTTP %i as a rejected key', async (status) => {
    const result = await testProviderKey(mistral, 'bad-key', {
      fetchImpl: statusFetch(status),
    })
    expect(result.status).toBe('invalid')
    expect(result.error).toBe('invalid')
    expect(result.httpStatus).toBe(status)
  })

  it('classifies rate limits and other HTTP failures separately', async () => {
    const limited = await testProviderKey(mistral, 'key', { fetchImpl: statusFetch(429) })
    expect(limited.status).toBe('error')
    expect(limited.error).toBe('rateLimit')

    const failed = await testProviderKey(mistral, 'key', { fetchImpl: statusFetch(500) })
    expect(failed.status).toBe('error')
    expect(failed.error).toBe('http')
    expect(failed.httpStatus).toBe(500)
  })

  it('reports network and timeout failures', async () => {
    const offline = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    }) as unknown as typeof fetch
    expect((await testProviderKey(mistral, 'key', { fetchImpl: offline })).error).toBe('network')

    const hanging = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }))
          })
        }),
    ) as unknown as typeof fetch
    expect(
      (await testProviderKey(mistral, 'key', { fetchImpl: hanging, timeoutMs: 5 })).error,
    ).toBe('timeout')
  })

  it('does not call the network for missing keys or providers without API support', async () => {
    const fetchImpl = statusFetch(200)

    const missing = await testProviderKey(mistral, '   ', { fetchImpl })
    expect(missing.error).toBe('missing')

    const unsupported = await testProviderKey(getProvider('chatgpt'), 'key', { fetchImpl })
    expect(unsupported.error).toBe('unknown')
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})
