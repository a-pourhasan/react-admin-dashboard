import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  Users,
  Bell,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Brand } from '@/components/Brand'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col border-r border-slate-800 bg-slate-900 text-slate-300 transition-all duration-300',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <div
        className={cn(
          'flex h-16 items-center justify-between border-b border-slate-800',
          collapsed ? 'px-2' : 'px-4',
        )}
      >
        <Brand
          size={collapsed ? 28 : 32}
          showWordmark={!collapsed}
          subtitle={!collapsed ? 'Business Management Dashboard' : undefined}
          className={cn('text-white', collapsed && 'gap-0')}
          wordmarkClassName="text-sm"
        />
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            'shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white',
            collapsed && 'p-1',
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft className="size-5" /> : <PanelLeftClose className="size-5" />}
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white',
                collapsed && 'justify-center px-2',
              )
            }
          >
            <Icon className="size-5 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
          Portfolio demo · React + TypeScript
        </div>
      )}
    </aside>
  )
}
