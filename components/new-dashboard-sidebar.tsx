"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Link2, FolderOpen, BarChart3, Settings, Menu, X } from "lucide-react"

interface SidebarProps {
  activeView: string
}

const navigationItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    color: "text-violet-300",
  },
  {
    id: "links",
    label: "Links",
    href: "/links",
    icon: Link2,
    color: "text-emerald-300",
  },
  {
    id: "collections",
    label: "Collections",
    href: "/collections",
    icon: FolderOpen,
    color: "text-amber-300",
  },
  {
    id: "analytics",
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    color: "text-sky-300",
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
    color: "text-rose-300",
  },
]

export function NewDashboardSidebar({ activeView }: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 inline-flex items-center justify-center h-10 w-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10"
      >
        <Menu className="w-5 h-5 text-white" />
      </button>

      {/* Mobile drawer backdrop */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-[rgba(15,23,42,0.98)] border-r border-white/10 p-4 overflow-y-auto nice-scroll pop-in">
            <div className="flex items-center justify-between mb-4">
              <div className="font-bold text-white">LinkVault</div>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="h-10 w-10 inline-grid place-items-center rounded-lg bg-white/5 border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className="block w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-slate-200"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="w-72 shrink-0 bg-[rgba(255,255,255,0.05)] backdrop-blur-xl border-r border-white/10 hidden md:flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 flex items-center gap-3 border-b border-white/10">
          <div className="h-10 w-10 rounded-xl bg-violet-600/90 grid place-items-center shadow-lg shadow-violet-900/40">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white">
              <path
                fill="currentColor"
                d="M10.59 13.41a1 1 0 0 1 0-1.41l3.59-3.59a2 2 0 0 1 2.83 2.83l-1.3 1.3l-1.41-1.41l1.3-1.3a.5.5 0 0 0-.71-.71l-3.59 3.59a1 1 0 0 1-1.41 0z"
              />
              <path
                fill="currentColor"
                d="M13.41 10.59a1 1 0 0 1 0 1.41l-3.59 3.59a2 2 0 0 1-2.83-2.83l1.3-1.3l1.41 1.41l-1.3 1.3a.5.5 0 0 0 .71.71l3.59-3.59a1 1 0 0 1 1.41 0z"
              />
            </svg>
          </div>
          <div>
            <div className="font-extrabold tracking-tight text-lg">LinkVault</div>
            <div className="text-xs text-slate-300/70">Admin Dashboard</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || (pathname === "/" && item.id === "dashboard")

            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 text-slate-200 transition-colors",
                  isActive && "bg-white/10 border border-white/10",
                )}
              >
                <span className={cn("inline-grid place-items-center w-8 h-8 rounded-md bg-white/5", item.color)}>
                  <Icon className="w-4 h-4" />
                </span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Usage indicator */}
        <div className="mt-auto p-4 border-t border-white/10">
          <div className="p-3 rounded-xl bg-white/[0.04]">
            <div className="text-xs text-slate-300/80">Storage Used</div>
            <div className="mt-2 w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-violet-500 rounded-full" style={{ width: "32%" }} />
            </div>
            <div className="mt-2 text-[11px] text-slate-300/70">320 / 1,000 links</div>
          </div>
        </div>
      </aside>
    </>
  )
}
