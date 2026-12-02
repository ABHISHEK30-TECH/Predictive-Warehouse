"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import { AdminSupportRequest, Pagination, SupportStatus } from "../../../types";
import { formatDate } from "../../../lib/format";
import {
  SUPPORT_STATUS_LABEL,
  SupportStatusBadge,
} from "../../../components/SupportBadges";
import {
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  Pager,
  buttonClass,
} from "../../../components/ui";

const FILTERS: { label: string; value: "" | SupportStatus }[] = [
  { label: "All", value: "" },
  { label: SUPPORT_STATUS_LABEL.open, value: "open" },
  { label: SUPPORT_STATUS_LABEL.in_progress, value: "in_progress" },
  { label: SUPPORT_STATUS_LABEL.resolved, value: "resolved" },
];

const inputClass =
  "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white";

export default function AdminSupportRequestsPage() {
  const [status, setStatus] = useState<"" | SupportStatus>("");
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useFetch<{
    data: AdminSupportRequest[];
    pagination: Pagination;
  }>("/admin/support-requests", {
    status: status || undefined,
    page,
    limit: 15,
  });
  const items = data?.data ?? [];

  const changeStatus = (value: "" | SupportStatus) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Support requests"
        subtitle="Messages from customers. Write a reply and set the status. The customer sees both in the Customer Portal."
      />

      <div className="flex flex-wrap gap-2 mb-4">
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

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock />}
      {data && items.length === 0 && (
        <EmptyState text="No support requests for this filter." />
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <SupportItem key={item._id} item={item} onChanged={reload} />
        ))}
      </div>

      <Pager pagination={data?.pagination} onPage={setPage} />
    </div>
  );
}

function SupportItem({
  item,
  onChanged,
}: {
  item: AdminSupportRequest;
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState(item.adminResponse ?? "");
  const [status, setStatus] = useState<SupportStatus>(item.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const needsReply = !item.adminResponse && item.status !== "resolved";
  const company = item.customerId?.companyName ?? "Unknown company";

  const save = async (nextStatus: SupportStatus) => {
    setError(null);
    setSaved(false);

    // Send only what changed (the backend needs a status, a reply, or both)
    const body: { status?: SupportStatus; response?: string } = {};
    if (nextStatus !== item.status) body.status = nextStatus;
    const text = reply.trim();
    if (text && text !== (item.adminResponse ?? "")) body.response = text;

    if (Object.keys(body).length === 0) {
      setError("Nothing to save. Change the status or write a reply.");
      return;
    }

    setSaving(true);
    try {
      await api.patch(`/admin/support-requests/${item._id}`, body);
      setStatus(nextStatus);
      setSaved(true);
      onChanged();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <button
        type="button"
        className="w-full flex flex-wrap items-start justify-between gap-3 text-left"
        onClick={() => setOpen(!open)}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              {item.subject}
            </h2>
            <SupportStatusBadge status={item.status} />
            {needsReply && <Badge tone="amber">needs a reply</Badge>}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {company} · {item.createdBy?.name ?? "Unknown sender"} ·{" "}
            {item.category} · {formatDate(item.createdAt)}
          </p>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 text-xs">
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400 mb-1">
              Message from {item.createdBy?.name ?? "the customer"} (
              {item.createdBy?.email ?? item.customerId?.email})
            </div>
            <p className="text-slate-800 whitespace-pre-wrap break-words">
              {item.message}
            </p>
          </div>

          {error && <ErrorBanner message={error} />}
          {saved && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Saved. The customer can see the update.</span>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Your reply
              {item.respondedAt
                ? ` (last sent ${formatDate(item.respondedAt)})`
                : ""}
            </label>
            <textarea
              rows={4}
              maxLength={2000}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SupportStatus)}
                className={inputClass}
              >
                <option value="open">{SUPPORT_STATUS_LABEL.open}</option>
                <option value="in_progress">
                  {SUPPORT_STATUS_LABEL.in_progress}
                </option>
                <option value="resolved">
                  {SUPPORT_STATUS_LABEL.resolved}
                </option>
              </select>
            </div>
            <button
              type="button"
              disabled={saving}
              className={buttonClass("primary")}
              onClick={() => save(status)}
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              disabled={saving || item.status === "resolved"}
              className={buttonClass()}
              onClick={() => {
                setStatus("resolved");
                save("resolved");
              }}
            >
              Save & mark resolved
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
