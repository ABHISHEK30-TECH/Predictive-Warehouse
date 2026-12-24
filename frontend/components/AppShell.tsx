"use client";

import React, { useEffect } from "react";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { usePathname, useRouter } from "next/navigation";
import { getArea, canAccessArea, getHomePath } from "../lib/roles";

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
  "/blog",
  "/careers",
];

function AppContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  const isPublic =
    pathname === "/" ||
    PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const area = getArea(pathname);
  const allowed = !!user && canAccessArea(user.role, area);

  useEffect(() => {
    if (loading || isPublic) return;
    if (!user) router.replace("/onboarding");
    else if (!allowed) router.replace(getHomePath(user.role));
  }, [loading, user, isPublic, allowed, router]);

  if (isPublic) {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }
  if (loading || !user || !allowed) {
    return <div className="min-h-screen bg-slate-50" />;
  }
  if (area !== "internal") return <>{children}</>;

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

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AppContent>{children}</AppContent>
    </AuthProvider>
  );
}
