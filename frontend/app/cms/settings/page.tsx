"use client";

import React, { useEffect, useState } from "react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import {
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  buttonClass,
} from "../../../components/ui";

const SOCIAL = [
  "linkedin",
  "twitter",
  "facebook",
  "instagram",
  "youtube",
] as const;

type Form = {
  siteName: string;
  tagline: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  supportHours: string;
  footerText: string;
  social: Record<(typeof SOCIAL)[number], string>;
};

const EMPTY: Form = {
  siteName: "",
  tagline: "",
  logoUrl: "",
  contactEmail: "",
  contactPhone: "",
  address: "",
  supportHours: "",
  footerText: "",
  social: {
    linkedin: "",
    twitter: "",
    facebook: "",
    instagram: "",
    youtube: "",
  },
};

const inputClass =
  "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500";

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  multiline?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-700">{props.label}</span>
      {props.multiline ? (
        <textarea
          className={inputClass + " mt-1"}
          rows={3}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
        />
      ) : (
        <input
          className={inputClass + " mt-1"}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
        />
      )}
      {props.hint && (
        <span className="text-[11px] text-slate-500">{props.hint}</span>
      )}
    </label>
  );
}

export default function SiteSettingsPage() {
  const { data, loading, error, reload } = useFetch<{ data: Partial<Form> }>(
    "/cms/settings",
  );
  const [form, setForm] = useState<Form>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const s = data?.data;
    if (!s) return;
    setForm({
      siteName: s.siteName ?? "",
      tagline: s.tagline ?? "",
      logoUrl: s.logoUrl ?? "",
      contactEmail: s.contactEmail ?? "",
      contactPhone: s.contactPhone ?? "",
      address: s.address ?? "",
      supportHours: s.supportHours ?? "",
      footerText: s.footerText ?? "",
      social: { ...EMPTY.social, ...(s.social ?? {}) },
    });
  }, [data]);

  const set = (key: keyof Omit<Form, "social">) => (v: string) =>
    setForm((f) => ({ ...f, [key]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await api.put("/cms/settings", form);
      setMsg({
        ok: true,
        text: "Saved. The website shows this within about a minute.",
      });
    } catch (err) {
      setMsg({
        ok: false,
        text: getErrorMessage(err, "Could not save the settings."),
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  return (
    <form onSubmit={save} className="space-y-6 max-w-2xl">
      <PageHeader
        title="Site settings"
        subtitle="These details appear in the header and footer of every public page."
      />
      <Field
        label="Site name"
        value={form.siteName}
        onChange={set("siteName")}
      />
      <Field label="Tagline" value={form.tagline} onChange={set("tagline")} />
      <Field
        label="Logo address"
        value={form.logoUrl}
        onChange={set("logoUrl")}
        hint="A web address starting with https://. Image upload comes in the next step."
      />
      <Field
        label="Contact email"
        value={form.contactEmail}
        onChange={set("contactEmail")}
      />
      <Field
        label="Contact phone"
        value={form.contactPhone}
        onChange={set("contactPhone")}
      />
      <Field
        label="Address"
        value={form.address}
        onChange={set("address")}
        multiline
      />
      <Field
        label="Support hours"
        value={form.supportHours}
        onChange={set("supportHours")}
      />
      <Field
        label="Footer text"
        value={form.footerText}
        onChange={set("footerText")}
        multiline
      />

      <div className="space-y-3">
        <div className="text-xs font-semibold text-slate-700">
          Social links (https:// only)
        </div>
        {SOCIAL.map((name) => (
          <Field
            key={name}
            label={name[0].toUpperCase() + name.slice(1)}
            value={form.social[name]}
            onChange={(v) =>
              setForm((f) => ({ ...f, social: { ...f.social, [name]: v } }))
            }
          />
        ))}
      </div>

      {msg && (
        <p
          className={
            msg.ok ? "text-sm text-emerald-700" : "text-sm text-rose-700"
          }
        >
          {msg.text}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className={buttonClass("primary")}
      >
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
