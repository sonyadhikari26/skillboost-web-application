"use client";

import { useState, useTransition } from "react";
import { updatePasswordAction } from "@/lib/actions/user-action";

export default function PasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (formData: FormData) => {
    const currentPassword = String(formData.get("currentPassword") || "");
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");
    setMessage("");
    setError("");

    startTransition(async () => {
      const result = await updatePasswordAction({ currentPassword, password, confirmPassword });
      if (result.success) {
        setMessage("Password updated successfully");
        return;
      }
      setError(result.message || "Unable to update password");
    });
  };

  return (
    <form action={onSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 shadow-sm">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 shadow-sm">
          {message}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-2 block text-sm font-black text-slate-800">Current Password</span>
          <input
            name="currentPassword"
            type="password"
            minLength={8}
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-black text-slate-800">New Password</span>
          <input
            name="password"
            type="password"
            minLength={8}
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-black text-slate-800">Confirm Password</span>
          <input
            name="confirmPassword"
            type="password"
            minLength={8}
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
            required
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-6">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[#0f2747] px-7 py-3 text-sm font-black text-white shadow-lg shadow-slate-300 transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Updating..." : "Update Password"}
        </button>
      </div>
    </form>
  );
}

