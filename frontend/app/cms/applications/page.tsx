"use client";

import React, { useState } from "react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import {
  Badge,
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  EmptyState,
  buttonClass,
} from "../../../components/ui";

type Application = {
  _id: string;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "new" | "reviewed";
  createdAt: string;
};

export default function ApplicationsPage() {
  const { data, loading, error, reload } = useFetch<{ data: Application[] }>(
    "/cms/applications",
  );
  const [problem, setProblem] = useState("");

  const run = async (action: () => Promise<unknown>) => {
    setProblem("");
    try {
      await action();
      reload();
    } catch (err) {
      setProblem(getErrorMessage(err, "Something went wrong."));
    }
  };

  const openResume = async (id: string) => {
    setProblem("");
    // Open the tab first, or the browser may block it
    const tab = window.open("", "_blank");
    try {
      const res = await api.get(`/cms/applications/${id}/resume`);
      if (tab) {
        tab.opener = null;
        tab.location.href = res.data.data.url;
      }
    } catch (err) {
      tab?.close();
      setProblem(getErrorMessage(err, "Could not open the resume."));
    }
  };

  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  const list = data?.data || [];

  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader
        title="Applications"
        subtitle="Personal data. Applications older than 6 months are removed."
      />
      {problem && <ErrorBanner message={problem} />}
      {list.length === 0 ? (
        <EmptyState text="No applications yet." />
      ) : (
        list.map((a) => (
          <div
            key={a._id}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold">{a.name}</p>
              <Badge tone={a.status === "new" ? "amber" : "green"}>
                {a.status === "new" ? "New" : "Reviewed"}
              </Badge>
            </div>
            <p className="text-sm text-slate-600">
              {a.jobTitle} · {new Date(a.createdAt).toLocaleDateString()}
            </p>
            <p className="text-sm text-slate-600">
              {a.email} · {a.phone}
            </p>
            {a.message && (
              <p className="mt-2 whitespace-pre-wrap text-sm">{a.message}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass("primary")}
                onClick={() => openResume(a._id)}
              >
                Open resume
              </button>
              <button
                type="button"
                className={buttonClass("secondary")}
                onClick={() =>
                  run(() =>
                    api.put(`/cms/applications/${a._id}`, {
                      status: a.status === "new" ? "reviewed" : "new",
                    }),
                  )
                }
              >
                Mark {a.status === "new" ? "reviewed" : "new"}
              </button>
              <button
                type="button"
                className={buttonClass("danger")}
                onClick={() => {
                  if (window.confirm("Delete this application and its resume?"))
                    run(() => api.delete(`/cms/applications/${a._id}`));
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
