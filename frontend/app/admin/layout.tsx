"use client";

import React from "react";
import {
  LayoutDashboard,
  Building2,
  Store,
  Users,
  LifeBuoy,
  Boxes,
  Globe,
} from "lucide-react";
import { PanelShell, NavItem } from "../../components/PanelShell";

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/customers", label: "Customers", icon: Building2 },
  { href: "/admin/vendors", label: "Vendors", icon: Store },
  { href: "/admin/users", label: "Users", icon: Users },
  {
    href: "/admin/support-requests",
    label: "Support requests",
    icon: LifeBuoy,
  },
  { href: "/cms", label: "Website (CMS)", icon: Globe }, // NEW
  { href: "/dashboard", label: "Warehouse operations", icon: Boxes },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PanelShell
      panelName="Super Admin"
      panelSubtitle="Platform administration"
      nav={NAV}
      accountHref="/admin/account"
    >
      {children}
    </PanelShell>
  );
}
