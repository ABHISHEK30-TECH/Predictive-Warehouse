"use client";

import Link from "next/link";
import { useFetch } from "../../../hooks/useFetch";
import {
  Badge,
  Tone,
  PageHeader,
  LoadingBlock,
  ErrorBanner,
} from "../../../components/ui";

type Row = {
  key: string;
  title: string;
  status: string;
  updatedAt: string | null;
};

const STATUS: Record<string, { label: string; tone: Tone }> = {
  "not-started": { label: "Not started", tone: "slate" },
  draft: { label: "Draft", tone: "amber" },
  "published-with-changes": {
    label: "Published, unpublished changes",
    tone: "blue",
  },
  published: { label: "Published", tone: "green" },
};

export default function PagesList() {
  const { data, loading, error, reload } = useFetch<{ data: Row[] }>(
    "/cms/pages",
  );
  if (loading) return <LoadingBlock />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pages"
        subtitle="Edit a page, save a draft, then publish it."
      />
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {(data?.data ?? []).map((p) => {
          const st = STATUS[p.status] ?? STATUS["not-started"];
          return (
            <Link
              key={p.key}
              href={`/cms/pages/${p.key}`}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50"
            >
              <div>
                <div className="font-medium text-slate-900">{p.title}</div>
                <div className="text-[11px] text-slate-500">
                  {p.updatedAt
                    ? "Edited " + new Date(p.updatedAt).toLocaleString()
                    : "Never edited"}
                </div>
              </div>
              <Badge tone={st.tone}>{st.label}</Badge>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
