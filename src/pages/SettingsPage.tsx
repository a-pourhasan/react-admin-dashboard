import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/store/authStore'
import { useThemeStore } from '@/store/themeStore'
import { DEFAULT_PREFERENCES, currencyCodes, usePreferencesStore } from '@/store/preferencesStore'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

const settingsSchema = z.object({
  workspace: z.string().trim().min(2, 'Workspace name must contain at least 2 characters').max(40),
  currency: z.enum(currencyCodes),
  orderEmails: z.boolean(),
  pushNotifications: z.boolean(),
  weeklySummary: z.boolean(),
})
type SettingsForm = z.infer<typeof settingsSchema>

export function SettingsPage() {
  const user = useAuthStore((state) => state.user)
  const { theme, setTheme } = useThemeStore()
  const preferences = usePreferencesStore((state) => state.preferences)
  const persistenceError = usePreferencesStore((state) => state.persistenceError)
  const save = usePreferencesStore((state) => state.save)
  const resetPreferences = usePreferencesStore((state) => state.reset)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsForm>({ resolver: zodResolver(settingsSchema), defaultValues: preferences })

  useEffect(() => reset(preferences), [preferences, reset])

  const onSubmit = (values: SettingsForm) => {
    const result = save(values)
    if (result.ok) setFeedback({ kind: 'success', message: 'Preferences saved in this browser.' })
    else if (result.reason === 'storage-unavailable') setFeedback(null)
    else setFeedback({ kind: 'error', message: result.message })
  }

  const onReset = () => {
    const result = resetPreferences()
    if (result.ok) {
      reset(DEFAULT_PREFERENCES)
      setFeedback({ kind: 'success', message: 'Preferences restored to defaults.' })
    } else if (result.reason === 'storage-unavailable') setFeedback(null)
    else setFeedback({ kind: 'error', message: result.message })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400">Manage your workspace and application preferences</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <p className="font-medium text-slate-900 dark:text-slate-100">{user?.name ?? 'Demo account'}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email ?? 'Sign in to view your account'}</p>
          <p className="pt-2 text-sm text-slate-500 dark:text-slate-400">
            Profile details are shown for this demo account. Profile editing will be available on the dedicated profile page.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Workspace preferences</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="Workspace name" error={errors.workspace?.message} {...register('workspace')} />
            <div className="space-y-1.5">
              <label htmlFor="currency" className="text-sm font-medium text-slate-700 dark:text-slate-300">Display currency</label>
              <select id="currency" {...register('currency')} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <option value="USD">USD — US Dollar</option>
                <option value="EUR">EUR — Euro</option>
              </select>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Communication preferences</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">These preferences are stored for this frontend demo only; the app does not send emails, deliver browser push alerts, or schedule reports.</p>
              {([
                ['orderEmails', 'Order email updates', 'Demo preference only; no email is sent.'],
                ['pushNotifications', 'Push notifications', 'Demo preference only; no browser alert is delivered.'],
                ['weeklySummary', 'Weekly report', 'Demo preference only; no report is scheduled.'],
              ] as const).map(([name, label, description]) => (
                <label key={name} className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-slate-100 p-4 dark:border-slate-800">
                  <span>
                    <span className="block font-medium text-slate-900 dark:text-slate-100">{label}</span>
                    <span className="block text-sm text-slate-500 dark:text-slate-400">{description}</span>
                  </span>
                  <input type="checkbox" aria-label={label} {...register(name)} className="size-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={!isDirty}>Save preferences</Button>
              <Button type="button" variant="secondary" onClick={onReset}>Reset preferences</Button>
              {isDirty && <span className="text-sm text-amber-600 dark:text-amber-400">Unsaved changes</span>}
            </div>
            {feedback && !isDirty && <p role="status" className={`text-sm ${feedback.kind === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{feedback.message}</p>}
            {persistenceError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{persistenceError}</p>}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Choose your preferred theme</p>
          <div className="flex gap-3">
            {(['light', 'dark'] as const).map((mode) => (
              <button key={mode} type="button" onClick={() => setTheme(mode)} aria-pressed={theme === mode}
                className={`flex-1 rounded-lg border-2 px-4 py-3 text-sm font-medium capitalize transition-colors ${theme === mode ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-700'}`}>
                {mode}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
