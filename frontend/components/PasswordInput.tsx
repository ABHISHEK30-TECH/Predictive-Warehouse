"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { twMerge } from "tailwind-merge";

type PasswordInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
>;

// A password field with a lock icon and an eye button that shows or hides the text.
// The password is hidden by default.
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={twMerge(
          // The last class hides the "reveal" button that Microsoft Edge adds, so there is only one eye
          "w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition [&::-ms-reveal]:hidden",
          className,
        )}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-3 top-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
