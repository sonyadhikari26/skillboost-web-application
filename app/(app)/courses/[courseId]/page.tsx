import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { addBookmark, cancelEnrollment, enrollInCourse, fetchStudentCourseDetails } from "@/lib/actions/student-action";

export default async function CourseDetailsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const details = await fetchStudentCourseDetails(courseId);

  if (!details) {
    notFound();
  }

  async function enrollAction() {
    "use server";
    await enrollInCourse(courseId);
    revalidatePath("/courses");
    revalidatePath(`/courses/${courseId}`);
    revalidatePath("/my-learning");
    redirect(`/courses/${courseId}`);
  }

  async function cancelAction() {
    "use server";
    await cancelEnrollment(courseId);
    revalidatePath("/courses");
    revalidatePath(`/courses/${courseId}`);
    revalidatePath("/my-learning");
    redirect(`/courses/${courseId}`);
  }

  async function bookmarkAction() {
    "use server";
    await addBookmark(courseId, "course");
    revalidatePath(`/courses/${courseId}`);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">{details.category}</p>
            <h1 className="mt-3 truncate text-3xl font-black text-slate-950">{details.title}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{details.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
              <span>{details.difficulty}</span>
              <span>•</span>
              <span>{details.duration}h</span>
              <span>•</span>
              <span>{details.lessonsCount} lessons</span>
              <span>•</span>
              <span>{details.studentsEnrolled} learners</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/courses"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              Back
            </Link>

            {!details.isBookmarked ? (
              <form action={bookmarkAction}>
                <button
                  type="submit"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                >
                  Bookmark
                </button>
              </form>
            ) : (
              <span className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">Bookmarked</span>
            )}

            {details.isEnrolled ? (
              <form action={cancelAction}>
                <button
                  type="submit"
                  className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
                >
                  Cancel enrollment
                </button>
              </form>
            ) : (
              <form action={enrollAction}>
                <button
                  type="submit"
                  className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                >
                  Enroll now
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-slate-50 p-5">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Tutor</p>
          <p className="mt-2 text-base font-black text-slate-950">{details.tutor.name}</p>
          {details.tutor.bio ? <p className="mt-2 text-sm text-slate-600">{details.tutor.bio}</p> : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Course content</p>
          <h2 className="mt-2 text-xl font-black text-slate-950">Modules & lessons</h2>

          {!details.isEnrolled ? (
            <div className="mt-5 rounded-3xl bg-slate-50 p-5 text-sm text-slate-700">
              Enroll to unlock lessons and downloadable resources.
            </div>
          ) : null}

          <div className="mt-6 space-y-4">
            {details.modules.length ? (
              details.modules
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((module) => (
                  <div key={module.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Module</p>
                    <p className="mt-2 text-lg font-black text-slate-950">{module.title}</p>
                    {module.description ? <p className="mt-2 text-sm text-slate-600">{module.description}</p> : null}

                    <div className="mt-4 space-y-2">
                      {module.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-black text-slate-950">{lesson.title}</p>
                            <p className="mt-1 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                              {lesson.durationMinutes} min
                            </p>
                          </div>
                          <Link
                            href={details.isEnrolled ? `/courses/${courseId}/lessons/${lesson.id}` : "#"}
                            aria-disabled={!details.isEnrolled}
                            className={[
                              "rounded-2xl px-4 py-2 text-sm font-black transition",
                              details.isEnrolled
                                ? "bg-slate-950 text-white hover:bg-slate-800"
                                : "cursor-not-allowed bg-slate-200 text-slate-500",
                            ].join(" ")}
                          >
                            Open lesson
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
            ) : (
              <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-600">No modules added yet.</div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Resources</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">Downloads & previews</h2>
            <div className="mt-6 space-y-3">
              {details.resources.length ? (
                details.resources.slice(0, 10).map((resource) => (
                  <div key={resource.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">{resource.type}</p>
                    <p className="mt-2 font-black text-slate-950">{resource.title}</p>
                    {resource.description ? <p className="mt-2 text-sm text-slate-600">{resource.description}</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a
                        href={resource.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white hover:bg-slate-800"
                      >
                        Preview
                      </a>
                      <a
                        href={resource.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-50"
                      >
                        Download
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-600">No resources published yet.</div>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Progress</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">Your completion</h2>
            <div className="mt-5 rounded-3xl bg-slate-50 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">Overall</span>
                <span className="text-sm font-black text-slate-950">{details.progress}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-cyan-600" style={{ width: `${details.progress}%` }} />
              </div>
              <p className="mt-4 text-sm text-slate-600">
                Complete lessons to unlock certificates and update your dashboard automatically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

