import { getUserData } from "@/lib/cookies";
import { redirect } from "next/navigation";
import Link from "next/link";
import { handleLogoutUser } from "@/lib/actions/auth-action";
import type { UserProfile } from "@/lib/actions/user-action";

const statCards = [
  { label: "Active Courses", value: "04", tone: "bg-blue-50 text-blue-700" },
  { label: "Hours Learned", value: "18", tone: "bg-cyan-50 text-cyan-700" },
  { label: "Tasks Due", value: "03", tone: "bg-amber-50 text-amber-700" },
];

const courses = [
  { title: "Web Development Basics", progress: 72, tag: "Frontend" },
  { title: "Database Fundamentals", progress: 48, tag: "Backend" },
  { title: "UI Design Practice", progress: 64, tag: "Design" },
];

const activities = [
  "Continue your current learning path",
  "Review saved course materials",
  "Check upcoming mentor sessions",
];

export default async function DashboardPage() {
  const user = await getUserData();

  if (!user) {
    redirect("/login");
  }

  const profile = user as UserProfile;
  const displayName = profile.name || profile.email;

  return (
    <main className="min-h-screen bg-[#eef3f8]">
      <header className="border-b border-slate-200 bg-white/90 shadow-sm backdrop-blur">
        <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-cyan-600 font-black text-white shadow-lg shadow-cyan-900/20">
              SB
            </span>
            <span>
              <span className="block text-xl font-black tracking-tight text-slate-950">SkillBoost</span>
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Learning Hub</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {profile.role === "admin" && (
              <Link
                href="/admin/users"
                className="rounded-lg bg-cyan-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-cyan-800"
              >
                Admin Panel
              </Link>
            )}
            <Link
              href="/profile"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-cyan-700 shadow-sm transition hover:border-cyan-200 hover:bg-cyan-50"
              aria-label="Open profile page"
            >
              <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0" />
              </svg>
            </Link>
            <form action={handleLogoutUser}>
              <button
                type="submit"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50 hover:text-red-600"
              >
                Logout
              </button>
            </form>
          </div>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8 rounded-2xl bg-[#0f2747] p-7 text-white shadow-2xl shadow-slate-900/20 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-200">
            SkillBoost Workspace
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black tracking-tight">
                Welcome back, {displayName}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                Track your learning progress, continue courses, and keep your study routine moving.
              </p>
            </div>
            <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-cyan-100">
              {profile.role}
            </span>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {statCards.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white bg-white p-6 shadow-xl shadow-slate-300/50">
              <div className={`inline-flex rounded-lg px-3 py-2 text-sm font-black ${stat.tone}`}>
                {stat.value}
              </div>
              <p className="mt-4 text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-2xl border border-white bg-white p-6 shadow-xl shadow-slate-300/50">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-700">Courses</p>
                <h2 className="mt-2 text-xl font-black text-slate-950">Continue Learning</h2>
              </div>
            </div>

            <div className="space-y-4">
              {courses.map((course) => (
                <div key={course.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-black text-slate-950">{course.title}</h3>
                      <p className="mt-1 text-sm font-semibold text-slate-500">{course.tag}</p>
                    </div>
                    <span className="text-sm font-black text-cyan-700">{course.progress}%</span>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-cyan-600" style={{ width: `${course.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white bg-white p-6 shadow-xl shadow-slate-300/50">
            <p className="text-sm font-black uppercase tracking-[0.16em] text-cyan-700">Today</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">Quick Focus</h2>
            <div className="mt-5 space-y-3">
              {activities.map((activity) => (
                <div key={activity} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-slate-700">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-500" />
                  {activity}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
