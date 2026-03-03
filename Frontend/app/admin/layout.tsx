'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ReactNode, useState, useEffect } from 'react'
import {
  LayoutDashboard,
  FolderOpen,
  Layers,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronRight,
  ExternalLink
} from 'lucide-react'
import { useSettingsStore } from '@/store/settings-store'

export default function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { settings } = useSettingsStore()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Auth protection
  useEffect(() => {
    if (pathname === '/admin/login') return;

    const token = localStorage.getItem('token');
    const expiresAt = localStorage.getItem('expiresAt');

    if (!token || !expiresAt) {
      router.push('/admin/login');
      return;
    }

    const expiryDate = new Date(expiresAt);
    if (expiryDate < new Date()) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      localStorage.removeItem('expiresAt');
      router.push('/admin/login');
    }
  }, [pathname, router]);

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/projects', label: 'Projects', icon: Layers },
    { href: '/admin/categories', label: 'Categories', icon: FolderOpen },
    { href: '/admin/pricing', label: 'Pricing', icon: Settings },
    { href: '/admin/orders', label: 'Orders', icon: Settings },
    { href: '/admin/contacts', label: 'Contacts', icon: Settings },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  if (pathname === '/admin/login') {
    return <main className="min-h-screen bg-slate-50">{children}</main>
  }

  return (
    <div className="h-screen bg-slate-50 flex overflow-hidden font-sans text-slate-900">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar — always fixed, never scrolls */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col
          transform transition-transform duration-200 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-slate-100 shrink-0">
          {mounted && settings.siteLogo ? (
            <img src={settings.siteLogo} alt="Logo" className="h-12 w-auto object-contain" style={{ mixBlendMode: 'multiply' }} />
          ) : (
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-lg shadow-blue-200 shrink-0">
                IA
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-black text-slate-900 text-sm tracking-tight">Indian Archpedia</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Admin Panel</span>
              </div>
            </div>
          )}
        </div>

        {/* Nav Links — scrollable if too many items */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2">
            Main Menu
          </div>
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                  ${isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm ring-1 ring-blue-100'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }
                `}
              >
                <Icon
                  size={20}
                  className={`transition-colors ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`}
                />
                {item.label}
                {isActive && <ChevronRight size={16} className="ml-auto text-blue-400" />}
              </Link>
            )
          })}
        </nav>

        {/* Logout — always pinned to bottom */}
        <div className="p-4 border-t border-slate-100 shrink-0">
          <button
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('username');
              localStorage.removeItem('role');
              localStorage.removeItem('expiresAt');
              router.push('/admin/login');
            }}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content — offset by sidebar width on desktop, scrolls independently */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64 h-screen overflow-hidden">
        {/* Sticky Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md shrink-0 z-30 border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-semibold text-slate-800">
              {navItems.find(i => i.href === pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-all"
            >
              <ExternalLink size={16} />
              Visit Website
            </Link>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-sm font-semibold text-slate-900">Admin User</span>
                <span className="text-xs text-slate-500">Super Admin</span>
              </div>
              <div className="h-10 w-10 bg-slate-100 rounded-full border border-slate-200 overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
