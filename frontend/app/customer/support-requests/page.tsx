"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import {
  Pagination,
  SupportCategory,
  SupportRequest,
  SupportStatus,
} from "../../../types";
import { formatDate } from "../../../lib/format";
import {
  SUPPORT_CATEGORIES,
  SUPPORT_STATUS_LABEL,
  SupportStatusBadge,
} from "../../../components/SupportBadges";
import {
  EmptyState,
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  Pager,
  buttonClass,
} from "../../../components/ui";

const inputClass =
  "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white";

const FILTERS: { label: string; value: "" | SupportStatus }[] = [
  { label: "All", value: "" },
  { label: SUPPORT_STATUS_LABEL.open, value: "open" },
  { label: SUPPORT_STATUS_LABEL.in_progress, value: "in_progress" },
  { label: SUPPORT_STATUS_LABEL.resolved, value: "resolved" },
];

export default function CustomerSupportPage() {
  const [status, setStatus] = useState<"" | SupportStatus>("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<SupportCategory>("General");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, loading, error, reload } = useFetch<{
    data: SupportRequest[];
    pagination: Pagination;
  }>("/customer/support-requests", {
    status: status || undefined,
    page,
    limit: 15,
  });
  const items = data?.data ?? [];

  const changeStatus = (value: "" | SupportStatus) => {
    setStatus(value);
    setPage(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setNotice(null);

    if (subject.trim().length < 3) {
      setFormError("The subject must have at least 3 characters.");
      return;
    }
    if (message.trim().length < 10) {
      setFormError("The message must have at least 10 characters.");
      return;
    }

    setSending(true);
    try {
      await api.post("/customer/support-requests", {
        subject: subject.trim(),
        message: message.trim(),
        category,
      });
      setSubject("");
      setMessage("");
      setCategory("General");
      setShowForm(false);
      setNotice("Your request was sent. The support team will reply here.");
      setStatus("");
      setPage(1);
      reload();
    } catch (err) {
      setFormError(getErrorMessage(err)); // for example the limit of 10 unresolved requests
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Support requests"
        subtitle="Send a question to the support team and read their replies here."
        action={
          !showForm && (
            <button
              type="button"
              className={buttonClass("primary")}
              onClick={() => {
                setShowForm(true);
                setNotice(null);
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> New request
              </span>
            </button>
          )
        }
      />

      {notice && (
        <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 space-y-4 max-w-2xl"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            New support request
          </h2>

          {formError && <ErrorBanner message={formError} />}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Subject
              </label>
              <input
                type="text"
                maxLength={150}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SupportCategory)}
                className={inputClass}
              >
                {SUPPORT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Message
            </label>
            <textarea
              rows={5}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={inputClass}
            />
            <p className="text-[10px] text-slate-400 mt-1">
              {message.length} / 2000
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={sending}
              className={buttonClass("primary")}
            >
              {sending ? "Sending..." : "Send request"}
            </button>
            <button
              type="button"
              disabled={sending}
              className={buttonClass()}
              onClick={() => {
                setShowForm(false);
                setFormError(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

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
        <EmptyState text="No support requests yet. Use New request to contact the support team." />
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const open = expandedId === item._id;
          return (
            <div
              key={item._id}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              <button
                type="button"
                className="w-full flex flex-wrap items-start justify-between gap-3 text-left"
                onClick={() => setExpandedId(open ? null : item._id)}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      {item.subject}
                    </h2>
                    <SupportStatusBadge status={item.status} />
                    {item.adminResponse && (
                      <span className="text-[10px] font-semibold text-emerald-600">
                        Reply received
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {item.category} · sent {formatDate(item.createdAt)}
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
                      Your message
                    </div>
                    <p className="text-slate-800 whitespace-pre-wrap break-words">
                      {item.message}
                    </p>
                  </div>
                  {item.adminResponse ? (
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                      <div className="text-[10px] uppercase tracking-wide text-blue-500 mb-1">
                        Reply from support · {formatDate(item.respondedAt)}
                      </div>
                      <p className="text-slate-800 whitespace-pre-wrap break-words">
                        {item.adminResponse}
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-400">
                      No reply yet. We will answer as soon as possible.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Pager pagination={data?.pagination} onPage={setPage} />
    </div>
  );
}
