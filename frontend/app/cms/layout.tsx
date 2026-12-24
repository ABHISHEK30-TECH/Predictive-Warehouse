"use client";

import React from "react";
import {
  LayoutDashboard,
  Settings,
  ArrowLeft,
  FileText,
  Package,
  Users,
  MessageSquare,
  HelpCircle,
  Inbox,
  Newspaper,
  Briefcase, // NEW (careers)
  UserCheck, // NEW (careers)
} from "lucide-react";
import { PanelShell, NavItem } from "../../components/PanelShell";
import { useAuth } from "../../context/AuthContext";

export default function CmsLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const role = user?.role;

  const nav: NavItem[] = [
    { href: "/cms", label: "Overview", icon: LayoutDashboard, exact: true },
  ];
  if (role !== "HR Manager") {
    nav.push({ href: "/cms/pages", label: "Pages", icon: FileText });
    nav.push({ href: "/cms/blog", label: "Blog", icon: Newspaper });
    nav.push({
      href: "/cms/content/services",
      label: "Services",
      icon: Package,
    });
    nav.push({ href: "/cms/content/clients", label: "Clients", icon: Users });
    nav.push({
      href: "/cms/content/testimonials",
      label: "Testimonials",
      icon: MessageSquare,
    });
    nav.push({ href: "/cms/enquiries", label: "Enquiries", icon: Inbox });
    nav.push({ href: "/cms/content/faqs", label: "FAQs", icon: HelpCircle });
    nav.push({ href: "/cms/settings", label: "Site settings", icon: Settings });
  }
  // NEW (careers)
  if (role === "Super Admin" || role === "HR Manager") {
    nav.push({ href: "/cms/jobs", label: "Jobs", icon: Briefcase });
    nav.push({
      href: "/cms/applications",
      label: "Applications",
      icon: UserCheck,
    });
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
