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

const blank = {
  title: "",
  department: "",
  location: "",
  type: "Full-time",
  description: "",
  closingDate: "",
  isOpen: false,
};
type Job = typeof blank & { id: string };

const input =
  "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm";

export default function JobsPage() {
  const { data, loading, error, reload } = useFetch<{ data: Job[] }>(
    "/cms/jobs",
  );
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof blank, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const reset = () => {
    setForm(blank);
    setEditId("");
    setProblem("");
  };

  const save = async () => {
    setBusy(true);
    setProblem("");
    try {
      if (editId) await api.put(`/cms/jobs/${editId}`, form);
      else await api.post("/cms/jobs", form);
      reset();
      reload();
    } catch (err) {
      setProblem(getErrorMessage(err, "Could not save."));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (job: Job) => {
    if (!window.confirm(`Delete "${job.title}"?`)) return;
    try {
      await api.delete(`/cms/jobs/${job.id}`);
      if (editId === job.id) reset();
      reload();
    } catch (err) {
      setProblem(getErrorMessage(err, "Could not delete."));
    }
  };

  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  const jobs = data?.data || [];

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Jobs"
        subtitle="Only open jobs appear on the website."
      />

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">{editId ? "Edit job" : "New job"}</h2>
        <input
          className={input}
          placeholder="Job title"
          maxLength={120}
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
        />
        <input
          className={input}
          placeholder="Department"
          maxLength={80}
          value={form.department}
          onChange={(e) => set("department", e.target.value)}
        />
        <input
          className={input}
          placeholder="Location"
          maxLength={100}
          value={form.location}
          onChange={(e) => set("location", e.target.value)}
        />
        <select
          className={input}
          value={form.type}
          onChange={(e) => set("type", e.target.value)}
        >
          {["Full-time", "Part-time", "Contract", "Internship"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <textarea
          className={input}
          rows={8}
          maxLength={10000}
          placeholder="Description (Markdown allowed, at least 20 characters)"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
        <label className="block text-xs text-slate-700">
          Closing date (optional)
          <input
            type="date"
            className={input + " mt-1"}
            value={form.closingDate}
            onChange={(e) => set("closingDate", e.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isOpen}
            onChange={(e) => set("isOpen", e.target.checked)}
          />
          Open for applications
        </label>
        {problem && <p className="text-sm text-rose-700">{problem}</p>}
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={save}
            className={buttonClass("primary")}
          >
            Save job
          </button>
          {editId && (
            <button
              type="button"
              onClick={reset}
              className={buttonClass("secondary")}
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {jobs.length === 0 ? (
        <EmptyState text="No jobs yet." />
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {jobs.map((job) => (
            <div key={job.id} className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1 truncate font-medium">
                {job.title}
              </span>
              <Badge tone={job.isOpen ? "green" : "slate"}>
                {job.isOpen ? "Open" : "Closed"}
              </Badge>
              <button
                type="button"
                className="text-sm text-blue-700"
                onClick={() => {
                  const { id, ...rest } = job;
                  setEditId(id);
                  setForm(rest);
                  window.scrollTo(0, 0);
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-sm text-rose-600"
                onClick={() => remove(job)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
