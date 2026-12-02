"use client";

import Link from "next/link";
import { CheckCircle2, Clock, LifeBuoy } from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { CustomerOverview } from "../../types";
import { formatDate } from "../../lib/format";
import {
  Badge,
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  StatCard,
  buttonClass,
} from "../../components/ui";

export default function CustomerOverviewPage() {
  const { data, loading, error, reload } = useFetch<{ data: CustomerOverview }>(
    "/customer/overview",
  );
  const overview = data?.data;

  return (
    <div>
      <PageHeader
        title={overview ? `Welcome, ${overview.company.fullName}` : "Overview"}
        subtitle="Your company account at a glance."
        action={
          <Link
            href="/customer/support-requests"
            className={buttonClass("primary")}
          >
            Contact support
          </Link>
        }
      />

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !overview && <LoadingBlock />}

      {overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Open requests"
              value={overview.supportRequests.open}
              icon={LifeBuoy}
              tone={overview.supportRequests.open > 0 ? "amber" : "slate"}
              href="/customer/support-requests"
            />
            <StatCard
              label="In progress"
              value={overview.supportRequests.inProgress}
              icon={Clock}
              tone="blue"
              href="/customer/support-requests"
            />
            <StatCard
              label="Resolved"
              value={overview.supportRequests.resolved}
              icon={CheckCircle2}
              tone="green"
              href="/customer/support-requests"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <h2 className="text-sm font-semibold text-slate-900">
                {overview.company.companyName}
              </h2>
              <Badge tone="green">{overview.company.status}</Badge>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
              <Item label="Industry" value={overview.company.industry} />
              <Item label="Country" value={overview.company.country} />
              <Item
                label="Warehouses"
                value={String(overview.company.warehouses)}
              />
              <Item label="SKU range" value={overview.company.skuCount} />
              <Item
                label="Reorder policy"
                value={overview.company.reorderPolicy}
              />
              <Item
                label="Active since"
                value={formatDate(overview.company.activatedAt)}
              />
            </dl>
            <Link
              href="/customer/profile"
              className="inline-block mt-4 text-xs font-semibold text-blue-600 hover:underline"
            >
              View and edit contact details
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className="text-slate-800 mt-0.5 break-words">{value}</dd>
    </div>
  );
}
