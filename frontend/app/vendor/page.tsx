"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Hourglass,
  Truck,
  XCircle,
} from "lucide-react";
import { useFetch } from "../../hooks/useFetch";
import { VendorOverview } from "../../types";
import {
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  StatCard,
  buttonClass,
} from "../../components/ui";

export default function VendorOverviewPage() {
  const { data, loading, error, reload } = useFetch<{ data: VendorOverview }>(
    "/vendor/overview",
  );
  const overview = data?.data;

  return (
    <div>
      <PageHeader
        title="Overview"
        subtitle="Your purchase orders from the warehouse at a glance."
      />

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !overview && <LoadingBlock />}

      {overview && (
        <div className="space-y-6">
          {overview.awaitingResponse > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
              <p className="text-xs text-amber-800">
                You have <strong>{overview.awaitingResponse}</strong> purchase
                order
                {overview.awaitingResponse === 1 ? "" : "s"} waiting for your
                reply.
              </p>
              <Link
                href="/vendor/purchase-orders?status=PENDING"
                className={buttonClass("primary")}
              >
                Review now
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <StatCard
              label="Awaiting my reply"
              value={overview.awaitingResponse}
              icon={Hourglass}
              tone={overview.awaitingResponse > 0 ? "amber" : "slate"}
              href="/vendor/purchase-orders?status=PENDING"
            />
            <StatCard
              label="Accepted, ready to ship"
              value={overview.toShip}
              icon={ClipboardCheck}
              tone="blue"
              href="/vendor/purchase-orders?status=ACCEPTED"
            />
            <StatCard
              label="Shipped, on the way"
              value={overview.inTransit}
              icon={Truck}
              tone="green"
              href="/vendor/purchase-orders?status=SHIPPED"
            />
            <StatCard
              label="Rejected by me"
              value={overview.rejected}
              icon={XCircle}
              tone={overview.rejected > 0 ? "red" : "slate"}
              href="/vendor/purchase-orders?status=REJECTED"
            />
            <StatCard
              label="Received by the warehouse"
              value={overview.received}
              icon={CheckCircle2}
              tone="green"
              href="/vendor/purchase-orders"
            />
          </div>
        </div>
      )}
    </div>
  );
}
