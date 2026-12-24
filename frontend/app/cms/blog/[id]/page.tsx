"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, getErrorMessage } from "../../../../services/api";
import { ImageField } from "../../../../components/cms/ImageField";
import {
  PageHeader,
  LoadingBlock,
  ErrorBanner,
  buttonClass,
} from "../../../../components/ui";

type Status = "draft" | "published";

const blank = {
  title: "",
  slug: "",
  coverUrl: "",
  excerpt: "",
  body: "",
  category: "",
  authorName: "",
  publishedAt: "",
};

const input =
  "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

// The date box needs local time, the server sends UTC
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export default function BlogEditor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = id === "new";

  const [form, setForm] = useState(blank);
  const [status, setStatus] = useState<Status>("draft");
  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api
      .get(`/cms/blog/${id}`)
      .then((res) => {
        const p = res.data.data;
        setForm({
          title: p.title,
          slug: p.slug,
          coverUrl: p.coverUrl,
          excerpt: p.excerpt,
          body: p.body,
          category: p.category,
          authorName: p.authorName,
          publishedAt: toLocalInput(p.publishedAt),
        });
        setStatus(p.status);
      })
      .catch((err) =>
        setLoadError(getErrorMessage(err, "Could not load the post.")),
      )
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (key: keyof typeof blank, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const save = async (nextStatus: Status) => {
    setBusy(true);
    setSaveError("");
    try {
      const body = {
        ...form,
        status: nextStatus,
        publishedAt: form.publishedAt
          ? new Date(form.publishedAt).toISOString()
          : "",
      };
      if (isNew) await api.post("/cms/blog", body);
      else await api.put(`/cms/blog/${id}`, body);
      router.push("/cms/blog");
    } catch (err) {
      setSaveError(getErrorMessage(err, "Could not save."));
      setBusy(false);
    }
  };

  if (loading) return <LoadingBlock />;
  if (loadError) return <ErrorBanner message={loadError} />;

  const field = (
    label: string,
    key: keyof typeof blank,
    max: number,
    placeholder = "",
  ) => (
    <label className="block">
      <span className="text-xs font-medium text-slate-700">{label}</span>
      <input
        className={input + " mt-1"}
        value={form[key]}
        maxLength={max}
        placeholder={placeholder}
        onChange={(e) => set(key, e.target.value)}
      />
    </label>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={isNew ? "New post" : "Edit post"}
        subtitle={
          status === "published"
            ? "This post is published. Saving changes updates the website."
            : "This post is a draft. Visitors cannot see it."
        }
        action={
          <Link href="/cms/blog" className={buttonClass("secondary")}>
            Back to posts
          </Link>
        }
      />

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        {field("Title", "title", 160)}
        {field(
          "Page address (leave empty to create it from the title)",
          "slug",
          100,
          "for-example-my-first-post",
        )}
        {field("Category (optional)", "category", 60)}
        {field("Author name (optional)", "authorName", 80)}
        <ImageField
          label="Cover image (optional)"
          value={form.coverUrl}
          onChange={(v) => set("coverUrl", v)}
        />
        <label className="block">
          <span className="text-xs font-medium text-slate-700">
            Short summary ({form.excerpt.length}/300)
          </span>
          <textarea
            rows={2}
            maxLength={300}
            className={input + " mt-1"}
            value={form.excerpt}
            onChange={(e) => set("excerpt", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-slate-700">
            Post text (Markdown allowed)
          </span>
          <textarea
            rows={16}
            maxLength={30000}
            className={input + " mt-1"}
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-slate-700">
            Publish date (empty means when you publish)
          </span>
          <input
            type="datetime-local"
            className={input + " mt-1"}
            value={form.publishedAt}
            onChange={(e) => set("publishedAt", e.target.value)}
          />
        </label>

        {saveError && <p className="text-sm text-rose-700">{saveError}</p>}

        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => save("published")}
            className={buttonClass("primary")}
          >
            {status === "published" ? "Save changes" : "Publish"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => save("draft")}
            className={buttonClass("secondary")}
          >
            {status === "published" ? "Unpublish (make draft)" : "Save draft"}
          </button>
        </div>
      </div>
    </div>
  );
}
