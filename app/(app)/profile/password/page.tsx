import Link from "next/link";
import PasswordForm from "@/app/(app)/profile/_components/PasswordForm";

export default function PasswordPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl bg-[#0f2747] p-6 text-white shadow-2xl shadow-slate-900/20 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-200">Account Security</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Change Password</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Update your password to keep your learning account protected.
        </p>
      </div>

      <div className="rounded-2xl border border-white bg-white p-6 shadow-xl shadow-slate-300/50 sm:p-8">
        <PasswordForm />
        <div className="mt-8 flex justify-end">
          <Link
            href="/profile"
            className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 shadow-sm transition hover:border-cyan-200 hover:text-cyan-700"
          >
            Back to Profile
          </Link>
        </div>
      </div>
    </div>
  );
}

