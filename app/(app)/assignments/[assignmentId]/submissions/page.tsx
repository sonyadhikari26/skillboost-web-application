import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { fetchSubmissionsForAssignment, fetchTutorAssignmentById, gradeSubmission } from "@/lib/actions/tutor-action";
import ActionForm from "@/app/(app)/_components/ActionForm";

export default async function AssignmentSubmissionsPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  const assignment = await fetchTutorAssignmentById(assignmentId);

  if (!assignment) {
    notFound();
  }

  const submissions = await fetchSubmissionsForAssignment(assignmentId);

  async function gradeAction(formData: FormData) {
    "use server";
    const submissionId = String(formData.get("submissionId") || "");
    const grade = Number(formData.get("grade"));
    const feedback = String(formData.get("feedback") || "");
    if (!submissionId || !Number.isFinite(grade)) {
      return { success: false, message: "A valid grade is required" };
    }
    const result = await gradeSubmission(submissionId, { grade, feedback });
    if (result.success) {
      revalidatePath(`/assignments/${assignmentId}/submissions`);
      revalidatePath(`/assignments/${assignmentId}`);
    }
    return result;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">{assignment.courseTitle}</p>
            <h1 className="mt-3 text-3xl font-black text-slate-950">{assignment.title}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">{assignment.description}</p>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
              Max score {assignment.maxScore}
            </p>
          </div>
          <Link
            href="/assignments"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
          >
            Back
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        {submissions.length ? (
          submissions.map((submission) => (
            <div key={submission.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-black text-slate-950">{submission.student.name}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">{submission.student.email}</p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                    Submitted {new Date(submission.submittedAt).toLocaleString()}
                  </p>
                  {submission.notes ? <p className="mt-3 text-sm text-slate-700">Notes: {submission.notes}</p> : null}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                    {submission.status}
                  </span>
                  <a
                    href={submission.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white hover:bg-slate-800"
                  >
                    View {submission.fileName}
                  </a>
                </div>
              </div>

              <ActionForm action={gradeAction} className="mt-5 rounded-3xl bg-slate-50 p-4">
                <input type="hidden" name="submissionId" value={submission.id} />
                <div className="grid gap-3 sm:grid-cols-[140px_1fr_140px]">
                  <input
                    name="grade"
                    type="number"
                    min={0}
                    max={assignment.maxScore}
                    required
                    defaultValue={submission.grade ?? ""}
                    placeholder={`0-${assignment.maxScore}`}
                    className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
                  />
                  <input
                    name="feedback"
                    defaultValue={submission.feedback}
                    placeholder="Feedback for the student..."
                    className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
                  />
                  <button
                    type="submit"
                    className="h-11 rounded-2xl bg-cyan-500 px-4 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                  >
                    {submission.status === "graded" ? "Update grade" : "Grade"}
                  </button>
                </div>
              </ActionForm>
            </div>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No submissions yet</p>
            <p className="mt-4 text-slate-600">Submissions will appear here once students turn in their work.</p>
          </div>
        )}
      </div>
    </div>
  );
}
