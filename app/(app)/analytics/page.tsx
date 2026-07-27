import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserData } from "@/lib/cookies";
import { fetchDashboardSummary, TutorDashboardSummary } from "@/lib/actions/dashboard-action";

export default async function AnalyticsPage() {
  const user = await getUserData();
  if (user?.role === "student") {
    redirect("/progress");
  }

  const { summary } = await fetchDashboardSummary();
  const tutorSummary = summary as TutorDashboardSummary;

  const stats = [
    { label: "Managed Courses", value: tutorSummary.stats.managedCourses },
    { label: "Enrolled Students", value: tutorSummary.stats.enrolledStudents },
    { label: "Active Students", value: tutorSummary.stats.activeStudents },
    { label: "Avg Completion Rate", value: `${tutorSummary.stats.avgCompletionRate}%` },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Analytics</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">Course performance overview</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            Review how your published courses are performing across enrollment and completion.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-black text-slate-950">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6">
        {tutorSummary.courses.length ? (
          tutorSummary.courses.map((course) => (
            <article key={course.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{course.tag}</p>
                  <h2 className="mt-3 text-xl font-black text-slate-950">{course.title}</h2>
                </div>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                  {course.completionRate ?? 0}% completion
                </span>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-cyan-600" style={{ width: `${course.completionRate ?? 0}%` }} />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-600">{course.enrolled ?? 0} enrolled students</p>
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No courses yet</p>
            <p className="mt-4 text-slate-600">Publish a course to start seeing performance analytics here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
