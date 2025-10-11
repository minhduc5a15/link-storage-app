"use client";

import { redirect } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export default function HomePage() {
  const { admin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0f1633] to-indigo-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (admin) {
    redirect("/dashboard");
  }

  return null;
}
