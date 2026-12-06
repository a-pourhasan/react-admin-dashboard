import { delay } from '@/lib/utils'
import type { AuthUser, CategorySale, DashboardStats, RevenuePoint } from '@/types'
import {
  categorySales,
  dashboardStats,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  revenueChart,
} from './mockData'

export async function loginRequest(email: string, password: string): Promise<AuthUser | null> {
  await delay(600)
  if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
    return { id: 'admin-1', name: 'Amirhosain Admin', email: DEMO_EMAIL, role: 'admin' }
  }
  return null
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  await delay(400)
  return dashboardStats
}

export async function fetchRevenueChart(): Promise<RevenuePoint[]> {
  await delay(500)
  return revenueChart
}

export async function fetchCategorySales(): Promise<CategorySale[]> {
  await delay(450)
  return categorySales
}
