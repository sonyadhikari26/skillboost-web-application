import Link from "next/link";
import { fetchMyLearning } from "@/lib/actions/student-action";

export default async function MyLearningPage() {
  const data = await fetchMyLearning();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">My Learning</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">Your enrolled courses</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            Continue where you left off and track lesson progress and certificates.
          </p>
        </div>
        <Link
          href="/courses"
          className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Browse Catalog
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {data.courses.length ? (
          data.courses.map((enrollment) => (
            <article key={enrollment.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{enrollment.course.category}</p>
                  <h2 className="mt-3 text-xl font-black text-slate-950">{enrollment.course.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{enrollment.course.description}</p>
                </div>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                  {enrollment.status}
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
                  <span>Progress</span>
                  <span className="font-black text-slate-950">{enrollment.progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-cyan-600" style={{ width: `${enrollment.progress}%` }} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                  <p>
                    {enrollment.completedLessons} completed / {enrollment.remainingLessons} remaining
                  </p>
                  <p>{enrollment.learningHours} hours</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={
                    enrollment.resumeLessonId
                      ? `/courses/${enrollment.course.id}/lessons/${enrollment.resumeLessonId}`
                      : `/courses/${enrollment.course.id}`
                  }
                  className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                >
                  Resume
                </Link>
                <Link
                  href={`/courses/${enrollment.course.id}`}
                  className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-slate-800"
                >
                  Course details
                </Link>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No enrollments yet</p>
            <p className="mt-4 text-slate-600">
              Enroll in a course from the catalog to start tracking your progress here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
