"use client"

import type React from "react"

import { useState } from "react"
import { Search, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-provider"

interface TopbarProps {
  viewTitle: string
  totalLinks: number
  searchTerm: string
  onSearchChange: (term: string) => void
  onAddLink: () => void
  onSearchSubmit?: () => void
  activeView: string
}

export function NewDashboardTopbar({
  viewTitle,
  totalLinks,
  searchTerm,
  onSearchChange,
  onAddLink,
  onSearchSubmit,
  activeView,
}: TopbarProps) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const { admin, logout } = useAuth()

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim() && onSearchSubmit) {
      onSearchSubmit()
    }
  }

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-[rgba(2,6,23,0.35)] border-b border-white/10">
      <div className="px-4 md:px-6 py-4 flex items-center gap-3">
        {/* Title and status */}
        <div className="flex-1 flex items-center gap-3">
          <div className="text-lg md:text-xl font-semibold tracking-tight">
            <span>{viewTitle}</span>
          </div>
          <div className="hidden md:flex items-center gap-2 ml-2 px-2 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-300/80">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span> Live
            </span>
            <span className="text-white/30">•</span>
            <span>{totalLinks} links</span>
          </div>
        </div>

        {/* Search */}
        <form className="hidden md:flex items-center gap-2 max-w-xl w-full" onSubmit={handleSearchSubmit}>
          <div className="flex-1 relative">
            <input
              type="search"
              placeholder={
                activeView === "links"
                  ? "Search by title, URL or tag..."
                  : "Search links (press Enter to go to Links page)..."
              }
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 pr-10 placeholder:text-slate-300/60 focus:outline-none focus:ring-2 focus:ring-violet-500/50 text-slate-100"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300/70 hover:text-violet-300 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            onClick={onAddLink}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 active:bg-violet-700 text-white px-3.5 py-2.5 shadow-lg shadow-violet-900/30"
          >
            <Plus className="w-4 h-4" />
            <span className="font-medium">New Link</span>
          </Button>

          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="h-10 w-10 rounded-full bg-white/10 border border-white/10 hover:bg-white/15 flex items-center justify-center"
            >
              <span className="text-sm font-semibold">{admin?.username?.slice(0, 2).toUpperCase() || "AD"}</span>
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 p-2 bg-[rgba(15,23,42,0.95)] border border-white/10 rounded-xl shadow-xl">
                <div className="px-3 py-2 text-sm text-slate-300/80">{admin?.username || "Admin"}</div>
                <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5">Export Data (JSON)</button>
                <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5">Import Data</button>
                <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-rose-300">
                  Clear All Data
                </button>
                <div className="border-t border-white/10 mt-2 pt-2">
                  <button
                    onClick={logout}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-rose-300"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
