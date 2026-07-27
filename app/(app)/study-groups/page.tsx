import Link from "next/link";
import { revalidatePath } from "next/cache";
import { fetchStudyGroups, joinStudyGroup, leaveStudyGroup } from "@/lib/actions/student-action";
import ActionForm from "@/app/(app)/_components/ActionForm";

export default async function StudyGroupsPage() {
  const groups = await fetchStudyGroups();

  async function joinAction(formData: FormData) {
    "use server";
    const groupId = String(formData.get("groupId") || "");
    if (!groupId) return { success: false, message: "Missing group id" };
    const result = await joinStudyGroup(groupId);
    if (result.success) {
      revalidatePath("/study-groups");
      revalidatePath(`/study-groups/${groupId}`);
      revalidatePath("/messages");
    }
    return result;
  }

  async function leaveAction(formData: FormData) {
    "use server";
    const groupId = String(formData.get("groupId") || "");
    if (!groupId) return { success: false, message: "Missing group id" };
    const result = await leaveStudyGroup(groupId);
    if (result.success) {
      revalidatePath("/study-groups");
      revalidatePath(`/study-groups/${groupId}`);
      revalidatePath("/messages");
    }
    return result;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Study Groups</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">Join peer discussions</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            Stay connected with classmates, share resources, and coordinate study sessions.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {groups.length ? (
          groups.map((group) => (
            <article key={group.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-slate-950">{group.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{group.description}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.2em] ${
                    group.joined ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {group.joined ? "Joined" : "Open"}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-slate-600">
                <p>{group.membersCount} members</p>
                <p>{group.postsCount} posts</p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link href={`/study-groups/${group.id}`} className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400">
                  Open Group
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  {group.joined ? (
                    <ActionForm action={leaveAction}>
                      <input type="hidden" name="groupId" value={group.id} />
                      <button
                        type="submit"
                        className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-slate-800"
                      >
                        Leave
                      </button>
                    </ActionForm>
                  ) : (
                    <ActionForm action={joinAction}>
                      <input type="hidden" name="groupId" value={group.id} />
                      <button
                        type="submit"
                        className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-slate-800"
                      >
                        Join
                      </button>
                    </ActionForm>
                  )}

                  <Link
                    href={`/messages/${encodeURIComponent(`group:${group.id}`)}`}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-slate-700 transition hover:bg-slate-50"
                  >
                    Chat
                  </Link>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No groups yet</p>
            <p className="mt-4 text-slate-600">Groups will appear once you enroll in courses.</p>
          </div>
        )}
      </div>
    </div>
  );
}
