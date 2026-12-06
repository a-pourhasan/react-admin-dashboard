import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RouteLoadingFallback } from '@/components/RouteLoadingFallback'
import { ProtectedRoute } from './ProtectedRoute'

const DashboardLayout = lazy(() =>
  import('@/components/layout/DashboardLayout').then((module) => ({ default: module.DashboardLayout })),
)
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((module) => ({ default: module.DashboardPage })),
)
const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((module) => ({ default: module.LoginPage })),
)
const NotificationsPage = lazy(() =>
  import('@/pages/NotificationsPage').then((module) => ({ default: module.NotificationsPage })),
)
const OrdersPage = lazy(() =>
  import('@/pages/OrdersPage').then((module) => ({ default: module.OrdersPage })),
)
const ProductsPage = lazy(() =>
  import('@/pages/ProductsPage').then((module) => ({ default: module.ProductsPage })),
)
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((module) => ({ default: module.SettingsPage })),
)
const UsersPage = lazy(() =>
  import('@/pages/UsersPage').then((module) => ({ default: module.UsersPage })),
)

function LazyRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LazyRoute><LoginPage /></LazyRoute>} />
        <Route
          element={
            <ProtectedRoute>
              <LazyRoute>
                <DashboardLayout />
              </LazyRoute>
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<LazyRoute><DashboardPage /></LazyRoute>} />
          <Route path="/users" element={<LazyRoute><UsersPage /></LazyRoute>} />
          <Route path="/products" element={<LazyRoute><ProductsPage /></LazyRoute>} />
          <Route path="/orders" element={<LazyRoute><OrdersPage /></LazyRoute>} />
          <Route path="/notifications" element={<LazyRoute><NotificationsPage /></LazyRoute>} />
          <Route path="/settings" element={<LazyRoute><SettingsPage /></LazyRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
