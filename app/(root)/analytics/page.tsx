"use client"

import { useAuth } from "@/components/auth-provider"

export default function AnalyticsPage() {
  const { admin, isLoading: authLoading } = useAuth()

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    )
  }

  if (!admin) {
    return null
  }

  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
      <div className="font-semibold text-lg mb-4">Analytics</div>
      <div className="text-slate-300/70">Analytics dashboard coming soon...</div>
    </div>
  )
}
