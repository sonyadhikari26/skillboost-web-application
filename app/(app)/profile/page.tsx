import Link from "next/link";
import { fetchProfile } from "@/lib/actions/user-action";
import ProfileForm from "@/app/(app)/profile/_components/ProfileForm";

export default async function ProfilePage() {
  const user = await fetchProfile();
  const isTutorLike = user.role === "tutor" || user.role === "admin";
  const accountLinks = isTutorLike
    ? [
        { href: "/courses", label: "Course Portfolio", text: "Create, publish, and review courses connected to student dashboards." },
        { href: "/materials", label: "Resource Library", text: "Upload course resources and publish materials for enrolled students." },
        { href: "/assignments", label: "Assignment Center", text: "Create deadlines and review student submission activity." },
        { href: "/messages", label: "Student Messages", text: "Continue conversations with learners and groups." },
      ]
    : [
        { href: "/my-learning", label: "My Learning", text: "Resume enrolled courses and continue active lessons." },
        { href: "/materials", label: "Saved Resources", text: "Open course materials shared by your tutors." },
        { href: "/assignments", label: "Assignments", text: "Submit pending work and check grades or feedback." },
        { href: "/messages", label: "Tutor Messages", text: "Ask tutors questions and follow course conversations." },
      ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl bg-[#0f2747] p-6 text-white shadow-2xl shadow-slate-900/20 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-200">Account Settings</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Profile Settings</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Load your saved details, update account information, and upload a profile image.
        </p>
      </div>

      <div className="rounded-2xl border border-white bg-white p-6 shadow-xl shadow-slate-300/50 sm:p-8">
        <ProfileForm user={user} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">
              {isTutorLike ? "Tutor Account" : "Student Account"}
            </p>
            <h2 className="mt-3 text-2xl font-black text-slate-950">Account tools</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Your account section connects profile, security, messages, notifications, and your role-specific workspace.
            </p>
          </div>
          <Link
            href="/notifications"
            className="rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
          >
            Notifications
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {accountLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-cyan-300 hover:bg-white"
            >
              <p className="font-black text-slate-950">{item.label}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-inner sm:p-6">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-700">Password</p>
          <p className="mt-2 text-sm font-semibold text-slate-600">Change your account password on a separate secure page.</p>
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
  );
}
