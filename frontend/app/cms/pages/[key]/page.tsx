"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { api, getErrorMessage } from "../../../../services/api";
import { useAuth } from "../../../../context/AuthContext";
import { useFetch } from "../../../../hooks/useFetch";
import { ImageField } from "../../../../components/cms/ImageField";
import {
  Badge,
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  buttonClass,
} from "../../../../components/ui";

type Item = { title: string; text: string };
type Section = {
  type: "text" | "imageText" | "features" | "cta";
  heading: string;
  body: string;
  imageUrl: string;
  imagePosition: "left" | "right";
  items: Item[];
  buttonLabel: string;
  buttonUrl: string;
};
type Content = {
  title: string;
  subtitle: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  sections: Section[];
  seo: { metaTitle: string; metaDescription: string };
};
type View = {
  draft: Content;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
};

const LIVE: Record<string, string> = {
  home: "/",
  about: "/about",
  privacy: "/privacy",
  terms: "/terms",
};
const input =
  "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const blank = (): Section => ({
  type: "text",
  heading: "",
  body: "",
  imageUrl: "",
  imagePosition: "right",
  items: [],
  buttonLabel: "",
  buttonUrl: "",
});

function normalize(c: Partial<Content>): Content {
  return {
    title: c.title ?? "",
    subtitle: c.subtitle ?? "",
    heroImageUrl: c.heroImageUrl ?? "",
    heroVideoUrl: c.heroVideoUrl ?? "",
    sections: (c.sections ?? []).map((s) => ({
      ...blank(),
      ...s,
      items: s.items ?? [],
    })),
    seo: {
      metaTitle: c.seo?.metaTitle ?? "",
      metaDescription: c.seo?.metaDescription ?? "",
    },
  };
}

function Text(p: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-700">{p.label}</span>
      {p.rows ? (
        <textarea
          rows={p.rows}
          className={input + " mt-1"}
          value={p.value}
          onChange={(e) => p.onChange(e.target.value)}
        />
      ) : (
        <input
          className={input + " mt-1"}
          value={p.value}
          onChange={(e) => p.onChange(e.target.value)}
        />
      )}
      {p.hint && <span className="text-[11px] text-slate-500">{p.hint}</span>}
    </label>
  );
}

