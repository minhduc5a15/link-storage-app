"use client";

import type React from "react";

import { usePathname, useRouter } from "next/navigation";
import { NewDashboardSidebar } from "@/components/new-dashboard-sidebar";
import { NewDashboardTopbar } from "@/components/new-dashboard-topbar";
import { useAuth } from "@/components/auth-provider";
import { useLinkStore } from "@/lib/store";
import { Loading } from "./ui/loading";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { admin, isLoading: authLoading } = useAuth();

  const { searchTerm, setSearchTerm, setIsAddDialogOpen } = useLinkStore();

  const pathname = usePathname();
  const router = useRouter();

  const getViewTitle = (path: string) => {
    const titles: Record<string, string> = {
      "/": "Dashboard",
      "/dashboard": "Dashboard",
      "/links": "Links Management",
      "/collections": "Collections",
      "/analytics": "Analytics",
      "/settings": "Settings",
    };
    return titles[path] || "Dashboard";
  };

  const getActiveView = (path: string) => {
    if (path === "/" || path === "/dashboard") return "dashboard";
    return path.slice(1);
  };

  const handleSearchSubmit = () => {
    if (searchTerm.trim()) {
      router.push(`/links?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0f1633] to-indigo-950 flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0f1633] to-indigo-950 text-slate-100 flex">
      <NewDashboardSidebar activeView={getActiveView(pathname)} />

      <div className="flex-1 flex flex-col">
        <NewDashboardTopbar
          viewTitle={getViewTitle(pathname)}
          totalLinks={0}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onAddLink={() => setIsAddDialogOpen(true)}
          onSearchSubmit={handleSearchSubmit}
          activeView={getActiveView(pathname)}
        />

        <main className="flex-1 p-4 md:p-6 space-y-6">{children}</main>
      </div>
    </div>
  );
}
