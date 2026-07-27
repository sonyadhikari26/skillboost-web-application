import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { fetchAssignmentDetails, submitStudentAssignment } from "@/lib/actions/student-action";
import ActionForm from "@/app/(app)/_components/ActionForm";

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  const assignment = await fetchAssignmentDetails(assignmentId);

  if (!assignment) {
    notFound();
  }

  async function submitAction(formData: FormData) {
    "use server";
    const file = formData.get("submission");
    if (!file || !(file instanceof File) || file.size === 0) {
      return { success: false, message: "Please choose a file to submit" };
    }

    const notes = String(formData.get("notes") || "");
    const payload = new FormData();
    payload.set("submission", file);
    if (notes.trim()) payload.set("notes", notes.trim());

    const result = await submitStudentAssignment(assignmentId, payload);
    if (!result.success) return result;
    revalidatePath(`/assignments/${assignmentId}`);
    revalidatePath("/assignments");
    revalidatePath("/dashboard");
    redirect(`/assignments/${assignmentId}`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">{assignment.courseTitle}</p>
            <h1 className="mt-3 text-3xl font-black text-slate-950">{assignment.title}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">{assignment.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
              <span>Due {new Date(assignment.dueDate).toLocaleString()}</span>
              <span>•</span>
              <span>Max score {assignment.maxScore}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/ai-assistant?context=assignment&assignmentId=${assignmentId}`}
              className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
            >
              Ask AI
            </Link>
            <Link
              href="/assignments"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              Back
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Attachments</p>
          <div className="mt-4 space-y-2">
            {assignment.attachments.length ? (
              assignment.attachments.map((file) => (
                <a
                  key={file.url}
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-white"
                >
                  {file.title}
                </a>
              ))
            ) : (
              <p className="text-sm text-slate-600">No attachments.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Submission</p>

            {assignment.submission ? (
              <div className="mt-4 rounded-3xl bg-slate-50 p-5">
                <p className="text-sm font-black text-slate-950">{assignment.submission.fileName}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                  Status: {assignment.submission.status}
                </p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                  Submitted: {new Date(assignment.submission.submittedAt).toLocaleString()}
                </p>
                {assignment.submission.grade !== null ? (
                  <p className="mt-2 text-sm font-black text-emerald-700">Grade: {assignment.submission.grade}</p>
                ) : null}
                {assignment.submission.feedback ? (
                  <p className="mt-3 text-sm text-slate-700">Feedback: {assignment.submission.feedback}</p>
                ) : null}
                <a
                  href={assignment.submission.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white hover:bg-slate-800"
                >
                  View uploaded file
                </a>
              </div>
            ) : (
              <div className="mt-4 rounded-3xl bg-slate-50 p-5 text-sm text-slate-700">No submission yet.</div>
            )}

            <ActionForm action={submitAction} className="mt-5">
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-700">
                  Upload file
                  <input
                    name="submission"
                    type="file"
                    required
                    className="mt-2 block w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900"
                  />
                </label>
                <label className="block text-sm font-semibold text-slate-700">
                  Notes (optional)
                  <textarea
                    name="notes"
                    rows={3}
                    className="mt-2 w-full rounded-3xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
                    placeholder="Add a short note for your tutor..."
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                >
                  Submit assignment
                </button>
              </div>
            </ActionForm>
          </div>
        </div>
      </div>
    </div>
  );
}
