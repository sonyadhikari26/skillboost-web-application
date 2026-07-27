import Link from "next/link";
import { getUserData } from "@/lib/cookies";
import type { UserProfile } from "@/lib/actions/user-action";
import {
  fetchCourseCatalog,
  fetchDashboardSummary,
  fetchStudentDashboardAssignments,
  fetchStudentDashboardCourses,
  fetchStudentDashboardMaterials,
  fetchTutorDashboardCourses,
  fetchTutorDashboardMaterials,
  fetchTutorDashboardStudents,
  CourseCatalogItem,
  StudentDashboardAssignment,
  StudentDashboardCourse,
  StudentDashboardMaterial,
  StudentDashboardSummary,
  TutorDashboardCourse,
  TutorDashboardStudent,
  TutorDashboardSummary,
} from "@/lib/actions/dashboard-action";

export default async function DashboardPage() {
  const user = (await getUserData()) as UserProfile | null;
  const profile = user as UserProfile;
  const displayName = profile?.name || profile?.email || "Student";

  const dashboard = await fetchDashboardSummary();
  const isTutorLike = dashboard.role === "tutor" || dashboard.role === "admin";

  const [studentCourses, studentAssignments, studentMaterials, recommendedCourses] = !isTutorLike
    ? await Promise.all([
        fetchStudentDashboardCourses(),
        fetchStudentDashboardAssignments(),
        fetchStudentDashboardMaterials(),
        fetchCourseCatalog(),
      ])
    : [[], [], [], []];

  const [tutorCourses, tutorStudents, tutorMaterials] = isTutorLike
    ? await Promise.all([
        fetchTutorDashboardCourses(),
        fetchTutorDashboardStudents(),
        fetchTutorDashboardMaterials(),
      ])
    : [[], [], []];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="rounded-2xl bg-[#0f2747] p-7 text-white shadow-2xl shadow-slate-900/20 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-200">SkillBoost Workspace</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight">Welcome back, {displayName}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              {isTutorLike
                ? "Manage your courses, monitor learner progress, and run your upcoming sessions."
                : "Track your learning progress, continue courses, and keep your study routine moving."}
            </p>
          </div>
          <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-cyan-100">
            {profile?.role ?? "student"}
          </span>
        </div>
      </div>

      {isTutorLike ? (
        <TutorDashboardSection
          summary={dashboard.summary as TutorDashboardSummary}
          courses={tutorCourses as TutorDashboardCourse[]}
          students={tutorStudents as TutorDashboardStudent[]}
          materials={tutorMaterials as StudentDashboardMaterial[]}
        />
      ) : (
        <StudentDashboardSection
          displayName={displayName}
          summary={dashboard.summary as StudentDashboardSummary}
          courses={studentCourses as StudentDashboardCourse[]}
          assignments={studentAssignments as StudentDashboardAssignment[]}
          materials={studentMaterials as StudentDashboardMaterial[]}
          recommendedCourses={recommendedCourses as CourseCatalogItem[]}
        />
      )}
    </div>
  );
}

