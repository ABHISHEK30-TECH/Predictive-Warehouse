"use client";

import React from "react";
import { LayoutDashboard, LifeBuoy, Building2 } from "lucide-react";
import { PanelShell, NavItem } from "../../components/PanelShell";

const NAV: NavItem[] = [
  { href: "/customer", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/customer/support-requests",
    label: "Support requests",
    icon: LifeBuoy,
  },
  { href: "/customer/profile", label: "Company profile", icon: Building2 },
];

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PanelShell
      panelName="Customer Portal"
      panelSubtitle="Your company account"
      nav={NAV}
      accountHref="/customer/account"
    >
      {children}
    </PanelShell>
  );
}
