import Link from "next/link";
import { handleLogoutUser } from "@/lib/actions/auth-action";
import type { UserProfile } from "@/lib/actions/user-action";

function NavIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300">
      {children}
    </span>
  );
}

function Avatar({ user, size = "md" }: { user: UserProfile; size?: "sm" | "md" }) {
  const classes = size === "sm" ? "h-11 w-11 text-sm" : "h-24 w-24 text-3xl";
  const initial = (user.name || user.email || "U").charAt(0).toUpperCase();

  return (
    <div className={`${classes} flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-cyan-600 font-bold text-white shadow-lg shadow-cyan-950/15 ring-4 ring-white`}>
      {user.profileImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.profileImage} alt={user.name} className="h-full w-full object-cover" />
      ) : (
        initial
      )}
    </div>
  );
}

export default function ProfileShell({
  user,
  title,
  description,
  active,
  children,
}: {
  user: UserProfile;
  title: string;
  description: string;
  active: "profile" | "password";
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#eef3f8] text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[288px_1fr]">
        <aside className="hidden bg-[#172b4d] px-5 py-8 text-white shadow-2xl shadow-slate-950/20 lg:flex lg:flex-col">
          <Link href="/dashboard" className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-500 text-lg font-black">
              SB
            </span>
            <span>
              <span className="block text-2xl font-black tracking-tight">SkillBoost</span>
              <span className="block text-xs font-bold uppercase tracking-[0.22em] text-slate-300">
                Learning Hub
              </span>
            </span>
          </Link>

          <nav className="mt-14 space-y-2">
            <Link href="/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
              <NavIcon>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
                </svg>
              </NavIcon>
              Dashboard
            </Link>
            <Link href="/profile" className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${active === "profile" ? "bg-cyan-500 text-white shadow-lg shadow-cyan-950/20" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <NavIcon>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0" />
                </svg>
              </NavIcon>
              Profile
            </Link>
            <Link href="/profile/password" className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${active === "password" ? "bg-cyan-500 text-white shadow-lg shadow-cyan-950/20" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <NavIcon>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7.75a4.5 4.5 0 0 0-9 0v2.75M6.75 10.5h10.5A1.75 1.75 0 0 1 19 12.25v6A1.75 1.75 0 0 1 17.25 20H6.75A1.75 1.75 0 0 1 5 18.25v-6a1.75 1.75 0 0 1 1.75-1.75Z" />
                </svg>
              </NavIcon>
              Password
            </Link>
          </nav>

          <div className="mt-auto rounded-lg bg-white/10 p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-blue-200">Current Role</p>
            <p className="mt-2 text-lg font-bold capitalize">{user.role}</p>
            <Link href="/profile" className="mt-4 block rounded-lg bg-cyan-500 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-cyan-400">
              Update Account
            </Link>
          </div>

          <form action={handleLogoutUser} className="mt-5">
            <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
              <NavIcon>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.75A1.75 1.75 0 0 0 14 4H6.75A1.75 1.75 0 0 0 5 5.75v12.5A1.75 1.75 0 0 0 6.75 20H14a1.75 1.75 0 0 0 1.75-1.75V15M12 12h7m0 0-2.25-2.25M19 12l-2.25 2.25" />
                </svg>
              </NavIcon>
              Logout
            </button>
          </form>
        </aside>

        <section className="min-w-0">
          <header className="border-b border-slate-200 bg-white/85 shadow-sm backdrop-blur">
            <div className="flex h-20 items-center justify-between gap-4 px-5 lg:px-10">
              <Link href="/dashboard" className="font-black text-cyan-700 lg:hidden">
                SkillBoost
              </Link>
              <div className="hidden md:block">
                <p className="text-sm font-black uppercase tracking-[0.18em] text-cyan-700">Profile Workspace</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">Manage account information</p>
              </div>
              <div className="ml-auto flex items-center gap-4">
                <Link href="/dashboard" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm transition hover:border-cyan-200 hover:text-cyan-700">
                  Dashboard
                </Link>
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-bold text-slate-950">{user.name}</p>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{user.role}</p>
                </div>
                <Avatar user={user} size="sm" />
              </div>
            </div>
          </header>

          <div className="px-5 py-8 lg:px-10 lg:py-12">
            <div className="mx-auto max-w-5xl">
              <div className="mb-8 rounded-2xl bg-[#0f2747] p-6 text-white shadow-2xl shadow-slate-900/20 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-6">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-200">Account Settings</p>
                    <h1 className="mt-3 text-3xl font-black tracking-tight">{title}</h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">{description}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
                <div className="rounded-2xl border border-white bg-white p-6 shadow-xl shadow-slate-300/50">
                  <Avatar user={user} />
                  <h2 className="mt-5 text-xl font-black text-slate-950">{user.name}</h2>
                  <p className="mt-1 break-words text-sm font-medium text-slate-500">{user.email}</p>
                  <span className="mt-4 inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-cyan-700">
                    {user.role}
                  </span>
                </div>

                <div className="rounded-2xl border border-white bg-white p-6 shadow-xl shadow-slate-300/50 sm:p-8">
                  {children}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
