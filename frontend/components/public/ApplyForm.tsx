"use client";

import React, { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const input = "w-full rounded-lg border border-slate-300 px-3 py-2";

export function ApplyForm({ jobId }: { jobId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    const file = data.get("resume") as File;
    if (file.size > 4 * 1024 * 1024) {
      setError("The resume must be 4 MB or smaller.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`${API}/public/careers/apply`, {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Could not send your application.");
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <p className="rounded-lg bg-green-50 p-4 text-green-800">
        Thank you. We have received your application.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input type="hidden" name="jobId" value={jobId} />
      {/* Honeypot: hidden from real people */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />
      <input
        name="name"
        required
        minLength={2}
        placeholder="Full name"
        className={input}
      />
      <input
        name="email"
        type="email"
        required
        placeholder="Email"
        className={input}
      />
      <input
        name="phone"
        type="tel"
        required
        placeholder="Phone"
        className={input}
      />
      <textarea
        name="message"
        rows={4}
        maxLength={2000}
        placeholder="Message (optional)"
        className={input}
      />
      <label className="block text-sm text-slate-700">
        Resume (PDF, up to 4 MB)
        <input
          name="resume"
          type="file"
          accept="application/pdf"
          required
          className="mt-1 block w-full"
        />
      </label>
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          name="consent"
          type="checkbox"
          value="yes"
          required
          className="mt-1"
        />
        <span>
          I agree that my details and resume may be used for recruitment and
          kept for up to 6 months. See our{" "}
          <a href="/privacy" className="underline">
            Privacy Policy
          </a>
          .
        </span>
      </label>
      {error && <p className="text-sm text-rose-700">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-slate-900 px-5 py-2.5 font-medium text-white disabled:opacity-50"
      >
        {busy ? "Sending..." : "Send application"}
      </button>
    </form>
  );
}
