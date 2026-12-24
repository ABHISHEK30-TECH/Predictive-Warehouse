"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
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

type Post = {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: "draft" | "published";
  publishedAt: string | null;
};

function badge(p: Post) {
  if (p.status === "draft") return <Badge tone="slate">Draft</Badge>;
  if (p.publishedAt && new Date(p.publishedAt) > new Date())
    return <Badge tone="amber">Scheduled</Badge>;
  return <Badge tone="green">Published</Badge>;
}

export default function BlogList() {
  const { data, loading, error, reload } = useFetch<{ data: Post[] }>(
    "/cms/blog",
  );
  const [problem, setProblem] = useState("");

  const remove = async (p: Post) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    setProblem("");
    try {
      await api.delete(`/cms/blog/${p.id}`);
      reload();
    } catch (err) {
      setProblem(getErrorMessage(err, "Could not delete."));
    }
  };

  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  const posts = data?.data || [];

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Blog and insights"
        subtitle="Only published posts appear on the website."
        action={
          <Link href="/cms/blog/new" className={buttonClass("primary")}>
            <Plus className="mr-1 inline h-4 w-4" />
            New post
          </Link>
        }
      />

      {problem && <ErrorBanner message={problem} />}

      {posts.length === 0 ? (
        <EmptyState text="No posts yet." />
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {posts.map((p) => (
            <div key={p.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-slate-900">
                  {p.title}
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  /blog/{p.slug}
                  {p.category && ` · ${p.category}`}
                  {p.publishedAt &&
                    ` · ${new Date(p.publishedAt).toLocaleDateString()}`}
                </div>
              </div>
              {badge(p)}
              <Link
                href={`/cms/blog/${p.id}`}
                aria-label="Edit"
                className="p-1.5 text-blue-700"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <button
                type="button"
                aria-label="Delete"
                onClick={() => remove(p)}
                className="p-1.5 text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
