"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useFetch } from "../../../hooks/useFetch";
import { Pagination, VendorOrder } from "../../../types";
import { formatDate, formatMoney } from "../../../lib/format";
import {
  SupplierStatusBadge,
  warehouseStatusLabel,
} from "../../../components/VendorBadges";
import {
  EmptyState,
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  Pager,
  buttonClass,
} from "../../../components/ui";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Awaiting my reply", value: "PENDING" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Rejected", value: "REJECTED" },
];

function OrdersList() {
  const searchParams = useSearchParams();
  const initial = searchParams.get("status") ?? "";

  const [status, setStatus] = useState(
    FILTERS.some((f) => f.value === initial) ? initial : "",
  );
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useFetch<{
    data: VendorOrder[];
    pagination: Pagination;
  }>("/vendor/purchase-orders", {
    supplierStatus: status || undefined,
    search: search || undefined,
    page,
    limit: 15,
  });
  const orders = data?.data ?? [];

  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Purchase orders"
        subtitle="Orders that the warehouse sent to you. Open an order to reply."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => changeStatus(f.value)}
              className={buttonClass(
                status === f.value ? "primary" : "secondary",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <form onSubmit={submitSearch} className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by PO number"
            className="pl-9 pr-3 py-2 w-56 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </form>
      </div>

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock />}
      {data && orders.length === 0 && (
        <EmptyState text="No purchase orders found for this filter." />
      )}

      {orders.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-wide text-slate-400 border-b border-slate-100">
                <th className="px-4 py-3 font-semibold">Order</th>
                <th className="px-4 py-3 font-semibold">Sent</th>
                <th className="px-4 py-3 font-semibold">Items</th>
                <th className="px-4 py-3 font-semibold text-right">Total</th>
                <th className="px-4 py-3 font-semibold">Expected delivery</th>
                <th className="px-4 py-3 font-semibold">My reply</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/vendor/purchase-orders/${o._id}`}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      {o.purchaseOrderNumber}
                    </Link>
                    <div className="text-[10px] text-slate-400">
                      {warehouseStatusLabel(o.status)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(o.submittedAt)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{o.items.length}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800">
                    {formatMoney(o.totalAmount)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(o.expectedDeliveryDate)}
                  </td>
                  <td className="px-4 py-3">
                    <SupplierStatusBadge status={o.supplierStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pager pagination={data?.pagination} onPage={setPage} />
    </div>
  );
}

// useSearchParams must be inside a Suspense boundary, or "next build" fails
export default function VendorOrdersPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <OrdersList />
    </Suspense>
  );
}
