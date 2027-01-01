"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";
import { getHomePath } from "../../lib/roles";
import { PasswordInput } from "../../components/PasswordInput";
import {
  Package,
  Mail,
  ArrowRight,
  ArrowLeft, // NEW
  BarChart3,
  TrendingUp,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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

  const features = [
    {
      icon: BarChart3,
      title: "Smart Stock Monitoring",
      description: "Track inventory levels and identify low-stock products.",
    },
    {
      icon: TrendingUp,
      title: "Demand Forecasting",
      description: "Predict future demand and prevent stockouts.",
    },
    {
      icon: ShoppingCart,
      title: "Automated Reordering",
      description: "Manage purchase orders and replenish inventory on time.",
    },
  ];

  return (
    <main className="grid min-h-screen bg-gradient-to-br from-[#eef4ff] to-[#dbe8ff] lg:grid-cols-2">
      {/* LEFT PANEL */}
      <section className="relative hidden overflow-hidden bg-[#0a1a40] text-white lg:flex lg:flex-col lg:justify-center lg:[clip-path:ellipse(100%_100%_at_0%_50%)]">
        {/* Warehouse photograph */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1800&q=90')",
          }}
        />

        {/* Dark navy image overlay */}
        <div className="absolute inset-0 bg-[#071a3d]/75" />

        <div className="absolute inset-0 bg-gradient-to-r from-[#071a3d]/55 via-transparent to-[#071a3d]/20" />

        {/* Left content */}
        <div className="relative z-10 flex flex-col w-full px-14 xl:px-16 py-16 text-white">
          {/* Brand */}
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30">
              <Package className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-xl xl:text-2xl font-bold tracking-tight">
              Acme Stockline
            </h2>
          </div>

          {/* Hero content */}
          <div className="mt-16 xl:mt-[68px] max-w-[650px]">
            <h1 className="text-[42px] xl:text-[56px] font-bold leading-[1.14] tracking-tight">
              See what will run out
              <br />
              before it does, and
              <br />
              <span className="text-blue-500">order in time.</span>
            </h1>

            <p className="text-lg xl:text-xl text-slate-200 mt-7 leading-relaxed max-w-[520px]">
              Smarter inventory management powered
              <br className="hidden xl:block" />
              by predictive intelligence.
            </p>

            {/* Blue separator */}
            <div className="w-[86px] h-1 bg-blue-500 mt-8 mb-8" />

            {/* Features */}
            <div className="space-y-5 xl:space-y-[18px]">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div key={feature.title} className="flex items-center gap-6">
                    <div className="w-[54px] h-[54px] shrink-0 rounded-2xl bg-blue-500/25 border border-blue-300/10 flex items-center justify-center">
                      <Icon className="w-7 h-7 text-white" />
                    </div>

                    <div>
                      <h3 className="font-bold text-sm xl:text-base text-white">
                        {feature.title}
                      </h3>

                      <p className="text-xs xl:text-sm text-slate-200 mt-1">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* RIGHT PANEL */}
      <section className="relative flex items-center justify-center overflow-hidden px-5 py-10 sm:px-10">
        {/* Curved decorative background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-36 -right-48 w-[550px] h-[550px] rounded-full border-[75px] border-blue-100/60" />

          <div className="absolute -bottom-64 -right-48 w-[650px] h-[650px] rounded-full border-[85px] border-blue-100/50" />

          <div className="absolute -left-32 top-[-10%] h-[120%] w-[210px] rounded-[50%] bg-gradient-to-r from-[#dce9ff] to-[#eef4ff]" />
        </div>

        {/* Login card */}
        <div className="relative z-10 w-full max-w-[516px] bg-white/95 rounded-[20px] shadow-[0_18px_50px_rgba(30,64,175,0.12)] border border-white p-8 sm:p-9">
          {/* CHANGED: welcome heading */}
          <div className="text-center mb-9">
            {/* The logo shows only on small screens, where the left side is hidden */}
            <div className="lg:hidden w-[68px] h-[68px] bg-blue-600 rounded-[20px] flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-500/25 mb-5">
              <Package className="w-9 h-9" />
            </div>

            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Welcome back
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Sign in to your account to continue.
            </p>
          </div>

          {/* Suspended account warning */}
          {wasSuspended && !error && (
            <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl">
              Your account is no longer active. Please contact support if you
              think this is a mistake.
            </div>
          )}

          {/* Login error */}
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />

                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-12 pr-4 py-3.5 bg-[#edf2fc] border border-[#dce5f5] rounded-2xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Password
              </label>

              <PasswordInput
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />

              <p className="mt-2 text-sm text-slate-600">
                Forgot your password? Ask your administrator to reset it.
              </p>
            </div>

            {/* Sign in button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-[15px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-3 transition disabled:opacity-50 mt-2"
            >
              <span>{isLoading ? "Authenticating..." : "Sign In"}</span>

              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Account links */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3 text-center">
            <p className="text-sm text-slate-500">
              Need a staff account?{" "}
              <Link
                href="/register"
                className="text-blue-600 font-semibold underline-offset-4 hover:underline hover:text-blue-700" // CHANGED
              >
                Request one
              </Link>
            </p>

            <p className="text-sm text-slate-500">
              New customer?{" "}
              <Link
                href="/onboarding"
                className="text-blue-600 font-semibold underline-offset-4 hover:underline hover:text-blue-700"
              >
                Get started
              </Link>
            </p>

            {/* Back to the public website */}
            <Link
              href="/"
              className="flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 underline-offset-4 hover:text-blue-700 hover:underline" // CHANGED
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to website</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

// Preserve Suspense for useSearchParams
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#eef4ff]" />}>
      <LoginForm />
    </Suspense>
  );
}
