"use client";

import Link from "next/link"; // NEW
import {
  Building2,
  ClipboardList,
  Hourglass,
  LucideIcon,
  PauseCircle,
  PhoneCall,
  Store,
  UserPlus,
  UserCheck,
} from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { AdminOverview } from "../../types";
import { ErrorBanner, LoadingBlock, PageHeader } from "../../components/ui";

type Card = [label: string, value: number, icon: LucideIcon, href: string];

// NEW: cards in the Design A style
function Cards({ items, urgent = false }: { items: Card[]; urgent?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(([label, value, Icon, href]) => {
        const alert = urgent && value > 0;
        return (
          <Link
            key={label}
            href={href}
            className={`rounded-[10px] border-t-4 bg-white p-5 shadow-sm transition hover:shadow-md ${
              alert
                ? "border-amber-600"
                : urgent
                  ? "border-slate-300"
                  : "border-ocean-600"
            }`}
          >
            <span
              className={`mb-3 flex h-11 w-11 items-center justify-center rounded-[10px] ${
                alert
                  ? "bg-amber-50 text-amber-700"
                  : "bg-ocean-50 text-ocean-700"
              }`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span className="block text-3xl font-extrabold text-ocean-900">
              {value}
            </span>
            <span className="mt-1 block text-sm text-slate-600">{label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export default function AdminOverviewPage() {
  const { data, loading, error, reload } = useFetch<{ data: AdminOverview }>(
    "/admin/overview",
  );
  const o = data?.data;

  return (
    <div>
      <PageHeader
        title="Admin overview"
        subtitle="Customers, vendors and accounts at a glance."
      />

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !o && <LoadingBlock />}

      {o && (
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-ocean-900">Needs attention</h2>
          <Cards
            urgent
            items={[
              [
                "New customer requests",
                o.customers.newRequests,
                UserPlus,
                "/admin/customers",
              ],
              [
                "Vendors waiting for approval",
                o.vendors.pendingApproval,
                Hourglass,
                "/admin/vendors",
              ],
              [
                "Accounts waiting for approval",
                o.pendingUsers ?? 0,
                UserCheck,
                "/admin/users?status=Pending",
              ],
              [
                "Orders waiting for a vendor reply",
                o.ordersAwaitingVendor,
                ClipboardList,
                "/purchase-orders",
              ],
            ]}
          />

          <h2 className="text-lg font-bold text-ocean-900">Your business</h2>
          <Cards
            items={[
              [
                "Active customers",
                o.customers.active,
                Building2,
                "/admin/customers",
              ],
              [
                "Active vendors",
                o.vendors.approvedAndActive,
                Store,
                "/admin/vendors",
              ],
              [
                "Customers contacted",
                o.customers.contacted,
                PhoneCall,
                "/admin/customers",
              ],
              [
                "Suspended vendors",
                o.vendors.suspended,
                PauseCircle,
                "/admin/vendors",
              ],
            ]}
          />

          <div className="max-w-md rounded-[10px] bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-ocean-900">
              Accounts by role
            </h2>
            <ul className="divide-y divide-slate-100">
              {o.usersByRole.map((r) => (
                <li key={r.role} className="flex justify-between py-2 text-sm">
                  <span className="text-slate-600">{r.role}</span>
                  <span className="font-semibold text-slate-900">
                    {r.count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
