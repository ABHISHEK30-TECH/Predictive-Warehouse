"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";
import { getHomePath } from "../../lib/roles";
import { PasswordInput } from "../../components/PasswordInput";
import { AuthBackdrop } from "../../components/AuthBackdrop";
import { Package, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

// Demo buttons exist only on your own computer (or on a separate demo site with a throwaway database):
// add NEXT_PUBLIC_SHOW_DEMO=true there. Do NOT set this variable on the real live site.
const SHOW_DEMO = process.env.NEXT_PUBLIC_SHOW_DEMO === "true";

// Four demo profiles with a short caption each (the Admin and Staff demo accounts still exist in the seed)
const DEMO_PROFILES = [
  {
    label: "Super Admin",
    hint: "Platform owner",
    email: "superadmin@warehouse.local",
    password: "SuperAdminPass123!",
  },
  {
    label: "Manager",
    hint: "Warehouse team",
    email: "manager@warehouse.local",
    password: "ManagerPass123!",
  },
  {
    label: "Vendor",
    hint: "Supplier portal",
    email: "vendor@warehouse.local",
    password: "VendorPass123!",
  },
  {
    label: "Customer",
    hint: "Client portal",
    email: "customer@warehouse.local",
    password: "CustomerPass123!",
  },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState(
    SHOW_DEMO ? "manager@warehouse.local" : "",
  );
  const [password, setPassword] = useState(SHOW_DEMO ? "ManagerPass123!" : "");
  const [selectedDemo, setSelectedDemo] = useState<string | null>(
    SHOW_DEMO ? "Manager" : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Set by the API client when a logged-in account gets suspended
  const wasSuspended = searchParams.get("reason") === "inactive";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const loggedInUser = await login(email, password);
      router.push(getHomePath(loggedInUser.role));
    } catch (err: any) {
      setError(getErrorMessage(err, "Login failed. Please check credentials."));
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (profile: (typeof DEMO_PROFILES)[number]) => {
    setEmail(profile.email);
    setPassword(profile.password);
    setSelectedDemo(profile.label); // the clicked button stays highlighted
    setError(null);
  };

  return (
    <div className="relative overflow-hidden min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
      <AuthBackdrop />
      <div className="relative z-10 max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border border-slate-100">
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-500/30 mb-4">
            <Package className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Warehouse Intel Agent
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Predictive Stockout & Automated Reordering Portal
          </p>
        </div>

        {wasSuspended && !error && (
          <div className="mb-6 p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl">
            Your account is no longer active. Please contact support if you
            think this is a mistake.
          </div>
        )}

        {error && (
          <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSelectedDemo(null); // typing by hand clears the demo highlight
                }}
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <PasswordInput
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setSelectedDemo(null);
              }}
              placeholder="••••••••"
            />
            <p className="text-[11px] text-slate-400 mt-1.5">
              Forgot your password? Ask your administrator to reset it.
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50 mt-2"
          >
            <span>{isLoading ? "Authenticating..." : "Sign In"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {SHOW_DEMO && (
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
              <span>Demo accounts (not for real use)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_PROFILES.map((profile) => {
                const active = selectedDemo === profile.label;
                return (
                  <button
                    key={profile.label}
                    type="button"
                    onClick={() => fillDemo(profile)}
                    aria-pressed={active}
                    className={
                      active
                        ? "px-3 py-2.5 text-left bg-blue-50 border border-blue-300 rounded-lg transition"
                        : "px-3 py-2.5 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition"
                    }
                  >
                    <span
                      className={
                        active
                          ? "block text-[11px] font-semibold text-blue-700"
                          : "block text-[11px] font-semibold text-slate-700"
                      }
                    >
                      {profile.label}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      {profile.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 text-center text-xs text-slate-500">
          Need a staff account?{" "}
          <Link
            href="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Request one
          </Link>
        </div>

        <div className="mt-3 text-center text-xs text-slate-500">
          New customer?{" "}
          <Link
            href="/onboarding"
            className="text-blue-600 font-semibold hover:underline"
          >
            Get started
          </Link>
        </div>
      </div>
    </div>
  );
}

// useSearchParams must be inside a Suspense boundary, or "next build" fails
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
