"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LucideIcon, LogOut, Menu, X, Package, KeyRound } from "lucide-react";
import clsx from "clsx";
import { useAuth } from "../context/AuthContext";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean; // true: highlighted only on this exact URL
}

interface PanelShellProps {
  panelName: string;
  panelSubtitle: string;
  nav: NavItem[];
  accountHref: string;
  children: React.ReactNode;
}

export function PanelShell({
  panelName,
  panelSubtitle,
  nav,
  accountHref,
  children,
}: PanelShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const isActive = (item: NavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(item.href + "/");

  const linkClass = (active: boolean) =>
    clsx(
      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition",
      active
        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
        : "text-slate-300 hover:bg-slate-800 hover:text-white",
    );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Dark overlay behind the menu on small screens */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-slate-900 transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white leading-tight">
                {panelName}
              </div>
              <div className="text-[10px] text-slate-400">
                Warehouse Intel Agent
              </div>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={linkClass(isActive(item))}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-slate-800 space-y-1">
          <Link
            href={accountHref}
            onClick={() => setOpen(false)}
            className={linkClass(pathname === accountHref)}
          >
            <KeyRound className="w-4 h-4" />
            <span>Account & password</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className={clsx(linkClass(false), "w-full")}
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="lg:pl-64 flex flex-col min-h-screen min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <button
            type="button"
            className="lg:hidden text-slate-600"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block text-xs text-slate-500">
            {panelSubtitle}
          </div>
          <div className="text-right ml-auto">
            <div className="text-xs font-semibold text-slate-800">
              {user?.name}
            </div>
            <div className="text-[10px] text-slate-500">{user?.role}</div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