export default function PageEditor() {
  const { key } = useParams<{ key: string }>();
  const { user } = useAuth();
  const path = `/cms/pages/${key}`;
  const { data, loading, error, reload } = useFetch<{ data: View }>(path);

  const [c, setC] = useState<Content | null>(null);
  const [meta, setMeta] = useState<{
    publishedAt: string | null;
    changes: boolean;
  }>({ publishedAt: null, changes: true });
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const isAdmin = user?.role === "Super Admin" || user?.role === "Admin";
  const canPublish = isAdmin || !["privacy", "terms"].includes(key);

  const apply = (v: View) => {
    setC(normalize(v.draft));
    setMeta({ publishedAt: v.publishedAt, changes: v.hasUnpublishedChanges });
    setDirty(false);
  };
  useEffect(() => {
    if (data?.data) apply(data.data);
  }, [data]);

  const edit = (fn: (x: Content) => Content) => {
    setC((x) => (x ? fn(x) : x));
    setDirty(true);
  };
  const setField =
    (k: "title" | "subtitle" | "heroImageUrl" | "heroVideoUrl") =>
    (v: string) =>
      edit((x) => ({ ...x, [k]: v }));
  const setSection = (i: number, patch: Partial<Section>) =>
    edit((x) => ({
      ...x,
      sections: x.sections.map((s, n) => (n === i ? { ...s, ...patch } : s)),
    }));
  const move = (i: number, d: number) =>
    edit((x) => {
      const a = [...x.sections];
      const j = i + d;
      if (j < 0 || j >= a.length) return x;
      [a[i], a[j]] = [a[j], a[i]];
      return { ...x, sections: a };
    });

  const run = async (action: "save" | "publish" | "discard") => {
    if (!c) return;
    if (
      action === "discard" &&
      !window.confirm(
        "Throw away your changes and go back to the published version?",
      )
    )
      return;
    setBusy(true);
    setMsg(null);
    try {
      let res;
      if (action === "discard") res = await api.post(`${path}/discard`);
      else {
        res = await api.put(path, c);
        if (action === "publish") res = await api.post(`${path}/publish`);
      }
      apply(res.data.data);
      setMsg({
        ok: true,
        text:
          action === "publish"
            ? "Published. Visitors see it within about a minute."
            : action === "save"
              ? "Draft saved."
              : "Changes discarded.",
      });
    } catch (e) {
      setMsg({ ok: false, text: getErrorMessage(e, "Something went wrong.") });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  if (!c) return null;

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title={`Edit: ${c.title || key}`}
        subtitle="Save a draft as often as you like. Visitors only see a page after you publish it."
        action={
          <Badge
            tone={
              meta.publishedAt ? (meta.changes ? "blue" : "green") : "amber"
            }
          >
            {meta.publishedAt
              ? meta.changes
                ? "Published, with newer draft"
                : "Published"
              : "Not published"}
          </Badge>
        }
      />

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <Text label="Page title" value={c.title} onChange={setField("title")} />
        <Text
          label="Subtitle"
          value={c.subtitle}
          onChange={setField("subtitle")}
          rows={2}
        />
        <ImageField
          label="Hero image"
          value={c.heroImageUrl}
          onChange={setField("heroImageUrl")}
        />
        <Text
          label="Hero video link (YouTube or Vimeo)"
          value={c.heroVideoUrl}
          onChange={setField("heroVideoUrl")}
          hint="Not shown on the site yet."
        />
      </section>

      {c.sections.map((s, i) => (
        <section
          key={i}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <select
              className={input + " max-w-[200px]"}
              value={s.type}
              onChange={(e) =>
                setSection(i, { type: e.target.value as Section["type"] })
              }
            >
              <option value="text">Text</option>
              <option value="imageText">Image and text</option>
              <option value="features">Feature list</option>
              <option value="cta">Call to action</option>
            </select>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Move up"
                onClick={() => move(i, -1)}
                className="p-2 text-slate-500 hover:text-slate-900"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => move(i, 1)}
                className="p-2 text-slate-500 hover:text-slate-900"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Delete section"
                onClick={() =>
                  edit((x) => ({
                    ...x,
                    sections: x.sections.filter((_, n) => n !== i),
                  }))
                }
                className="p-2 text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <Text
            label="Heading"
            value={s.heading}
            onChange={(v) => setSection(i, { heading: v })}
          />
          <Text
            label="Text (Markdown allowed)"
            rows={5}
            value={s.body}
            onChange={(v) => setSection(i, { body: v })}
          />
          {s.type === "imageText" && (
            <>
              <ImageField
                label="Image"
                value={s.imageUrl}
                onChange={(v) => setSection(i, { imageUrl: v })}
              />
              <select
                className={input + " max-w-[200px]"}
                value={s.imagePosition}
                onChange={(e) =>
                  setSection(i, {
                    imagePosition: e.target.value as "left" | "right",
                  })
                }
              >
                <option value="right">Image on the right</option>
                <option value="left">Image on the left</option>
              </select>
            </>
          )}
          {s.type === "features" && (
            <div className="space-y-3">
              {s.items.map((it, n) => (
                <div key={n} className="flex gap-2">
                  <div className="flex-1 space-y-2">
                    <input
                      className={input}
                      placeholder="Title"
                      value={it.title}
                      onChange={(e) =>
                        setSection(i, {
                          items: s.items.map((o, k) =>
                            k === n ? { ...o, title: e.target.value } : o,
                          ),
                        })
                      }
                    />
                    <input
                      className={input}
                      placeholder="Short text"
                      value={it.text}
                      onChange={(e) =>
                        setSection(i, {
                          items: s.items.map((o, k) =>
                            k === n ? { ...o, text: e.target.value } : o,
                          ),
                        })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Delete item"
                    className="p-2 text-rose-600"
                    onClick={() =>
                      setSection(i, {
                        items: s.items.filter((_, k) => k !== n),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {s.items.length < 12 && (
                <button
                  type="button"
                  className="text-xs font-medium text-blue-700"
                  onClick={() =>
                    setSection(i, {
                      items: [...s.items, { title: "", text: "" }],
                    })
                  }
                >
                  + Add feature
                </button>
              )}
            </div>
          )}
          {(s.type === "cta" || s.type === "imageText") && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Text
                label="Button label"
                value={s.buttonLabel}
                onChange={(v) => setSection(i, { buttonLabel: v })}
              />
              <Text
                label="Button link"
                value={s.buttonUrl}
                onChange={(v) => setSection(i, { buttonUrl: v })}
                hint="Example: /onboarding or https://..."
              />
            </div>
          )}
        </section>
      ))}

      {c.sections.length < 15 && (
        <button
          type="button"
          onClick={() =>
            edit((x) => ({ ...x, sections: [...x.sections, blank()] }))
          }
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-700"
        >
          <Plus className="h-4 w-4" /> Add section
        </button>
      )}

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="text-xs font-semibold text-slate-700">
          Search engines (optional)
        </div>
        <Text
          label="Meta title"
          value={c.seo.metaTitle}
          onChange={(v) =>
            edit((x) => ({ ...x, seo: { ...x.seo, metaTitle: v } }))
          }
        />
        <Text
          label="Meta description"
          rows={2}
          value={c.seo.metaDescription}
          onChange={(v) =>
            edit((x) => ({ ...x, seo: { ...x.seo, metaDescription: v } }))
          }
        />
      </section>

      <div className="sticky bottom-0 -mx-2 space-y-2 border-t border-slate-200 bg-slate-50/95 p-3">
        {msg && (
          <p
            className={
              msg.ok ? "text-sm text-emerald-700" : "text-sm text-rose-700"
            }
          >
            {msg.text}
          </p>
        )}
        {!canPublish && (
          <p className="text-xs text-slate-500">
            Only a Super Admin can publish this legal page. You can save a
            draft.
          </p>
        )}
        {dirty && (
          <p className="text-xs text-amber-700">
            You have changes that are not saved yet.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => run("save")}
            className={buttonClass("secondary")}
          >
            Save draft
          </button>
          {canPublish && (
            <button
              type="button"
              disabled={busy}
              onClick={() => run("publish")}
              className={buttonClass("primary")}
            >
              Save and publish
            </button>
          )}
          {meta.publishedAt && (
            <button
              type="button"
              disabled={busy}
              onClick={() => run("discard")}
              className={buttonClass("danger")}
            >
              Discard changes
            </button>
          )}
          {LIVE[key] && (
            <a
              href={LIVE[key]}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 text-sm text-blue-700 underline"
            >
              View live page
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
