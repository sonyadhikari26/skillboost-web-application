import ProfileForm from "@/app/profile/ProfileForm";
import ProfileShell from "@/app/profile/ProfileShell";
import { fetchProfile } from "@/lib/actions/user-action";
import Link from "next/link";

export default async function ProfilePage() {
  const user = await fetchProfile();

  return (
    <ProfileShell
      user={user}
      title="Profile Settings"
      description="Load your saved details, update account information, and upload a profile image."
      active="profile"
    >
      <div className="space-y-8">
        <ProfileForm user={user} />

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-inner sm:p-6">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-700">Password</p>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Change your account password on a separate secure page.
            </p>
          </div>
          <Link
            href="/profile/password"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f2747] px-5 py-3 text-sm font-black text-white shadow-lg shadow-slate-300 transition hover:bg-cyan-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7.75a4.5 4.5 0 0 0-9 0v2.75M6.75 10.5h10.5A1.75 1.75 0 0 1 19 12.25v6A1.75 1.75 0 0 1 17.25 20H6.75A1.75 1.75 0 0 1 5 18.25v-6a1.75 1.75 0 0 1 1.75-1.75Z" />
            </svg>
            Change Password
          </Link>
        </div>
      </div>
    </ProfileShell>
  );
}
