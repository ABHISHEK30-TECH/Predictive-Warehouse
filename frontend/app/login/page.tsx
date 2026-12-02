"use client";

import React, { Suspense, useState } from "react"; // CHANGED: Suspense
import { useRouter, useSearchParams } from "next/navigation"; // CHANGED: useSearchParams
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api"; // NEW
import { getHomePath } from "../../lib/roles"; // NEW
import { Package, Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

// Demo buttons exist only on your own computer: add NEXT_PUBLIC_SHOW_DEMO=true to frontend/.env.local.
// Do not set this variable on Vercel.
const SHOW_DEMO = process.env.NEXT_PUBLIC_SHOW_DEMO === "true";
// NEW: all six demo accounts (remove these buttons before real customers use the product)
const DEMO_PROFILES = [
  {
    label: "Super Admin",
    email: "superadmin@warehouse.local",
    password: "SuperAdminPass123!",
    highlight: false,
  },
  {
    label: "Admin",
    email: "admin@warehouse.local",
    password: "AdminPass123!",
    highlight: false,
  },
  {
    label: "Manager",
    email: "manager@warehouse.local",
    password: "ManagerPass123!",
    highlight: true,
  },
  {
    label: "Staff",
    email: "staff@warehouse.local",
    password: "StaffPass123!",
    highlight: false,
  },
  {
    label: "Vendor",
    email: "vendor@warehouse.local",
    password: "VendorPass123!",
    highlight: false,
  },
  {
    label: "Customer",
    email: "customer@warehouse.local",
    password: "CustomerPass123!",
    highlight: false,
  },
];

function LoginForm() {
  // CHANGED: was the default export, now wrapped below
  const router = useRouter();
  const searchParams = useSearchParams(); // NEW
  const { login } = useAuth();
  const [email, setEmail] = useState(
    SHOW_DEMO ? "manager@warehouse.local" : "",
  );
  const [password, setPassword] = useState(SHOW_DEMO ? "ManagerPass123!" : "");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // NEW: set by the API client when a logged-in account gets suspended
  const wasSuspended = searchParams.get("reason") === "inactive";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const loggedInUser = await login(email, password); // CHANGED: login returns the user
      router.push(getHomePath(loggedInUser.role)); // CHANGED: each role goes to its own area
    } catch (err: any) {
      setError(getErrorMessage(err, "Login failed. Please check credentials.")); // CHANGED
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border border-slate-100">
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

        {/* NEW: shown after an automatic logout caused by a suspended account */}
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@warehouse.local"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
              />
            </div>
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

        {/* Quick Demo Credentials Fill Buttons */}
        {SHOW_DEMO && (
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
              <span>Quick 1-Click Demo Profiles</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_PROFILES.map((profile) => (
                <button
                  key={profile.label}
                  type="button"
                  onClick={() => fillDemo(profile.email, profile.password)}
                  className={
                    profile.highlight
                      ? "px-2.5 py-2 text-[11px] font-medium bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-blue-700 text-center transition"
                      : "px-2.5 py-2 text-[11px] font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 text-center transition"
                  }
                >
                  {profile.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 text-center text-xs text-slate-500">
          Need a new warehouse staff account?{" "}
          <Link
            href="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Register here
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

// NEW: useSearchParams must be inside a Suspense boundary, or "next build" fails
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
