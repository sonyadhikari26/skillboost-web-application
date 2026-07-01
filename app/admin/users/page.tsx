import { getUserData } from "@/lib/cookies";
import { redirect } from "next/navigation";
import { listAdminUsers } from "@/lib/actions/admin-user-action";
import AdminUsersPanel from "./AdminUsersPanel";
import type { UserProfile } from "@/lib/actions/user-action";

export default async function AdminUsersPage() {
  const user = (await getUserData()) as UserProfile | null;

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    redirect("/dashboard");
  }

  const initial = await listAdminUsers({ page: 1, limit: 10 });

  return <AdminUsersPanel initialUsers={initial.users} initialMeta={initial.meta} />;
}
