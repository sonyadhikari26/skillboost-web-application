import { getUserData } from "@/lib/cookies";
import { redirect } from "next/navigation";
import { handleLogoutUser } from "@/lib/actions/auth-action";

export default async function DashboardPage() {
  const user = await getUserData();

  if (!user) {
    redirect("/login");
  }

  const displayName = user.name || user.email;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-slate-600">
          Welcome, <span className="font-medium text-slate-900">{displayName}</span>
        </p>

        <form action={handleLogoutUser} className="mt-6">
          <button
            type="submit"
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Logout
          </button>
        </form>
      </div>
    </div>
  );
}
