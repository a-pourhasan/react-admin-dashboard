import type { CurrencyCode } from '@/store/preferencesStore'

/** Fixed demonstration rate from DataNest; this is not live financial data. */
export const DEMO_EXCHANGE_RATES: Record<CurrencyCode, number> = { USD: 1, EUR: 0.92 }

export function convertUsdToCurrency(amountUsd: number, currency: CurrencyCode): number {
  if (!Number.isFinite(amountUsd)) return 0
  return amountUsd * DEMO_EXCHANGE_RATES[currency]
}

export function convertCurrencyToUsd(amount: number, currency: CurrencyCode): number {
  if (!Number.isFinite(amount)) return 0
  return amount / DEMO_EXCHANGE_RATES[currency]
}

export function formatCurrencyAmount(amountUsd: number, currency: CurrencyCode): string {
  const amount = convertUsdToCurrency(amountUsd, currency)
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, maximumFractionDigits: 2,
  }).format(amount)
}

export function formatCompactCurrencyAmount(amountUsd: number, currency: CurrencyCode): string {
  const amount = convertUsdToCurrency(amountUsd, currency)
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1,
  }).format(amount)
}
