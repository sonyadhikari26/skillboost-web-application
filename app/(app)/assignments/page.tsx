import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUserData } from "@/lib/cookies";
import { fetchTutorDashboardCourses } from "@/lib/actions/dashboard-action";
import { fetchAssignments } from "@/lib/actions/student-action";
import {
  createTutorAssignment,
  deleteTutorAssignment,
  fetchTutorAssignmentById,
  fetchTutorAssignments,
  updateTutorAssignment,
} from "@/lib/actions/tutor-action";
import ActionForm from "@/app/(app)/_components/ActionForm";

export default async function AssignmentsPage({
  searchParams,
}: {
  searchParams?: Promise<{ edit?: string }>;
}) {
  const query = await searchParams;
  const user = await getUserData();
  const isTutorLike = user?.role === "tutor" || user?.role === "admin";
  const assignments = isTutorLike ? await fetchTutorAssignments() : await fetchAssignments();
  const tutorCourses = isTutorLike ? await fetchTutorDashboardCourses() : [];
  const editingAssignment = isTutorLike && query?.edit ? await fetchTutorAssignmentById(query.edit) : null;

  async function createAssignmentAction(formData: FormData) {
    "use server";
    await createTutorAssignment(formData);
    revalidatePath("/assignments");
    revalidatePath("/dashboard");
  }

  async function updateAssignmentAction(formData: FormData) {
    "use server";
    const assignmentId = String(formData.get("assignmentId") || "");
    if (!assignmentId) return { success: false, message: "Missing assignment id" };
    const result = await updateTutorAssignment(assignmentId, formData);
    if (!result.success) return result;
    revalidatePath("/assignments");
    revalidatePath("/dashboard");
    redirect("/assignments");
  }

  async function deleteAssignmentAction(formData: FormData) {
    "use server";
    const assignmentId = String(formData.get("assignmentId") || "");
    if (!assignmentId) return { success: false, message: "Missing assignment id" };
    const result = await deleteTutorAssignment(assignmentId);
    if (result.success) {
      revalidatePath("/assignments");
      revalidatePath("/dashboard");
    }
    return result;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Assignments</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">
            {isTutorLike ? "Create assignments and review deadlines" : "Upcoming tasks and deadlines"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            {isTutorLike
              ? "Published assignments appear on enrolled students' dashboards and submission pages."
              : "Review your current assignments and open one to continue your learning streak."}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>

      {isTutorLike ? (
        <form action={createAssignmentAction} className="grid gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">New assignment</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">Publish task to enrolled students</h2>
          </div>
          <select name="courseId" required className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300">
            <option value="">Select course</option>
            {tutorCourses.map((course) => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
          <input name="title" required placeholder="Assignment title" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
          <input name="dueDate" required type="date" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
          <input name="maxScore" type="number" min="1" defaultValue="100" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
          <textarea name="description" required placeholder="Instructions" className="min-h-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
          <label className="flex items-center gap-3 text-sm font-black text-slate-700">
            <input name="isPublished" type="checkbox" className="h-4 w-4 accent-cyan-500" />
            Publish immediately
          </label>
          <button type="submit" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 lg:justify-self-end">
            Save assignment
          </button>
        </form>
      ) : null}

      {editingAssignment ? (
        <ActionForm action={updateAssignmentAction} className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="lg:col-span-2 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Edit assignment</p>
                <h2 className="mt-2 text-xl font-black text-slate-950">{editingAssignment.title}</h2>
              </div>
              <Link href="/assignments" className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-50">
                Cancel
              </Link>
            </div>
            <input type="hidden" name="assignmentId" value={editingAssignment.id} />
            <input name="title" required defaultValue={editingAssignment.title} placeholder="Assignment title" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
            <input
              name="dueDate"
              required
              type="date"
              defaultValue={editingAssignment.dueDate ? editingAssignment.dueDate.slice(0, 10) : ""}
              className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300"
            />
            <input name="maxScore" type="number" min="1" defaultValue={editingAssignment.maxScore} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
            <textarea name="description" required defaultValue={editingAssignment.description} placeholder="Instructions" className="min-h-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
            <label className="flex items-center gap-3 text-sm font-black text-slate-700">
              <input name="isPublished" type="checkbox" defaultChecked={editingAssignment.isPublished} className="h-4 w-4 accent-cyan-500" />
              Published
            </label>
            <button type="submit" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 lg:justify-self-end">
              Save changes
            </button>
          </div>
        </ActionForm>
      ) : null}

      <div className="grid gap-6">
        {assignments.length > 0 ? (
          assignments.map((assignment) => (
            <article key={assignment.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{assignment.courseTitle}</p>
                  <h2 className="mt-3 text-xl font-black text-slate-950">{assignment.title}</h2>
                </div>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                  {String(assignment.status).toUpperCase()}
                </span>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                {"description" in assignment ? assignment.description : `Max score: ${assignment.maxScore}`}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                <p>Due {new Date(assignment.dueDate).toLocaleDateString()}</p>
                {!isTutorLike ? (
                  <Link
                    href={`/assignments/${assignment.id}`}
                    className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-slate-800"
                  >
                    Open assignment
                  </Link>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/assignments/${assignment.id}/submissions`}
                      className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-slate-800"
                    >
                      Review submissions
                    </Link>
                    <Link
                      href={`/assignments?edit=${assignment.id}`}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-slate-700 transition hover:bg-slate-50"
                    >
                      Edit
                    </Link>
                    <ActionForm
                      action={deleteAssignmentAction}
                      confirmMessage={`Delete "${assignment.title}"? This cannot be undone.`}
                    >
                      <input type="hidden" name="assignmentId" value={assignment.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-red-700 transition hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </ActionForm>
                  </div>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">Nothing due</p>
            <p className="mt-4 text-slate-600">
              Assignments appear after you enroll in courses and your tutor publishes tasks.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
