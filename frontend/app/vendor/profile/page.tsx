"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import { VendorProfile } from "../../../types";
import { formatDate } from "../../../lib/format";
import {
  Badge,
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  buttonClass,
} from "../../../components/ui";

const inputClass =
  "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white";

export default function VendorProfilePage() {
  const { data, loading, error, reload } = useFetch<{ data: VendorProfile }>(
    "/vendor/profile",
  );
  const profile = data?.data;

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Fill the form when the profile arrives (or reloads)
  useEffect(() => {
    if (profile) {
      setPhone(profile.phone);
      setAddress(profile.address);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaved(false);

    if (phone.replace(/\D/g, "").length < 7) {
      setSaveError("The phone number is not valid.");
      return;
    }
    if (address.trim().length < 5) {
      setSaveError("The address is too short.");
      return;
    }

    setSaving(true);
    try {
      await api.patch("/vendor/profile", {
        phone: phone.trim(),
        address: address.trim(),
      });
      setSaved(true);
      reload();
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Company profile"
        subtitle="You can update your phone number and address. Other details are managed by the warehouse team."
      />

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {loading && !profile && <LoadingBlock />}

      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-sm font-semibold text-slate-900">
                {profile.name}
              </h2>
              <Badge tone={profile.approved ? "green" : "amber"}>
                {profile.approved ? "approved" : "waiting for approval"}
              </Badge>
              {!profile.active && <Badge tone="red">suspended</Badge>}
            </div>
            <ReadOnly label="Email" value={profile.email} />
            <ReadOnly
              label="Lead time"
              value={`${profile.leadTimeDays} days`}
            />
            <ReadOnly
              label="Reliability score"
              value={`${profile.reliabilityScore}%`}
            />
            <ReadOnly label="Rating" value={String(profile.rating)} />
            <ReadOnly
              label="Approved on"
              value={formatDate(profile.approvedAt)}
            />
            <div>
              <div className="text-[10px] uppercase tracking-wide text-slate-400 mb-1">
                Categories
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.supportedCategories.length === 0 && (
                  <span className="text-slate-400">None listed</span>
                )}
                {profile.supportedCategories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
          >
            <h2 className="text-sm font-semibold text-slate-900">
              Contact details
            </h2>

            {saveError && <ErrorBanner message={saveError} />}
            {saved && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Your contact details were saved.</span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Phone
              </label>
              <input
                type="text"
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Address
              </label>
              <textarea
                rows={3}
                maxLength={200}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className={buttonClass("primary")}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-400">{label}</span>
      <span className="text-slate-800 text-right break-words">{value}</span>
    </div>
  );
}
