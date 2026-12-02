"use client";

import React from "react";
import { LayoutDashboard, ClipboardList, Building2 } from "lucide-react";
import { PanelShell, NavItem } from "../../components/PanelShell";

const NAV: NavItem[] = [
  { href: "/vendor", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/vendor/purchase-orders",
    label: "Purchase orders",
    icon: ClipboardList,
  },
  { href: "/vendor/profile", label: "Company profile", icon: Building2 },
];

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PanelShell
      panelName="Vendor Portal"
      panelSubtitle="Manage your purchase orders"
      nav={NAV}
      accountHref="/vendor/account"
    >
      {children}
    </PanelShell>
  );
}
