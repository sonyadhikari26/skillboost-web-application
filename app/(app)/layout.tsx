import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserData } from "@/lib/cookies";
import { handleLogoutUser } from "@/lib/actions/auth-action";
import { SidebarNav, type SidebarNavItem } from "@/app/(app)/_components/SidebarNav";

const NAV_ITEMS: SidebarNavItem[] = [
  { href: "/dashboard", label: "Dashboard", key: "dashboard", group: "main" },
  { href: "/courses", label: "Course Catalog", key: "courses", group: "main" },
  { href: "/my-learning", label: "My Learning", key: "my-learning", group: "main" },
  { href: "/assignments", label: "Assignments", key: "assignments", group: "main" },
  { href: "/materials", label: "Resources", key: "resources", group: "main" },
  { href: "/study-groups", label: "Study Groups", key: "study-groups", group: "main" },
  { href: "/ai-assistant", label: "AI Assistant", key: "ai-assistant", group: "main" },
  { href: "/messages", label: "Messages", key: "messages", group: "account" },
  { href: "/notifications", label: "Notifications", key: "notifications", group: "account" },
  { href: "/profile", label: "Profile Settings", key: "profile", group: "account" },
];

const ADMIN_NAV_ITEM: SidebarNavItem = { href: "/admin/users", label: "Admin Users", key: "admin-users", group: "account" };

function initialsFromName(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUserData();
  if (!user) {
    redirect("/login");
  }

  const displayName = (user?.name || user?.email || "Student") as string;
  const role = (user?.role || "student") as string;
  const initials = initialsFromName(displayName) || "SB";
  const navItems = role === "admin" ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[300px_1fr]">
        <aside className="hidden border-r border-slate-200 bg-white px-5 py-8 lg:flex lg:flex-col">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-white">
              {initials}
            </span>
            <span>
              <span className="block text-xl font-black tracking-tight text-slate-950">SkillBoost</span>
              <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">
                SAAS LMS PORTAL
              </span>
            </span>
          </Link>

          <SidebarNav items={navItems} />

          <div className="mt-auto rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-white">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-black text-slate-950">{displayName}</p>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{role}</p>
              </div>
            </div>

            <form action={handleLogoutUser} className="mt-4">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-black text-white transition hover:bg-slate-800"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.75A1.75 1.75 0 0 0 14 4H6.75A1.75 1.75 0 0 0 5 5.75v12.5A1.75 1.75 0 0 0 6.75 20H14a1.75 1.75 0 0 0 1.75-1.75V15M12 12h7m0 0-2.25-2.25M19 12l-2.25 2.25" />
                </svg>
                Logout
              </button>
            </form>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="flex h-20 items-center gap-3 px-5 lg:px-10">
              <Link href="/dashboard" className="font-black text-slate-950 lg:hidden">
                SkillBoost
              </Link>

              <form action="/search" className="relative hidden flex-1 md:block">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                  </svg>
                </span>
                <input
                  name="q"
                  type="search"
                  placeholder="Search courses, lessons, tutors, resources..."
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-cyan-300 focus:bg-white"
                />
              </form>

              <div className="ml-auto flex items-center gap-2">
                <Link
                  href="/notifications"
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                  aria-label="Notifications"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082A4.5 4.5 0 0 1 9.143 17.082M18 8.25a6 6 0 1 0-12 0c0 7-3 6-3 6h18s-3 1-3-6Z" />
                  </svg>
                </Link>

                <Link
                  href="/messages"
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                  aria-label="Messages"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 12a8.25 8.25 0 0 1-8.25 8.25H7.5L2.25 21.75V13.5A8.25 8.25 0 1 1 21.75 12Z" />
                  </svg>
                </Link>

                <Link
                  href="/profile"
                  className="hidden h-11 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-950 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:flex"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-white">
                    {initials}
                  </span>
                  <span className="max-w-[160px] truncate">{displayName}</span>
                </Link>

                <Link
                  href="/courses"
                  className="ml-1 hidden items-center justify-center rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-slate-800 md:inline-flex"
                >
                  Upgrade to Pro
                </Link>
              </div>
            </div>
          </header>

          <div className="px-5 py-8 lg:px-10 lg:py-10">{children}</div>
        </section>
      </div>
    </div>
  );
}
