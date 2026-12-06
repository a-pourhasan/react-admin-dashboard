import { delay } from '@/lib/utils'
import type { CategorySale, DashboardStats, RevenuePoint } from '@/types'
import { categorySales, dashboardStats, revenueChart } from './mockData'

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
