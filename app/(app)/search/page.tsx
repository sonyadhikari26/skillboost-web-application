import Link from "next/link";
import { getUserData } from "@/lib/cookies";
import {
  fetchAssignments,
  fetchConversations,
  fetchResources,
  fetchStudentCatalog,
  fetchStudyGroups,
} from "@/lib/actions/student-action";
import { fetchTutorDashboardCourses, fetchTutorDashboardMaterials } from "@/lib/actions/dashboard-action";
import { fetchTutorAssignments } from "@/lib/actions/tutor-action";

type SearchSectionItem = { id: string; title: string; subtitle: string; href: string };

function matchesQuery(lowerQuery: string, ...values: Array<string | undefined>) {
  return values.some((value) => (value ?? "").toLowerCase().includes(lowerQuery));
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = String(params?.q || "").trim();
  const user = await getUserData();
  const isTutorLike = user?.role === "tutor" || user?.role === "admin";
  const lower = q.toLowerCase();

  const [groups, conversations] = q ? await Promise.all([fetchStudyGroups(), fetchConversations()]) : [[], []];

  const groupMatches = groups.filter((item) => matchesQuery(lower, item.title, item.description));
  const conversationMatches = conversations.filter((item) =>
    matchesQuery(lower, item.title, item.participant?.name, item.lastMessage)
  );

  let courseItems: SearchSectionItem[] = [];
  let assignmentItems: SearchSectionItem[] = [];
  let resourceItems: SearchSectionItem[] = [];

  if (q && isTutorLike) {
    const [courses, assignments, materials] = await Promise.all([
      fetchTutorDashboardCourses(),
      fetchTutorAssignments(),
      fetchTutorDashboardMaterials(),
    ]);
    courseItems = courses
      .filter((item) => matchesQuery(lower, item.title, item.description, item.tag))
      .map((item) => ({ id: item.id, title: item.title, subtitle: item.tag ?? "", href: `/courses/${item.id}` }));
    assignmentItems = assignments
      .filter((item) => matchesQuery(lower, item.title, item.courseTitle))
      .map((item) => ({ id: item.id, title: item.title, subtitle: item.courseTitle, href: "/assignments" }));
    resourceItems = materials
      .filter((item) => matchesQuery(lower, item.title, item.subtitle, item.courseTitle))
      .map((item) => ({ id: item.id, title: item.title, subtitle: item.courseTitle, href: "/materials" }));
  } else if (q) {
    const [courses, assignments, resources] = await Promise.all([
      fetchStudentCatalog({ search: q }),
      fetchAssignments(),
      fetchResources(q),
    ]);
    courseItems = courses.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: item.category ?? "",
      href: `/courses/${item.id}`,
    }));
    assignmentItems = assignments
      .filter((item) => matchesQuery(lower, item.title, item.description, item.courseTitle))
      .map((item) => ({ id: item.id, title: item.title, subtitle: item.courseTitle, href: `/assignments/${item.id}` }));
    resourceItems = resources.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: item.courseTitle,
      href: "/materials",
    }));
  }

  const sections = [
    { title: "Courses", items: courseItems },
    { title: "Assignments", items: assignmentItems },
    { title: "Resources", items: resourceItems },
    {
      title: "Study Groups",
      items: groupMatches.map((item) => ({ id: item.id, title: item.title, subtitle: `${item.membersCount} members`, href: `/study-groups/${item.id}` })),
    },
    {
      title: "Messages",
      items: conversationMatches.map((item) => ({ id: item.id, title: item.title ?? item.participant?.name ?? "Conversation", subtitle: item.lastMessage, href: `/messages/${encodeURIComponent(item.id)}` })),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Global Search</p>
        <h1 className="mt-3 text-3xl font-black text-slate-950">{q ? `Results for "${q}"` : "Search the LMS"}</h1>
        <form className="mt-5">
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search courses, assignments, resources, groups, messages..."
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-cyan-300 focus:bg-white"
          />
        </form>
      </div>

      {q ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {sections.map((section) => (
            <section key={section.title} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">{section.title}</p>
              <div className="mt-5 space-y-3">
                {section.items.length ? (
                  section.items.slice(0, 8).map((item) => (
                    <Link key={item.id} href={item.href} className="block rounded-2xl bg-slate-50 px-4 py-3 transition hover:bg-white">
                      <p className="font-black text-slate-950">{item.title}</p>
                      <p className="mt-1 truncate text-sm font-semibold text-slate-500">{item.subtitle}</p>
                    </Link>
                  ))
                ) : (
                  <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">No matches.</p>
                )}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">Start typing</p>
          <p className="mt-4 text-slate-600">Search results update after submitting your query.</p>
        </div>
      )}
    </div>
  );
}
