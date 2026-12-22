"use client";

import React, { useState } from "react";
import { Check, RotateCcw, Trash2, Mail } from "lucide-react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import {
  Badge,
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  buttonClass,
} from "../../../components/ui";

type Row = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "new" | "handled";
  createdAt: string;
};

export default function EnquiriesPage() {
  const { data, loading, error, reload } = useFetch<{
    data: Row[];
    newCount: number;
  }>("/cms/enquiries");
  const [filter, setFilter] = useState<"all" | "new" | "handled">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  const rows = (data?.data ?? []).filter(
    (r) => filter === "all" || r.status === filter,
  );

  const setStatus = async (r: Row, status: "new" | "handled") => {
    try {
      await api.put(`/cms/enquiries/${r.id}`, { status });
      reload();
    } catch (e) {
      setMsg(getErrorMessage(e, "Could not update the message."));
    }
  };
  const remove = async (r: Row) => {
    if (
      !window.confirm(
        `Delete the message from ${r.name}? This cannot be undone.`,
      )
    )
      return;
    try {
      await api.delete(`/cms/enquiries/${r.id}`);
      reload();
    } catch (e) {
      setMsg(getErrorMessage(e, "Could not delete the message."));
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Enquiries"
        subtitle={`Messages from the Contact page. ${data?.newCount ?? 0} new.`}
      />
      <div className="flex gap-2">
        {(["all", "new", "handled"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${filter === f ? "bg-blue-600 text-white" : "bg-white border border-slate-200"}`}
          >
            {f}
          </button>
        ))}
      </div>
      {msg && <p className="text-sm text-rose-700">{msg}</p>}

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {rows.length === 0 && (
          <p className="p-5 text-sm text-slate-500">No messages here.</p>
        )}
        {rows.map((r) => (
          <div key={r.id} className="px-5 py-3">
            <button
              type="button"
              onClick={() => setOpen(open === r.id ? null : r.id)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <div className="min-w-0">
                <div
                  className={`truncate ${r.status === "new" ? "font-semibold" : ""}`}
                >
                  {r.subject}
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  {r.name} · {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>
              <Badge tone={r.status === "new" ? "amber" : "green"}>
                {r.status === "new" ? "New" : "Handled"}
              </Badge>
            </button>
            {open === r.id && (
              <div className="mt-3 space-y-3">
                <p className="text-xs text-slate-600">
                  {r.name} · {r.email}
                  {r.phone ? ` · ${r.phone}` : ""}
                </p>
                <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm text-slate-800">
                  {r.message}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    className={buttonClass("secondary")}
                    href={`mailto:${r.email}?subject=${encodeURIComponent("Re: " + r.subject)}`}
                  >
                    <Mail className="mr-1 inline h-4 w-4" />
                    Reply by email
                  </a>
                  {r.status === "new" ? (
                    <button
                      type="button"
                      className={buttonClass("primary")}
                      onClick={() => setStatus(r, "handled")}
                    >
                      <Check className="mr-1 inline h-4 w-4" />
                      Mark handled
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={buttonClass("secondary")}
                      onClick={() => setStatus(r, "new")}
                    >
                      <RotateCcw className="mr-1 inline h-4 w-4" />
                      Mark as new
                    </button>
                  )}
                  <button
                    type="button"
                    className={buttonClass("danger")}
                    onClick={() => remove(r)}
                  >
                    <Trash2 className="mr-1 inline h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
