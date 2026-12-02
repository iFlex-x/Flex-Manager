import { describe, expect, it } from 'vitest'
import { usageColors } from '../../src/core/color'

function hueOf(percent: number): number {
  const solid = usageColors(percent).solid
  const match = solid.match(/hsl\((\d+)/)
  if (!match) throw new Error(`Unexpected color: ${solid}`)
  return Number(match[1])
}

describe('usageColors', () => {
  it('uses green for 0–20%', () => {
    expect(hueOf(0)).toBe(142)
    expect(hueOf(10)).toBe(142)
    expect(hueOf(20)).toBe(142)
  })

  it('blends green to yellow between 20% and 40%', () => {
    const mid = hueOf(30)
    expect(mid).toBeLessThan(142)
    expect(mid).toBeGreaterThan(48)
    expect(hueOf(40)).toBe(48)
  })

  it('stays yellow between 40% and 60%', () => {
    expect(hueOf(50)).toBe(48)
    expect(hueOf(59.9)).toBe(48)
  })

  it('uses orange between 60% and 80%', () => {
    expect(hueOf(60)).toBe(25)
    expect(hueOf(70)).toBe(25)
    expect(hueOf(79)).toBe(25)
  })

  it('uses red at 80% and above', () => {
    expect(hueOf(80)).toBe(0)
    expect(hueOf(100)).toBe(0)
  })

  it('clamps invalid and out-of-range input', () => {
    expect(usageColors(-5).solid).toBe(usageColors(0).solid)
    expect(usageColors(200).solid).toBe(usageColors(100).solid)
    expect(usageColors(Number.NaN).solid).toBe(usageColors(0).solid)
  })

  it('returns a translucent companion color', () => {
    expect(usageColors(35).soft).toContain('/ 0.16)')
  })
})
