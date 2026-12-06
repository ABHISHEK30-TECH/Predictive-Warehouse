"use client";

import {
  Building2,
  ClipboardList,
  Hourglass,
  PauseCircle,
  PhoneCall,
  Store,
  UserPlus,
  UserCheck,
} from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { AdminOverview } from "../../types";
import {
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  StatCard,
} from "../../components/ui";

export default function AdminOverviewPage() {
  const { data, loading, error, reload } = useFetch<{ data: AdminOverview }>(
    "/admin/overview",
  );
  const overview = data?.data;

  return (
    <div>
      <PageHeader
        title="Admin overview"
        subtitle="Customers, vendors and accounts at a glance."
      />

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !overview && <LoadingBlock />}

      {overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <StatCard
              label="Accounts waiting for approval"
              value={overview.pendingUsers ?? 0}
              icon={UserCheck}
              tone={(overview.pendingUsers ?? 0) > 0 ? "amber" : "slate"}
              href="/admin/users?status=Pending"
            />
            <StatCard
              label="New customer requests"
              value={overview.customers.newRequests}
              icon={UserPlus}
              tone={overview.customers.newRequests > 0 ? "amber" : "slate"}
              href="/admin/customers"
            />
            <StatCard
              label="Customers contacted"
              value={overview.customers.contacted}
              icon={PhoneCall}
              tone="blue"
              href="/admin/customers"
            />
            <StatCard
              label="Active customers"
              value={overview.customers.active}
              icon={Building2}
              tone="green"
              href="/admin/customers"
            />
            <StatCard
              label="Vendors waiting for approval"
              value={overview.vendors.pendingApproval}
              icon={Hourglass}
              tone={overview.vendors.pendingApproval > 0 ? "amber" : "slate"}
              href="/admin/vendors"
            />
            <StatCard
              label="Active vendors"
              value={overview.vendors.approvedAndActive}
              icon={Store}
              tone="green"
              href="/admin/vendors"
            />
            <StatCard
              label="Suspended vendors"
              value={overview.vendors.suspended}
              icon={PauseCircle}
              tone={overview.vendors.suspended > 0 ? "red" : "slate"}
              href="/admin/vendors"
            />
            <StatCard
              label="Orders waiting for a vendor reply"
              value={overview.ordersAwaitingVendor}
              icon={ClipboardList}
              tone="blue"
              href="/purchase-orders"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 max-w-md">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Accounts by role
            </h2>
            <ul className="divide-y divide-slate-100">
              {overview.usersByRole.map((r) => (
                <li key={r.role} className="flex justify-between py-2 text-xs">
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
