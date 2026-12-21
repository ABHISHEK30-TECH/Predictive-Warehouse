"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { api, getErrorMessage } from "../../../../services/api";
import { useFetch } from "../../../../hooks/useFetch";
import { ImageField } from "../../../../components/cms/ImageField";
import {
  Badge,
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  buttonClass,
} from "../../../../components/ui";

type Item = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  linkUrl: string;
  visible: boolean;
  order: number;
};
type Form = Omit<Item, "id" | "order">;

// Labels for each content type. A missing field is not shown.
const CONFIG: Record<
  string,
  {
    heading: string;
    help: string;
    add: string;
    title: string;
    subtitle?: string;
    body?: string;
    image?: string;
    link?: string;
  }
> = {
  services: {
    heading: "Services and products",
    help: "What you offer. Shown on the Services page.",
    add: "Add a service",
    title: "Name",
    subtitle: "Short label (optional)",
    body: "Description (Markdown allowed)",
    image: "Image",
    link: "Learn more link",
  },
  clients: {
    heading: "Clients and partners",
    help: "Only add real clients. The section stays hidden while this list is empty.",
    add: "Add a client or partner",
    title: "Company name",
    subtitle: "Type, for example Client or Partner",
    image: "Logo",
    link: "Website",
  },
  testimonials: {
    heading: "Testimonials",
    help: "Only add real reviews that people agreed to share.",
    add: "Add a testimonial",
    title: "Person's name",
    subtitle: "Role and company",
    body: "What they said",
    image: "Photo (optional)",
  },
  faqs: {
    heading: "FAQs",
    help: "Questions visitors often ask.",
    add: "Add a question",
    title: "Question",
    body: "Answer (Markdown allowed)",
  },
};

const blank: Form = {
  title: "",
  subtitle: "",
  body: "",
  imageUrl: "",
  linkUrl: "",
  visible: true,
};
const input =
  "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function ContentManager() {
  const { kind } = useParams<{ kind: string }>();
  const cfg = CONFIG[kind];
  const { data, loading, error, reload } = useFetch<{ data: Item[] }>(
    `/cms/items/${kind}`,
  );

  const [items, setItems] = useState<Item[]>([]);
  const [editing, setEditing] = useState<string | null>(null); // an id, "new", or null
  const [form, setForm] = useState<Form>(blank);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (data?.data) setItems(data.data);
  }, [data]);
  useEffect(() => {
    setEditing(null);
    setMsg(null);
  }, [kind]);

  if (!cfg)
    return <p className="text-sm text-rose-700">Unknown content type.</p>;

  const startNew = () => {
    setForm(blank);
    setEditing("new");
    setMsg(null);
  };
  const startEdit = (it: Item) => {
    setForm({
      title: it.title,
      subtitle: it.subtitle,
      body: it.body,
      imageUrl: it.imageUrl,
      linkUrl: it.linkUrl,
      visible: it.visible,
    });
    setEditing(it.id);
    setMsg(null);
  };
  const set = <K extends keyof Form>(k: K, v: Form[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (editing === "new") await api.post(`/cms/items/${kind}`, form);
      else await api.put(`/cms/items/${kind}/${editing}`, form);
      setEditing(null);
      reload();
      setMsg({
        ok: true,
        text: "Saved. The website shows this within about a minute.",
      });
    } catch (err) {
      setMsg({ ok: false, text: getErrorMessage(err, "Could not save.") });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (it: Item) => {
    if (!window.confirm(`Delete "${it.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/cms/items/${kind}/${it.id}`);
      reload();
      setMsg({ ok: true, text: "Deleted." });
    } catch (err) {
      setMsg({ ok: false, text: getErrorMessage(err, "Could not delete.") });
    }
  };

  const move = async (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    try {
      await api.post(`/cms/items/${kind}/reorder`, {
        ids: next.map((x) => x.id),
      });
    } catch (err) {
      setMsg({
        ok: false,
        text: getErrorMessage(err, "Could not save the order."),
      });
      reload();
    }
  };

  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={cfg.heading}
        subtitle={cfg.help}
        action={
          editing ? undefined : (
            <button
              type="button"
              onClick={startNew}
              className={buttonClass("primary")}
            >
              <Plus className="mr-1 inline h-4 w-4" />
              {cfg.add}
            </button>
          )
        }
      />

      {msg && (
        <p
          className={
            msg.ok ? "text-sm text-emerald-700" : "text-sm text-rose-700"
          }
        >
          {msg.text}
        </p>
      )}

      {editing && (
        <form
          onSubmit={save}
          className="space-y-4 rounded-xl border border-blue-200 bg-white p-5"
        >
          <label className="block">
            <span className="text-xs font-medium text-slate-700">
              {cfg.title}
            </span>
            <input
              className={input + " mt-1"}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              required
            />
          </label>
          {cfg.subtitle && (
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                {cfg.subtitle}
              </span>
              <input
                className={input + " mt-1"}
                value={form.subtitle}
                onChange={(e) => set("subtitle", e.target.value)}
              />
            </label>
          )}
          {cfg.body && (
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                {cfg.body}
              </span>
              <textarea
                rows={5}
                className={input + " mt-1"}
                value={form.body}
                onChange={(e) => set("body", e.target.value)}
              />
            </label>
          )}
          {cfg.image && (
            <ImageField
              label={cfg.image}
              value={form.imageUrl}
              onChange={(v) => set("imageUrl", v)}
            />
          )}
          {cfg.link && (
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                {cfg.link}
              </span>
              <input
                className={input + " mt-1"}
                placeholder="https://... or /about"
                value={form.linkUrl}
                onChange={(e) => set("linkUrl", e.target.value)}
              />
            </label>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(e) => set("visible", e.target.checked)}
            />
            Show on the website
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className={buttonClass("primary")}
            >
              {busy ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className={buttonClass("secondary")}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {items.length === 0 && (
          <p className="p-5 text-sm text-slate-500">Nothing here yet.</p>
        )}
        {items.map((it, i) => (
          <div key={it.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium text-slate-900">
                {it.title}
              </div>
              {it.subtitle && (
                <div className="truncate text-[11px] text-slate-500">
                  {it.subtitle}
                </div>
              )}
            </div>
            <Badge tone={it.visible ? "green" : "slate"}>
              {it.visible ? "Visible" : "Hidden"}
            </Badge>
            <button
              type="button"
              aria-label="Move up"
              onClick={() => move(i, -1)}
              className="p-1.5 text-slate-500 hover:text-slate-900"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Move down"
              onClick={() => move(i, 1)}
              className="p-1.5 text-slate-500 hover:text-slate-900"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Edit"
              onClick={() => startEdit(it)}
              className="p-1.5 text-blue-700"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Delete"
              onClick={() => remove(it)}
              className="p-1.5 text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
