'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Megaphone, Layers, Zap, Calculator,
  ChevronLeft, ChevronRight, Settings, Activity, AlertCircle
} from 'lucide-react'
import { useAppStore } from '@/lib/store/app-store'
import { cn } from '@/lib/utils/helpers'

const NAV = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/campaigns', icon: Megaphone, label: 'Campaigns' },
  { href: '/adsets', icon: Layers, label: 'Ad Sets' },
  { href: '/rules', icon: Zap, label: 'Auto Rules' },
  { href: '/simulator', icon: Calculator, label: 'Simulator' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { isSidebarOpen, toggleSidebar, isDemoMode, summary } = useAppStore()

  return (
    <aside className={cn(
      'fixed left-0 top-0 h-screen bg-ink-primary z-40 flex flex-col transition-all duration-300',
      isSidebarOpen ? 'w-56' : 'w-16'
    )}>
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-white" />
          </div>
          {isSidebarOpen && (
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">MetaAds</div>
              <div className="text-xs text-white/40 truncate">Manager</div>
            </div>
          )}
        </div>
      </div>

      {/* Demo badge */}
      {isDemoMode && isSidebarOpen && (
        <div className="mx-3 mt-3 px-3 py-2 bg-warning/10 rounded-lg border border-warning/20 flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-warning shrink-0" />
          <span className="text-xs text-warning font-medium">Demo Mode</span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href} className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
              active
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-white/60 hover:text-white hover:bg-white/8',
              !isSidebarOpen && 'justify-center'
            )}>
              <Icon className="w-4 h-4 shrink-0" />
              {isSidebarOpen && <span className="truncate">{label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Quick stats */}
      {isSidebarOpen && summary && (
        <div className="mx-3 mb-3 p-3 bg-white/5 rounded-lg">
          <div className="text-xs text-white/40 mb-2 font-medium uppercase tracking-wider">Live</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-xs text-white/40">ROAS</div>
              <div className={cn('text-sm font-semibold', summary.total_roas >= 2.5 ? 'text-success' : 'text-warning')}>
                {summary.total_roas.toFixed(2)}x
              </div>
            </div>
            <div>
              <div className="text-xs text-white/40">Spend</div>
              <div className="text-sm font-semibold text-white">${summary.total_spend.toFixed(0)}</div>
            </div>
            <div>
              <div className="text-xs text-white/40">Winners</div>
              <div className="text-sm font-semibold text-success">{summary.winning_adsets}</div>
            </div>
            <div>
              <div className="text-xs text-white/40">Losers</div>
              <div className="text-sm font-semibold text-danger">{summary.losing_adsets}</div>
            </div>
          </div>
        </div>
      )}

      {/* Settings + collapse */}
      <div className="p-2 border-t border-white/10 space-y-1">
        <Link href="/settings" className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/8 transition-all',
          !isSidebarOpen && 'justify-center'
        )}>
          <Settings className="w-4 h-4 shrink-0" />
          {isSidebarOpen && <span>Settings</span>}
        </Link>
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/8 transition-all"
        >
          {isSidebarOpen
            ? <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>
            : <ChevronRight className="w-4 h-4 mx-auto" />}
        </button>
      </div>
    </aside>
  )
}
