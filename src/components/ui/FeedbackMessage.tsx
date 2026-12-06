import type { ReactNode } from 'react'

interface FeedbackMessageProps {
  tone: 'success' | 'error' | 'info'
  children: ReactNode
}

const toneClass: Record<FeedbackMessageProps['tone'], string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200',
  error: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200',
  info: 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200',
}

export function FeedbackMessage({ tone, children }: FeedbackMessageProps) {
  const urgent = tone === 'error'
  return <p role={urgent ? 'alert' : 'status'} aria-live={urgent ? 'assertive' : 'polite'}
    className={`rounded-lg border px-4 py-3 text-sm ${toneClass[tone]}`}>
    {children}
  </p>
}