function StudentDashboardSection({
  displayName,
  summary,
  courses,
  assignments,
  materials,
  recommendedCourses,
}: {
  displayName: string;
  summary: StudentDashboardSummary;
  courses: StudentDashboardCourse[];
  assignments: StudentDashboardAssignment[];
  materials: StudentDashboardMaterial[];
  recommendedCourses: CourseCatalogItem[];
}) {
  const activeCourses = summary.stats.activeCourses;
  const progressPercent = Math.min(Math.max(summary.stats.completionRate, 0), 100);
  const completedCourses = Math.max(Math.round(progressPercent / 10), 0);
  const xpPoints = Math.max(summary.stats.hoursLearned * 100 + activeCourses * 50, 0);
  const streakDays = Math.max(7 - summary.stats.tasksDue, 1);

  const resumeCourse = (courses[0] || recommendedCourses[0]) as StudentDashboardCourse | CourseCatalogItem | undefined;
  const resumeTitle = resumeCourse?.title ?? "Pick a course to continue";
  const resumeTopic = "tag" in (resumeCourse ?? {}) ? (resumeCourse as StudentDashboardCourse)?.tag : (resumeCourse as CourseCatalogItem | undefined)?.tag;
  const resumeProgress = "progress" in (resumeCourse ?? {}) ? (resumeCourse as StudentDashboardCourse)?.progress : progressPercent;
  const resumeSubtitle =
    resumeCourse && "description" in resumeCourse
      ? resumeCourse.description
      : resumeCourse && "lastUpdated" in resumeCourse
        ? `Last accessed ${resumeCourse.lastUpdated}`
        : "Open the catalog to start learning.";

  const ringSize = 160;
  const strokeWidth = 12;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="space-y-7">
      <div className="rounded-[2rem] bg-gradient-to-r from-[#0a2a4b] via-[#0c4e7a] to-[#0e7aa8] p-8 text-white shadow-2xl shadow-slate-900/25">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white/90">
                Gold learner badge
              </span>
              <span className="rounded-full bg-slate-950/50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-cyan-100">
                Level 12
              </span>
            </div>
            <h2 className="mt-6 text-4xl font-black tracking-tight">Welcome back, {displayName}!</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
              “The beautiful thing about learning is that no one can take it away from you.”
              <span className="ml-2 font-bold text-white/70">— B.B. King</span>
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <div className="min-w-[160px] rounded-3xl bg-white/10 p-5">
                <p className="text-[11px] font-black uppercase tracking-[0.26em] text-white/70">XP Points</p>
                <p className="mt-3 text-3xl font-black">{xpPoints.toLocaleString()}</p>
              </div>
              <div className="min-w-[160px] rounded-3xl bg-white/10 p-5">
                <p className="text-[11px] font-black uppercase tracking-[0.26em] text-white/70">Streak</p>
                <p className="mt-3 text-3xl font-black">{streakDays}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-white/70">days</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white/10 p-6">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-black uppercase tracking-[0.26em] text-white/70">Overall progress</p>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-white/80">{progressPercent}%</span>
            </div>

            <div className="mt-6 flex items-center justify-center">
              <div className="relative" style={{ width: ringSize, height: ringSize }}>
                <svg width={ringSize} height={ringSize} className="block">
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    stroke="rgba(255,255,255,0.15)"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                  />
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    stroke="rgba(34,211,238,0.95)"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeLinecap="round"
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={offset}
                    transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
                  />
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <p className="text-3xl font-black">{progressPercent}%</p>
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.22em] text-white/70">Completion</p>
                </div>
              </div>
            </div>

            <Link
              href="/certificates"
              className="mt-6 flex w-full items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-white/90"
            >
              View certificates
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Continue learning</p>
              <h3 className="mt-2 text-2xl font-black text-slate-950">{resumeTitle}</h3>
            </div>
            <Link
              href="/my-learning"
              className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white transition hover:bg-slate-800"
            >
              See all active courses
            </Link>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
            <div className="relative overflow-hidden rounded-3xl bg-slate-950">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-slate-950/40 to-slate-950/90" />
              <div className="relative flex h-48 items-center justify-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
                  <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7-11-7z" />
                  </svg>
                </span>
              </div>
              <div className="relative border-t border-white/10 p-4">
                <p className="text-xs font-black uppercase tracking-[0.22em] text-white/70">{resumeTopic ?? "Active course"}</p>
                <p className="mt-2 text-sm font-black text-white">{resumeTitle}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">
                    Active • {resumeTopic ?? "Learning path"}
                  </p>
                  <h4 className="mt-3 text-xl font-black text-slate-950">{resumeTitle}</h4>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{resumeSubtitle}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.22em] text-slate-600">
                  {resumeProgress}% done
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
                  <span>Course progress</span>
                  <span className="font-black text-slate-950">{resumeProgress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-slate-950" style={{ width: `${resumeProgress}%` }} />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/my-learning"
                  className="inline-flex items-center justify-center rounded-2xl bg-slate-950 px-6 py-3 text-sm font-black text-white transition hover:bg-slate-800"
                >
                  Resume Learning
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                >
                  Browse Catalog
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Overview</p>
            <div className="mt-5 space-y-3">
              <Link href="/my-learning" className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 transition hover:bg-white">
                <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Active courses</span>
                <span className="text-sm font-black text-slate-950">{activeCourses}</span>
              </Link>
              <Link href="/certificates" className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 transition hover:bg-white">
                <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Completed</span>
                <span className="text-sm font-black text-slate-950">{completedCourses}</span>
              </Link>
              <Link href="/assignments" className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 transition hover:bg-white">
                <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Assignments</span>
                <span className="text-sm font-black text-slate-950">{summary.stats.tasksDue}</span>
              </Link>
              <Link href="/analytics" className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 transition hover:bg-white">
                <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Learning time</span>
                <span className="text-sm font-black text-slate-950">{summary.stats.hoursLearned}h</span>
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Quick links</p>
            <div className="mt-5 grid gap-3">
              <Link href="/assignments" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white hover:bg-slate-800">
                View assignments
              </Link>
              <Link href="/materials" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50">
                Open resources
              </Link>
              <Link href="/notifications" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 hover:bg-slate-50">
                Notifications
              </Link>
              <Link href="/ai-assistant" className="rounded-2xl bg-cyan-500 px-4 py-3 text-sm font-black text-slate-950 hover:bg-cyan-400">
                Ask AI Assistant
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Resources</p>
              <h3 className="mt-2 text-xl font-black text-slate-950">Recent materials</h3>
            </div>
            <Link href="/materials" className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white hover:bg-slate-800">
              Open library
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {materials.slice(0, 4).map((material) => (
              <Link
                key={material.id}
                href="/materials"
                className="group block rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-300 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-950">{material.title}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-500">{material.courseTitle}</p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.22em] text-slate-600">
                    {material.type}
                  </span>
                </div>
              </Link>
            ))}
            {!materials.length && (
              <div className="rounded-3xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">No resources available yet.</div>
            )}
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Deadlines</p>
              <h3 className="mt-2 text-xl font-black text-slate-950">Upcoming assignments</h3>
            </div>
            <Link href="/assignments" className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white hover:bg-slate-800">
              View all
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {assignments.slice(0, 4).map((assignment) => (
              <Link
                key={assignment.id}
                href={`/assignments/${assignment.id}`}
                className="group block rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-300 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-950">{assignment.title}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-500">{assignment.courseTitle}</p>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                    {new Date(assignment.dueDate).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
            {!assignments.length && (
              <div className="rounded-3xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">No upcoming deadlines.</div>
            )}
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Messages</p>
              <h3 className="mt-2 text-xl font-black text-slate-950">Recent messages</h3>
            </div>
            <Link href="/messages" className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white hover:bg-slate-800">
              View inbox
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {summary.messages.slice(0, 4).map((message) => (
              <Link
                key={message.id}
                href="/messages"
                className="group block rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-cyan-300 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-950">{message.name}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-500">{message.courseTitle ?? "Course update"}</p>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">{message.time}</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{message.message}</p>
              </Link>
            ))}
            {!summary.messages.length && (
              <div className="rounded-3xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">No messages yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TutorDashboardSection({
  summary,
  courses,
  students,
  materials,
}: {
  summary: TutorDashboardSummary;
  courses: TutorDashboardCourse[];
  students: TutorDashboardStudent[];
  materials: StudentDashboardMaterial[];
}) {
  const topCourse = courses[0];
  const activeStudents = summary.stats.activeStudents || students.filter((student) => student.status !== "inactive").length;
  const submissions = summary.messages.filter((message) => message.unread).length + summary.notifications.length;
  const rating = summary.profile.rating || "4.9";
  const avgCompletion = Math.min(Math.max(summary.stats.avgCompletionRate || topCourse?.completionRate || 0, 0), 100);

  const statCards = [
    {
      label: "Published Courses",
      value: String(summary.stats.managedCourses).padStart(2, "0"),
      detail: `${courses.filter((course) => course.isPublished).length} live`,
      tone: "bg-cyan-50 text-cyan-700",
    },
    {
      label: "Total Students",
      value: String(summary.stats.enrolledStudents),
      detail: `${activeStudents} active`,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Avg Rating",
      value: rating,
      detail: "Top 5%",
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Submissions",
      value: String(submissions).padStart(2, "0"),
      detail: submissions ? "Review due" : "Clear",
      tone: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-[#031d36] p-7 text-white shadow-2xl shadow-slate-900/20">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-cyan-100">
              Tutor portfolio
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight">Good morning, {summary.profile.name}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              You have {submissions} pending review item{submissions === 1 ? "" : "s"} and {summary.stats.managedCourses} courses connected to student dashboards.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/courses" className="rounded-2xl bg-white px-4 py-2 text-sm font-black text-slate-950 hover:bg-cyan-50">
              Manage courses
            </Link>
            <Link href="/assignments" className="rounded-2xl bg-cyan-400 px-4 py-2 text-sm font-black text-slate-950 hover:bg-cyan-300">
              Review work
            </Link>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-5 text-xs font-bold text-cyan-100">
          <span>{rating} rating</span>
          <span>{summary.stats.enrolledStudents.toLocaleString()} students</span>
          <span>{summary.stats.managedCourses} courses</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50">
            <div className="flex items-start justify-between gap-3">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black ${stat.tone}`}>
                {stat.value.slice(0, 2)}
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-600">{stat.detail}</span>
            </div>
            <p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-black text-slate-950">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Top performing course</p>
              <h2 className="mt-2 text-xl font-black text-slate-950">{topCourse?.title ?? "Create your first course"}</h2>
            </div>
            <Link href="/courses" className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700 hover:text-cyan-900">
              View portfolio
            </Link>
          </div>

          {topCourse ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
              <div className="overflow-hidden rounded-2xl bg-[#031d36]">
                <div className="h-40 bg-[linear-gradient(135deg,rgba(34,211,238,.35),rgba(3,29,54,.95)),radial-gradient(circle_at_70%_20%,rgba(255,255,255,.35),transparent_28%)]" />
                <div className="border-t border-white/10 p-4">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-cyan-100">{topCourse.tag}</p>
                </div>
              </div>
              <div>
                <p className="text-sm leading-6 text-slate-600">{topCourse.description}</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Enrolled</p>
                    <p className="mt-1 font-black text-slate-950">{topCourse.enrolledStudents}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Revenue</p>
                    <p className="mt-1 font-black text-slate-950">${(topCourse.enrolledStudents * 29).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Completion</p>
                    <p className="mt-1 font-black text-slate-950">{topCourse.completionRate}%</p>
                  </div>
                </div>
                <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-cyan-600" style={{ width: `${topCourse.completionRate}%` }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-slate-50 p-6 text-sm font-semibold text-slate-600">
              Courses you create and publish here become visible in the student course catalog.
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Student activity</p>
          <div className="mt-5 space-y-3">
            {summary.messages.slice(0, 4).map((message) => (
              <Link key={message.id} href="/messages" className="block rounded-2xl bg-slate-50 p-4 transition hover:bg-white hover:ring-1 hover:ring-cyan-200">
                <p className="text-sm font-black text-slate-950">{message.name}</p>
                <p className="mt-1 text-sm text-slate-600">{message.message}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{message.time}</p>
              </Link>
            ))}
            {!summary.messages.length ? (
              <div className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                Student messages and submission updates appear here.
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Uploads and resources</p>
              <h2 className="mt-2 text-xl font-black text-slate-950">Shared course materials</h2>
            </div>
            <Link href="/materials" className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700 hover:text-cyan-900">
              Manage all
            </Link>
          </div>
          <Link href="/materials" className="mt-6 flex min-h-28 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center text-sm font-black text-slate-600 hover:border-cyan-300 hover:bg-cyan-50">
            Drag and drop course materials through Resources
          </Link>
          <div className="mt-5 space-y-3">
            {materials.slice(0, 4).map((material) => (
              <Link key={material.id} href="/materials" className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 hover:border-cyan-300">
                <div>
                  <p className="font-black text-slate-950">{material.title}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-500">{material.courseTitle}</p>
                </div>
                <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-cyan-700">
                  {material.type}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Deadlines</p>
            <div className="mt-5 space-y-3">
              {summary.upcomingSessions.slice(0, 3).map((session) => (
                <Link key={session.id} href="/assignments" className="block rounded-2xl bg-slate-50 p-4 hover:bg-white hover:ring-1 hover:ring-cyan-200">
                  <p className="text-sm font-black text-slate-950">{session.title}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{session.when}</p>
                </Link>
              ))}
              {!summary.upcomingSessions.length ? (
                <div className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">No calendar items yet.</div>
              ) : null}
            </div>
            <div className="mt-5">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Weekly progress</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-slate-950" style={{ width: `${avgCompletion}%` }} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Tutor profile</p>
            <p className="mt-4 text-base font-black text-slate-950">{summary.profile.expertise}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">{summary.profile.bio}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Students</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">Course roster</h2>
          </div>
          <Link href="/messages" className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white hover:bg-slate-800">
            Message students
          </Link>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {students.slice(0, 6).map((student) => (
            <div key={`${student.id}-${student.courseTitle}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-black text-slate-950">{student.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-slate-500">{student.courseTitle}</p>
                </div>
                <span className="text-sm font-black text-cyan-700">{student.progress}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-cyan-600" style={{ width: `${student.progress}%` }} />
              </div>
            </div>
          ))}
          {!students.length ? (
            <div className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">
              Students appear here after they enroll in your published courses.
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Link href="/courses" className="rounded-2xl bg-[#031d36] p-5 text-sm font-black text-white shadow-xl shadow-slate-200/50 hover:bg-[#062849]">
          Create or publish a course
        </Link>
        <Link href="/materials" className="rounded-2xl bg-cyan-500 p-5 text-sm font-black text-slate-950 shadow-xl shadow-slate-200/50 hover:bg-cyan-400">
          Upload resources for students
        </Link>
        <Link href="/assignments" className="rounded-2xl bg-white p-5 text-sm font-black text-slate-950 shadow-xl shadow-slate-200/50 ring-1 ring-slate-200 hover:ring-cyan-300">
          Create assignments and review submissions
        </Link>
        <Link href="/ai-assistant" className="rounded-2xl bg-cyan-500 p-5 text-sm font-black text-slate-950 shadow-xl shadow-slate-200/50 hover:bg-cyan-400">
          Generate quizzes, rubrics, and lesson ideas with AI
        </Link>
      </div>
    </div>
  );
}
