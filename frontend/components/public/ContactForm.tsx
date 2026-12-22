"use client";

import React, { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const field =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const EMPTY = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  website: "",
};

export function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const set =
    (k: keyof typeof EMPTY) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      const res = await fetch(`${API}/public/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: AbortSignal.timeout(15000),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setSent(true);
        setForm(EMPTY);
        return;
      }
      setFieldErrors(json.errors ?? {});
      setError(
        json.message || "Could not send your message. Please try again.",
      );
    } catch {
      setError(
        "We could not reach the server. Please check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div
        role="status"
        className="rounded-lg border border-emerald-200 bg-emerald-50 p-6"
      >
        <h2 className="text-xl font-bold text-emerald-900">Thank you!</h2>
        <p className="mt-2 text-emerald-800">
          We have received your message and will get back to you soon.
        </p>
      </div>
    );
  }

  const err = (k: string) =>
    fieldErrors[k]?.[0] && (
      <p className="mt-1 text-xs text-rose-700">{fieldErrors[k][0]}</p>
    );

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      noValidate
    >
      {/* Honeypot: hidden from people, bots fill it in */}
      <div
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
      >
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={set("website")}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Your name
          <input
            className={field}
            value={form.name}
            onChange={set("name")}
            maxLength={120}
            required
            autoComplete="name"
          />
          {err("name")}
        </label>
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            className={field}
            value={form.email}
            onChange={set("email")}
            maxLength={160}
            required
            autoComplete="email"
          />
          {err("email")}
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Phone (optional)
          <input
            type="tel"
            className={field}
            value={form.phone}
            onChange={set("phone")}
            maxLength={30}
            autoComplete="tel"
          />
          {err("phone")}
        </label>
        <label className="block text-sm font-medium">
          Subject
          <input
            className={field}
            value={form.subject}
            onChange={set("subject")}
            maxLength={150}
            required
          />
          {err("subject")}
        </label>
      </div>
      <label className="block text-sm font-medium">
        Message
        <textarea
          className={field}
          rows={6}
          value={form.message}
          onChange={set("message")}
          maxLength={3000}
          required
        />
        <span className="text-xs text-slate-500">
          {form.message.length} / 3000
        </span>
        {err("message")}
      </label>

      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-amber-400 px-5 py-3 font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
      >
        {busy ? "Sending..." : "Send message"}
      </button>
      <p className="text-xs text-slate-500">
        By sending this message you agree that we may use your details to reply
        to you. See our{" "}
        <a href="/privacy" className="underline">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
