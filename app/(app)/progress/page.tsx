import Link from "next/link";
import { fetchProgressOverview } from "@/lib/actions/student-action";

export default async function ProgressPage() {
  const progress = await fetchProgressOverview();

  const stats = [
    { label: "Overall Progress", value: `${progress.overallProgress}%` },
    { label: "Active Courses", value: progress.activeCourses },
    { label: "Completed", value: progress.completedCourses },
    { label: "Learning Hours", value: `${progress.learningHours}h` },
    { label: "XP", value: progress.xp },
    { label: "Level", value: progress.level },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Progress Report</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">Detailed learning progress</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            Review course completion, lesson counts, XP, levels, streaks, and learning time from backend progress records.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-black text-slate-950">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6">
        {progress.courses.length ? (
          progress.courses.map((course) => (
            <article key={course.courseId} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">Course progress</p>
                  <h2 className="mt-3 text-xl font-black text-slate-950">{course.title}</h2>
                </div>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                  {course.progress}%
                </span>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-cyan-600" style={{ width: `${course.progress}%` }} />
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                <p>{course.completedLessons} completed / {course.remainingLessons} remaining</p>
                <p>{course.learningHours} learning hours</p>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No progress yet</p>
            <p className="mt-4 text-slate-600">Enroll in a course and complete lessons to populate this report.</p>
          </div>
        )}
      </div>
    </div>
  );
}
