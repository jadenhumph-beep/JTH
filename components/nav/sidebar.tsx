'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'

type NavItem = { label: string; href: string; icon: string }

const adminNav: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: '⊞' },
  { label: 'Employees', href: '/admin/employees', icon: '👥' },
  { label: 'Timesheets', href: '/admin/timesheets', icon: '🕐' },
  { label: 'Export', href: '/admin/export', icon: '⬇' },
]

const employeeNav: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: '⊞' },
  { label: 'My Timesheets', href: '/timesheets', icon: '🕐' },
  { label: 'Schedule', href: '/schedule', icon: '📅' },
  { label: 'My Profile', href: '/profile', icon: '👤' },
]

export default function Sidebar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const isAdmin = (session?.user as any)?.role === 'ADMIN'
  const navItems = isAdmin ? adminNav : employeeNav

  return (
    <aside className="w-56 bg-brand-900 text-white flex flex-col min-h-screen shrink-0">
      <div className="px-5 py-5 border-b border-brand-700">
        <span className="text-lg font-bold tracking-tight">JTH Workforce</span>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/admin' && item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-600 text-white'
                  : 'text-brand-100 hover:bg-brand-700 hover:text-white'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="px-3 py-4 border-t border-brand-700">
        <div className="px-3 py-2 mb-1">
          <p className="text-xs text-brand-300 truncate">{session?.user?.name}</p>
          <p className="text-xs text-brand-400 truncate">{session?.user?.email}</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full text-left px-3 py-2 text-sm text-brand-200 hover:text-white hover:bg-brand-700 rounded transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
