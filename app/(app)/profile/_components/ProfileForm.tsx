"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction, type UserProfile } from "@/lib/actions/user-action";
import { useUser } from "@/app/providers/UserProvider";

export default function ProfileForm({ user }: { user: UserProfile }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(user.profileImage || "");
  const { setUser } = useUser();

  const onSubmit = (formData: FormData) => {
    setError("");
    setMessage("");

    const file = formData.get("profileImage");
    if (file instanceof File && file.size === 0) {
      formData.delete("profileImage");
    }

    startTransition(async () => {
      const result = await updateProfileAction(formData);
      if (result.success && result.data) {
        setUser(result.data);
        setPreview(result.data.profileImage || "");
        setMessage(result.message || "Profile updated");
        router.refresh();
        return;
      }
      setError(result.message || "Unable to update profile");
    });
  };

  return (
    <form action={onSubmit} className="space-y-7">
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

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-inner">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white text-3xl font-black text-slate-500 shadow-lg shadow-slate-300/60 ring-1 ring-slate-200">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="max-w-md">
            <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-700">Profile Photo</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Upload a clear image for your account profile. It will stay visible across your dashboard.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-cyan-200 bg-white px-5 py-3 text-sm font-black text-cyan-700 shadow-sm transition hover:bg-cyan-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5h1.5L9.75 5.25h4.5l1.5 2.25h1.5A2.25 2.25 0 0 1 19.5 9.75v6A2.25 2.25 0 0 1 17.25 18h-10.5A2.25 2.25 0 0 1 4.5 15.75v-6A2.25 2.25 0 0 1 6.75 7.5Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 12.75a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
              </svg>
              Choose Image
            </button>
            <input
              ref={fileInputRef}
              name="profileImage"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setPreview(URL.createObjectURL(file));
              }}
            />
            <p className="mt-2 text-sm font-medium text-slate-500">JPG, PNG, WEBP, or GIF up to 5 MB.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-black text-slate-800">Full Name</span>
          <input
            name="name"
            defaultValue={user.name}
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-black text-slate-800">Email Address</span>
          <input
            name="email"
            type="email"
            defaultValue={user.email}
            className="w-full rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
            required
          />
        </label>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <span className="text-sm font-black text-slate-800">Role</span>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-cyan-100 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-cyan-800">
            {user.role}
          </span>
          <p className="text-sm font-semibold text-slate-600">
            Role changes are managed by an admin so account permissions stay controlled.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-4 border-t border-slate-200 pt-6">
        <button
          type="reset"
          className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
        >
          Discard Changes
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[#0f2747] px-7 py-3 text-sm font-black text-white shadow-lg shadow-slate-300 transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save Account Details"}
        </button>
      </div>
    </form>
  );
}
