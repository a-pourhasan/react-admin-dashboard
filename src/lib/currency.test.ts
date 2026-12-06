import { describe, expect, it } from 'vitest'
import {
  convertCurrencyToUsd,
  convertUsdToCurrency,
  DEMO_EXCHANGE_RATES,
  formatCompactCurrencyAmount,
  formatCurrencyAmount,
} from './currency'

describe('currency helpers', () => {
  it('uses the fixed DataNest demo rate and converts both directions', () => {
    expect(DEMO_EXCHANGE_RATES).toEqual({ USD: 1, EUR: 0.92 })
    expect(convertUsdToCurrency(100, 'EUR')).toBe(92)
    expect(convertCurrencyToUsd(92, 'EUR')).toBe(100)
  })

  it('formats USD and EUR with Intl and converts zero and decimals', () => {
    expect(formatCurrencyAmount(12.5, 'USD')).toBe('$12.50')
    expect(formatCurrencyAmount(12.5, 'EUR')).toBe('€11.50')
    expect(convertUsdToCurrency(0, 'EUR')).toBe(0)
    expect(formatCompactCurrencyAmount(48250, 'EUR')).toContain('€')
  })

  it('handles invalid numbers safely', () => {
    expect(convertUsdToCurrency(Number.NaN, 'EUR')).toBe(0)
    expect(convertCurrencyToUsd(Number.POSITIVE_INFINITY, 'USD')).toBe(0)
    expect(formatCurrencyAmount(Number.NaN, 'USD')).toBe('$0.00')
  })

  it('returns the original canonical USD value after display toggles without mutation', () => {
    const storedUsd = 129.99
    const eurDisplay = convertUsdToCurrency(storedUsd, 'EUR')
    expect(convertCurrencyToUsd(eurDisplay, 'EUR')).toBeCloseTo(storedUsd)
    expect(storedUsd).toBe(129.99)
  })
})
