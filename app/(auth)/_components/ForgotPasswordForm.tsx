"use client";

import { useForm } from "react-hook-form";
import { ForgotPasswordFormData, forgotPasswordSchema } from "@/app/(auth)/_components/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import Link from "next/link";
import { handleForgotPassword } from "@/lib/actions/auth-action";
import AuthMarketingPanel from "@/app/(auth)/_components/AuthMarketingPanel";
import Logo from "@/app/_components/Logo";

export default function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    setError("");
    setNotice("");
    startTransition(async () => {
      const result = await handleForgotPassword(data);
      if (result.success) {
        setNotice("If that email is registered, a reset link has been sent to it.");
      } else {
        setError(result.message || "Could not send reset email");
      }
    });
  };

  return (
    <div className="flex min-h-screen bg-white">
      <AuthMarketingPanel />

      <main className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <Logo />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
              Forgot your password?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Enter your email address and we&apos;ll send you a link to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {notice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {notice}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                {...register("email")}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isPending}
              className="w-full rounded-xl bg-indigo-600 p-3 text-sm font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Sending..." : "Send Reset Link"}
            </button>

            <p className="text-center text-sm text-slate-600">
              Remembered your password?{" "}
              <Link
                href="/login"
                className="font-semibold text-indigo-600 hover:text-indigo-500 transition"
              >
                Back to sign in
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
