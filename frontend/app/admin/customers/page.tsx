"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { ChevronDown, ChevronUp } from "lucide-react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import {
  CustomerCompany,
  CustomerStatus,
  TempCredentials,
} from "../../../types";
import {
  Badge,
  Tone,
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  EmptyState,
  CredentialsModal,
  buttonClass,
} from "../../../components/ui";

const STATUS_TONE: Record<CustomerStatus, Tone> = {
  new: "blue",
  contacted: "amber",
  active: "green",
  suspended: "red",
};

const FILTERS: { label: string; value: "" | CustomerStatus }[] = [
  { label: "All", value: "" },
  { label: "New", value: "new" },
  { label: "Contacted", value: "contacted" },
  { label: "Active", value: "active" },
  { label: "Suspended", value: "suspended" },
];

export default function AdminCustomersPage() {
  const [status, setStatus] = useState<"" | CustomerStatus>("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<{
    title: string;
    creds: TempCredentials;
  } | null>(null);

  const { data, loading, error, reload } = useFetch<{
    data: CustomerCompany[];
  }>("/admin/customers", status ? { status } : undefined);
  const customers = data?.data ?? [];

  const run = async (id: string, action: () => Promise<void>) => {
    setBusyId(id);
    setActionError(null);
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const changeStatus = (
    c: CustomerCompany,
    next: "contacted" | "suspended" | "active",
  ) => {
    if (
      next === "suspended" &&
      !window.confirm(
        `Suspend ${c.companyName}? Their login will stop working immediately.`,
      )
    ) {
      return;
    }
    run(c._id, async () => {
      await api.patch(`/admin/customers/${c._id}/status`, { status: next });
    });
  };

  const activate = (c: CustomerCompany) =>
    run(c._id, async () => {
      const res = await api.post(`/admin/customers/${c._id}/activate`);
      setCredentials({
        title: `Login created for ${c.companyName}`,
        creds: res.data.data.credentials as TempCredentials,
      });
    });

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Companies that asked to use the platform. Activate a request to create the customer's login."
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => setStatus(f.value)}
            className={buttonClass(
              status === f.value ? "primary" : "secondary",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {actionError && <ErrorBanner message={actionError} />}
      {loading && !data && <LoadingBlock />}
      {data && customers.length === 0 && (
        <EmptyState text="No customers found for this filter." />
      )}

      <div className="space-y-3">
        {customers.map((c) => {
          const open = expandedId === c._id;
          const busy = busyId === c._id;
          const login = typeof c.userId === "object" ? c.userId : null;

          return (
            <div
              key={c._id}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      {c.companyName}
                    </h2>
                    <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>
                    {login && <Badge tone="slate">has login</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {c.fullName} · {c.email}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {c.status === "new" && (
                    <button
                      type="button"
                      className={buttonClass()}
                      disabled={busy}
                      onClick={() => changeStatus(c, "contacted")}
                    >
                      Mark contacted
                    </button>
                  )}
                  {c.status !== "active" && !c.userId && (
                    <button
                      type="button"
                      className={buttonClass("primary")}
                      disabled={busy}
                      onClick={() => activate(c)}
                    >
                      Activate & create login
                    </button>
                  )}
                  {c.status === "active" && (
                    <button
                      type="button"
                      className={buttonClass("danger")}
                      disabled={busy}
                      onClick={() => changeStatus(c, "suspended")}
                    >
                      Suspend
                    </button>
                  )}
                  {c.status === "suspended" && c.userId && (
                    <button
                      type="button"
                      className={buttonClass()}
                      disabled={busy}
                      onClick={() => changeStatus(c, "active")}
                    >
                      Reactivate
                    </button>
                  )}
                  <button
                    type="button"
                    className={buttonClass()}
                    onClick={() => setExpandedId(open ? null : c._id)}
                    aria-label="Show details"
                  >
                    {open ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {open && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 mt-4 pt-4 border-t border-slate-100 text-xs">
                  <Detail label="Industry" value={c.industry} />
                  <Detail label="Country" value={c.country} />
                  <Detail label="Warehouses" value={String(c.warehouses)} />
                  <Detail label="SKU range" value={c.skuCount} />
                  <Detail label="Reorder policy" value={c.reorderPolicy} />
                  <Detail label="Contact job title" value={c.role} />
                  <Detail label="Phone" value={c.phone || "-"} />
                  <Detail
                    label="Request sent"
                    value={format(new Date(c.createdAt), "dd MMM yyyy")}
                  />
                  <Detail
                    label="Login"
                    value={
                      login ? `${login.email} (${login.status})` : "None yet"
                    }
                  />
                </dl>
              )}
            </div>
          );
        })}
      </div>

      {credentials && (
        <CredentialsModal
          title={credentials.title}
          credentials={credentials.creds}
          onClose={() => setCredentials(null)}
        />
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className="text-slate-800 mt-0.5 break-words">{value}</dd>
    </div>
  );
}
