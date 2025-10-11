"use client";

import { useAuth } from "@/components/auth-provider";
import { useLinks } from "@/lib/hooks/use-links";
import { useCollections } from "@/lib/hooks/use-collections";
import { useEffect } from "react";
import Link from "next/link";
import { useLinkActions } from "@/lib/hooks/use-link-actions";

export default function DashboardPage() {
  const { admin, isLoading: authLoading } = useAuth();

  const { links, isLoading: linksLoading } = useLinks();
  const { trackClick } = useLinkActions();
  const { collections, isLoading: collectionsLoading } = useCollections();

  useEffect(() => {
    console.log("Links:", links);
  }, [links]);

  if (authLoading || linksLoading || collectionsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-300/80">Total Links</div>
              <div className="mt-2 text-3xl font-bold">{links.length}</div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-violet-500/20 text-violet-300 grid place-items-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6">
                <path
                  fill="currentColor"
                  d="M17 7H7a2 2 0 0 0-2 2v8h2v-2h10v2h2V9a2 2 0 0 0-2-2m0 6H7V9h10v4M3 19h18v2H3z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-300/80">Total Clicks</div>
              <div className="mt-2 text-3xl font-bold">
                {links.reduce((sum, link) => sum + (link.clickCount || 0), 0)}
              </div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-500/20 text-emerald-300 grid place-items-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6">
                <path
                  fill="currentColor"
                  d="M3 13h2v-2H3v2m4 0h2V7H7v6m4 0h2V3h-2v10m4 0h2V9h-2v4m4 0h2V5h-2v8z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-300/80">Collections</div>
              <div className="mt-2 text-3xl font-bold">
                {collections.length}
              </div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-500/20 text-amber-300 grid place-items-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6">
                <path
                  fill="currentColor"
                  d="M4 4h18v2H4zM4 8h18v2H4zM4 12h18v2H4zM4 16h10v2H4z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-300/80">Pinned Links</div>
              <div className="mt-2 text-3xl font-bold">
                {links.filter((link) => link.isPinned).length}
              </div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-sky-500/20 text-sky-300 grid place-items-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6">
                <path
                  fill="currentColor"
                  d="M5.5 7A1.5 1.5 0 1 0 7 8.5A1.5 1.5 0 0 0 5.5 7m5.5 0l9 9l-6 6l-9-9V7z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <div className="flex items-center justify-between">
            <div className="font-semibold">Top Links by Clicks</div>
            <a
              href="/links"
              className="text-violet-300 hover:text-violet-200 text-sm"
            >
              Manage Links →
            </a>
          </div>
          <div className="mt-4 space-y-2">
            {links
              .sort((a, b) => (b.clickCount || 0) - (a.clickCount || 0))
              .slice(0, 5)
              .map((link) => (
                <div
                  key={link._id?.toString()}
                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-white/5"
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <span className="inline-grid place-items-center w-8 h-8 rounded-lg bg-white/5 text-emerald-300">
                      <svg viewBox="0 0 24 24" className="w-4 h-4">
                        <path
                          fill="currentColor"
                          d="M10.59 13.41L9.17 12l4.24-4.24l1.41 1.41L10.59 13.41z"
                        />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <div className="font-medium truncate">{link.title}</div>
                      <Link
                        prefetch
                        target="_blank"
                        href={link.url}
                        className="text-xs text-slate-300/70 truncate"
                        onClick={() => trackClick(link._id?.toString() || "")}
                      >
                        {link.url}
                      </Link>
                    </div>
                  </div>
                  <div className="text-sm font-semibold">
                    {link.clickCount || 0} clicks
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
          <div className="font-semibold">Recent Activity</div>
          <div className="mt-4 text-sm text-slate-300/70">
            Analytics dashboard coming soon...
          </div>
        </div>
      </div>
    </div>
  );
}
