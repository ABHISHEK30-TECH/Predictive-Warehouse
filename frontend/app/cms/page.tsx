"use client";

import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { PageHeader } from "../../components/ui";

export default function CmsOverview() {
  const { user } = useAuth();
  const isHr = user?.role === "HR Manager";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website"
        subtitle="Manage what visitors see on the public website."
      />
      {isHr ? (
        <p className="text-sm text-slate-600">
          Job openings and applications will appear here soon.
        </p>
      ) : (
        <Link
          href="/cms/settings"
          className="block max-w-sm rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300"
        >
          <div className="font-semibold text-slate-900">Site settings</div>
          <p className="mt-1 text-xs text-slate-500">
            Name, logo, contact details, footer and social links.
          </p>
        </Link>
      )}
    </div>
  );
}
