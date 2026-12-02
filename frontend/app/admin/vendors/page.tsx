"use client";

import React, { useState } from "react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import { Supplier, TempCredentials } from "../../../types";
import {
  Badge,
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  EmptyState,
  CredentialsModal,
  buttonClass,
} from "../../../components/ui";

type Filter = "all" | "pending" | "suspended";

const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Waiting for approval", value: "pending" },
  { label: "Suspended", value: "suspended" },
];

export default function AdminVendorsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<{
    title: string;
    creds: TempCredentials;
  } | null>(null);

  const params =
    filter === "pending"
      ? { approved: "false" }
      : filter === "suspended"
        ? { active: "false" }
        : undefined;
  const { data, loading, error, reload } = useFetch<{ data: Supplier[] }>(
    "/admin/vendors",
    params,
  );
  const vendors = data?.data ?? [];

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

  const approve = (v: Supplier) =>
    run(v._id, async () => {
      await api.patch(`/admin/vendors/${v._id}/approve`);
    });

  const suspend = (v: Supplier) => {
    if (
      !window.confirm(
        `Suspend ${v.name}? Their login stops working and no new orders can be sent to them.`,
      )
    )
      return;
    run(v._id, async () => {
      await api.patch(`/admin/vendors/${v._id}/suspend`);
    });
  };

  const reactivate = (v: Supplier) =>
    run(v._id, async () => {
      await api.patch(`/admin/vendors/${v._id}/reactivate`);
    });

  const createLogin = (v: Supplier) => {
    if (
      !window.confirm(
        `Create a vendor login for ${v.name} with the email ${v.email}?`,
      )
    )
      return;
    run(v._id, async () => {
      const res = await api.post(`/admin/vendors/${v._id}/login`);
      setCredentials({
        title: `Login created for ${v.name}`,
        creds: res.data.data.credentials as TempCredentials,
      });
    });
  };

  return (
    <div>
      <PageHeader
        title="Vendors"
        subtitle="Suppliers of the warehouse. Approve a vendor, then create the login they use in the Vendor Portal."
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={buttonClass(
              filter === f.value ? "primary" : "secondary",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {actionError && <ErrorBanner message={actionError} />}
      {loading && !data && <LoadingBlock />}
      {data && vendors.length === 0 && (
        <EmptyState text="No vendors found for this filter." />
      )}

      <div className="space-y-3">
        {vendors.map((v) => {
          const busy = busyId === v._id;
          const login = typeof v.userId === "object" ? v.userId : null;
          const hasLogin = !!v.userId;

          return (
            <div
              key={v._id}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      {v.name}
                    </h2>
                    <Badge tone={v.approved ? "green" : "amber"}>
                      {v.approved ? "approved" : "waiting for approval"}
                    </Badge>
                    {!v.active && <Badge tone="red">suspended</Badge>}
                    <Badge tone={hasLogin ? "blue" : "slate"}>
                      {hasLogin ? "has login" : "no login"}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {v.email} · {v.phone}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Lead time {v.leadTimeDays} days · Reliability{" "}
                    {v.reliabilityScore}% · Rating {v.rating}
                  </p>
                  {v.supportedCategories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {v.supportedCategories.map((cat) => (
                        <span
                          key={cat}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px]"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}
                  {login && (
                    <p className="text-[11px] text-slate-400 mt-2">
                      Login: {login.email} ({login.status})
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {!v.approved && (
                    <button
                      type="button"
                      className={buttonClass("primary")}
                      disabled={busy}
                      onClick={() => approve(v)}
                    >
                      Approve
                    </button>
                  )}
                  {v.approved && v.active && !hasLogin && (
                    <button
                      type="button"
                      className={buttonClass("primary")}
                      disabled={busy}
                      onClick={() => createLogin(v)}
                    >
                      Create login
                    </button>
                  )}
                  {v.active && (
                    <button
                      type="button"
                      className={buttonClass("danger")}
                      disabled={busy}
                      onClick={() => suspend(v)}
                    >
                      Suspend
                    </button>
                  )}
                  {!v.active && (
                    <button
                      type="button"
                      className={buttonClass()}
                      disabled={busy}
                      onClick={() => reactivate(v)}
                    >
                      Reactivate
                    </button>
                  )}
                </div>
              </div>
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
