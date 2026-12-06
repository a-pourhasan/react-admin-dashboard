import { delay } from '@/lib/utils'
import type { AuthUser } from '@/types'
import { DEMO_EMAIL, DEMO_PASSWORD } from './demoAuth'

export async function loginRequest(email: string, password: string): Promise<AuthUser | null> {
  await delay(600)
  if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
    return { id: 'admin-1', name: 'Amirhosain Admin', email: DEMO_EMAIL, role: 'admin' }
  }
  return null
}
