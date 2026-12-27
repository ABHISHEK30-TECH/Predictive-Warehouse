"use client";

import React, { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  KeyRound,
  Loader2,
  LucideIcon,
} from "lucide-react";
import { Pagination as PaginationInfo, TempCredentials } from "../types";

export type Tone = "green" | "amber" | "red" | "blue" | "slate";

const BADGE_TONES: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  red: "bg-rose-50 text-rose-700 border-rose-200",
  blue: "bg-teal-50 text-teal-800 border-teal-200",
  slate: "bg-slate-100 text-slate-600 border-slate-200",
};

const ICON_TONES: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-rose-50 text-rose-600",
  blue: "bg-teal-50 text-teal-700",
  slate: "bg-slate-100 text-slate-500",
};

export function Badge({
  tone = "slate",
  children,
}: {
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-semibold",
        BADGE_TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

export function buttonClass(
  variant: "primary" | "secondary" | "danger" = "secondary",
) {
  return clsx(
    "px-3 py-1.5 text-[11px] font-semibold rounded-lg border transition disabled:opacity-50 disabled:cursor-not-allowed",
    variant === "primary" &&
      "bg-ocean-600 hover:bg-ocean-700 text-white border-ocean-600", // CHANGED
    variant === "secondary" &&
      "bg-white hover:bg-slate-50 text-slate-700 border-slate-200",
    variant === "danger" &&
      "bg-white hover:bg-rose-50 text-rose-700 border-rose-200",
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingBlock({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-500">
      <Loader2 className="w-4 h-4 animate-spin" />
      <span>{text}</span>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="font-semibold underline"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-12 text-center text-xs text-slate-500">
      {text}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "slate",
  href,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: Tone;
  href?: string;
}) {
  const body = (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 transition">
      <div
        className={clsx(
          "w-11 h-11 rounded-xl flex items-center justify-center",
          ICON_TONES[tone],
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-slate-900 leading-tight">
          {value}
        </div>
        <div className="text-[11px] text-slate-500">{label}</div>
      </div>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function Pager({
  pagination,
  onPage,
}: {
  pagination?: PaginationInfo;
  onPage: (page: number) => void;
}) {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
      <span>
        Page {pagination.page} of {pagination.pages} ({pagination.total} in
        total)
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className={buttonClass()}
          disabled={pagination.page <= 1}
          onClick={() => onPage(pagination.page - 1)}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={buttonClass()}
          disabled={pagination.page >= pagination.pages}
          onClick={() => onPage(pagination.page + 1)}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// Shown once after the Super Admin creates a login or resets a password.
// The backend never returns this password again, so the window has no "click outside to close".
export function CredentialsModal({
  title,
  credentials,
  onClose,
}: {
  title: string;
  credentials: TempCredentials;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const text = `Email: ${credentials.email}\nTemporary password: ${credentials.temporaryPassword}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The user can still select and copy the text by hand
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
        </div>

        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl mb-4">
          This password is shown only once. Copy it now and send it to the user
          in a safe way. They should change it on the first sign-in (Account &
          password).
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">
              Email
            </div>
            <div className="font-mono text-slate-800 break-all">
              {credentials.email}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">
              Temporary password
            </div>
            <div className="font-mono text-slate-800 break-all select-all">
              {credentials.temporaryPassword}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <button type="button" onClick={copy} className={buttonClass()}>
            {copied ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Copied
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Copy className="w-3.5 h-3.5" /> Copy
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={buttonClass("primary")}
          >
            I have saved it
          </button>
        </div>
      </div>
    </div>
  );
}
