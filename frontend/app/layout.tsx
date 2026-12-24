"use client";

import React, { useEffect } from "react";
import "./globals.css";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { usePathname, useRouter } from "next/navigation";
import { getArea, canAccessArea, getHomePath } from "../lib/roles"; // NEW

// Pages that do not need a login and do not show the dashboard shell
const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/onboarding",
  "/about",
  "/privacy",
  "/terms",
  "/services",
  "/clients",
  "/testimonials",
  "/faq",
  "/contact",
  "/blog", // NEW
  "/careers", // NEW
]; // CHANGED

function AppContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  // CHANGED: "/" must match exactly, otherwise every page would be public
  const isPublic =
    pathname === "/" ||
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  // NEW: which area is this URL in, and may this user open it?
  const area = getArea(pathname);
  const allowed = !!user && canAccessArea(user.role, area);

  // CHANGED: besides sending visitors to the front door, send logged-in users who opened
  // the wrong area (for example a vendor opening /inventory) to their own home page.
  useEffect(() => {
    if (loading || isPublic) return;
    if (!user) {
      router.replace("/onboarding");
    } else if (!allowed) {
      router.replace(getHomePath(user.role));
    }
  }, [loading, user, isPublic, allowed, router]);

  if (isPublic) {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }

  // While we check the login (or redirect), show an empty screen
  if (loading || !user || !allowed) {
    return <div className="min-h-screen bg-slate-50" />;
  }

  // NEW: the admin, vendor and customer areas bring their own shell (see app/admin/layout.tsx and so on)
  if (area !== "internal") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <title>Predictive Warehouse Stockout & Reordering Agent</title>
        <meta
          name="description"
          content="Enterprise warehouse inventory intelligence platform with automated seasonal demand forecasting, stockout risk prediction, and purchase order approval workflows."
        />
      </head>
      <body>
        <AuthProvider>
          <AppContent>{children}</AppContent>
        </AuthProvider>
      </body>
    </html>
  );
}
