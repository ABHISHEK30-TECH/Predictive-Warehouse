"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Send,
  ShieldCheck,
  LogIn,
} from "lucide-react";

const steps = [
  {
    icon: Send,
    title: "Send your request",
    text: "Fill in your name, work email and a password.",
  },
  {
    icon: ShieldCheck,
    title: "Administrator approves",
    text: "Your account stays pending until an administrator approves it.",
  },
  {
    icon: LogIn,
    title: "Sign in and start",
    text: "Check stock, forecasts and purchase orders from day one.",
  },
];

const inputBase =
  "h-12 w-full rounded-xl border border-slate-200 bg-blue-50 text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
    } catch (err) {
      setError("We could not send your request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-gradient-to-br from-[#eef4ff] to-[#dbe8ff] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* LEFT: photo and steps (desktop only) */}
      <section className="relative hidden overflow-hidden bg-[#0a1a40] text-white lg:flex lg:flex-col lg:justify-center lg:[clip-path:ellipse(100%_100%_at_0%_50%)]">
        <Image
          src="/warehouse.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
        />
        {/* Dark blue overlay keeps the text readable on the bright photo */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a1a40]/95 via-[#0a1a40]/85 to-[#0a1a40]/40" />

        <div className="relative z-10 flex h-full flex-col justify-between px-14 py-12 xl:px-20">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
              <Package className="h-6 w-6" />
            </div>
            <span className="text-lg font-semibold">Warehouse Intel Agent</span>
          </div>

          <div className="max-w-xl">
            <h1 className="text-5xl font-bold leading-[1.1] tracking-tight xl:text-6xl">
              Join your warehouse team on{" "}
              <span className="text-blue-500">one smart platform.</span>
            </h1>
            <p className="mt-6 max-w-md text-xl leading-snug text-slate-100">
              Request staff access and start working with live stock, forecasts
              and orders.
            </p>
            <div className="mt-8 h-1 w-16 rounded bg-blue-500" />

            <ol className="mt-8 space-y-5">
              {steps.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="flex items-center gap-4">
                  <div className="relative flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-blue-900/70 ring-1 ring-white/10">
                    <Icon className="h-5 w-5 text-white" />
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-xs font-bold">
                      {i + 1}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="text-sm text-slate-200">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div />
        </div>
      </section>

      {/* RIGHT: register card */}
      <section className="relative flex items-center justify-center overflow-hidden px-5 py-10 sm:px-10">
        {/* Soft decorative circles */}
        <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-blue-200/40" />
        <div className="pointer-events-none absolute -bottom-40 right-20 h-96 w-96 rounded-full bg-blue-300/30" />

        <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-blue-900/10 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
              <Package className="h-7 w-7 text-white" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900">
              Request a Staff Account
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Access to warehouse inventory and purchase orders
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-semibold text-slate-900"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  id="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className={`${inputBase} pl-12 pr-4`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-900"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className={`${inputBase} pl-12 pr-4`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-900"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className={`${inputBase} pl-12 pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="department"
                className="mb-2 block text-sm font-semibold text-slate-900"
              >
                Department{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="department"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="For example: Receiving"
                className={`${inputBase} px-4`}
              />
            </div>

            <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-sm text-slate-700">
              <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-blue-600" />
              <p>
                New accounts start with the Inventory Staff role and must be
                approved by an administrator before the first sign-in.
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Sending request..." : "Request Account"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-700">
            Already have credentials?{" "}
            <Link
              href="/login"
              className="font-semibold text-blue-600 underline hover:text-blue-700"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
