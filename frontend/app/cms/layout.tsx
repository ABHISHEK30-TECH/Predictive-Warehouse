"use client";

import React from "react";
import { LayoutDashboard, Settings, ArrowLeft } from "lucide-react";
import { PanelShell, NavItem } from "../../components/PanelShell";
import { useAuth } from "../../context/AuthContext";

export default function CmsLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const role = user?.role;

  const nav: NavItem[] = [
    { href: "/cms", label: "Overview", icon: LayoutDashboard, exact: true },
  ];
  if (role !== "HR Manager") {
    nav.push({ href: "/cms/settings", label: "Site settings", icon: Settings });
  }
  if (role === "Super Admin" || role === "Admin") {
    nav.push({ href: "/admin", label: "Back to admin", icon: ArrowLeft });
  }

  return (
    <PanelShell
      panelName="Website"
      panelSubtitle="Website content management"
      nav={nav}
      accountHref="/cms/account"
    >
      {children}
    </PanelShell>
  );
}
