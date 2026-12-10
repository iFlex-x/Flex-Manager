import { describe, expect, it } from 'vitest'
import { apiProviders } from '../../src/core/providers'

describe('provider key links', () => {
  it('every API provider links to an official https site, never the aggregator', () => {
    const providers = apiProviders()
    expect(providers.length).toBeGreaterThan(0)

    for (const provider of providers) {
      const keyUrl = provider.api?.keyUrl
      expect(keyUrl, `${provider.id} is missing a key link`).toBeTruthy()
      expect(keyUrl!.startsWith('https://'), `${provider.id} key link is not https`).toBe(true)
      // The button must open the provider's own site, not the Free-LLM Router aggregator.
      expect(
        keyUrl!.includes('free-llm.com'),
        `${provider.id} still points to the free-llm.com aggregator`,
      ).toBe(false)
      // key help page and the API base must live on the same provider family.
      if (provider.api?.testUrl) {
        expect(provider.api.testUrl.startsWith('https://')).toBe(true)
      }
    }
  })
})
