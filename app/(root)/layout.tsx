import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import "../globals.css";
import { AuthProvider } from "@/components/auth-provider";

export const metadata: Metadata = {
  title: "My Link Storage",
  description: "Personal link storage with preview",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
      <Suspense fallback={<div>Loading...</div>}>
        <DashboardLayout>{children}</DashboardLayout>
      </Suspense>
    </AuthProvider>
  );
}
