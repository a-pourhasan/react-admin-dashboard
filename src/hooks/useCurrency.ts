import { usePreferencesStore } from '@/store/preferencesStore'
import {
  convertCurrencyToUsd,
  convertUsdToCurrency,
  formatCompactCurrencyAmount,
  formatCurrencyAmount,
} from '@/lib/currency'

export function useCurrency() {
  const currency = usePreferencesStore((state) => state.preferences.currency)
  return {
    currency,
    fromUsd: (amountUsd: number) => convertUsdToCurrency(amountUsd, currency),
    toUsd: (amount: number) => convertCurrencyToUsd(amount, currency),
    format: (amountUsd: number) => formatCurrencyAmount(amountUsd, currency),
    formatCompact: (amountUsd: number) => formatCompactCurrencyAmount(amountUsd, currency),
  }
}
