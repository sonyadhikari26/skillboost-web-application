import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { completeLesson, fetchLesson } from "@/lib/actions/student-action";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;
  const details = await fetchLesson(courseId, lessonId);

  if (!details) {
    notFound();
  }

  async function completeAction(formData: FormData) {
    "use server";
    const minutesSpent = Number(formData.get("minutesSpent") || 0);
    await completeLesson(courseId, lessonId, Number.isFinite(minutesSpent) ? minutesSpent : 0);
    revalidatePath("/dashboard");
    revalidatePath("/my-learning");
    revalidatePath(`/courses/${courseId}`);
    redirect(`/courses/${courseId}`);
  }

  const lesson = details.lesson;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">{details.courseTitle}</p>
            <h1 className="mt-3 text-3xl font-black text-slate-950">{lesson.title}</h1>
            {lesson.description ? <p className="mt-3 text-sm text-slate-600">{lesson.description}</p> : null}
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
              <span>{lesson.moduleTitle}</span>
              <span>•</span>
              <span>{lesson.durationMinutes} min</span>
              <span>•</span>
              <span>{details.progress.completed ? "Completed" : "In progress"}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/ai-assistant?context=lesson&courseId=${courseId}&lessonId=${lessonId}`}
              className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
            >
              Ask AI
            </Link>
            <Link
              href={`/courses/${courseId}`}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              Back to course
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Lesson content</p>
          <div className="mt-4 space-y-4 text-sm leading-7 text-slate-700">
            {lesson.imageUrl ? (
              <img
                src={lesson.imageUrl}
                alt={lesson.title}
                className="h-64 w-full rounded-3xl object-cover"
              />
            ) : null}
            <div className="whitespace-pre-wrap rounded-3xl bg-slate-50 p-5 text-slate-700">
              {lesson.content || "Lesson content will appear here once added by the tutor."}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Progress</p>
            <div className="mt-5 rounded-3xl bg-slate-50 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">Overall progress</span>
                <span className="text-sm font-black text-slate-950">{details.progress.overallProgress}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-cyan-600" style={{ width: `${details.progress.overallProgress}%` }} />
              </div>
              <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
                <span>{details.progress.completedLessons} completed</span>
                <span>{details.progress.remainingLessons} remaining</span>
              </div>
            </div>

            {!details.progress.completed ? (
              <form action={completeAction} className="mt-5 space-y-3">
                <label className="block text-sm font-semibold text-slate-700">
                  Minutes spent (optional)
                  <input
                    name="minutesSpent"
                    type="number"
                    min={0}
                    max={600}
                    defaultValue={lesson.durationMinutes || 10}
                    className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
                >
                  Mark as completed
                </button>
              </form>
            ) : (
              <div className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-700">
                This lesson is completed.
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Attachments</p>
            <div className="mt-4 space-y-2">
              {lesson.attachments?.length ? (
                lesson.attachments.map((attachment) => (
                  <a
                    key={attachment.url}
                    href={attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-white"
                  >
                    {attachment.title}
                  </a>
                ))
              ) : (
                <p className="text-sm text-slate-600">No attachments for this lesson.</p>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Resources</p>
            <div className="mt-4 space-y-2">
              {details.resources?.length ? (
                details.resources.map((resource) => (
                  <a
                    key={resource.id}
                    href={resource.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-white"
                  >
                    {resource.title}
                  </a>
                ))
              ) : (
                <p className="text-sm text-slate-600">No resources linked to this lesson.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
