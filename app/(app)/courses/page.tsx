import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUserData } from "@/lib/cookies";
import { fetchTutorDashboardCourses } from "@/lib/actions/dashboard-action";
import { addBookmark, enrollInCourse, fetchStudentCatalog } from "@/lib/actions/student-action";
import { createTutorCourse, deleteTutorCourse, fetchTutorCourseById, updateTutorCourse } from "@/lib/actions/tutor-action";
import { API_BASE_URL } from "@/lib/api/axios-instance";
import ActionForm from "@/app/(app)/_components/ActionForm";

function resolveImageUrl(value?: string) {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return new URL(value.startsWith("/") ? value : `/${value}`, API_BASE_URL).toString();
}

function uniqueById<T extends { id: string; title?: string }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.id || item.title?.trim().toLowerCase() || "";
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams?: Promise<{
    search?: string;
    category?: string;
    difficulty?: "beginner" | "intermediate" | "advanced";
    sortBy?: "newest" | "popularity" | "rating";
    edit?: string;
  }>;
}) {
  const query = await searchParams;
  const user = await getUserData();
  const isTutorLike = user?.role === "tutor" || user?.role === "admin";
  const tutorCourses = uniqueById(isTutorLike ? await fetchTutorDashboardCourses() : []);
  const courses = uniqueById(await fetchStudentCatalog(query));
  const editingCourse = isTutorLike && query?.edit ? await fetchTutorCourseById(query.edit) : null;

  async function createCourseAction(formData: FormData) {
    "use server";
    const result = await createTutorCourse(formData);
    if (!result.success) return result;
    revalidatePath("/courses");
    revalidatePath("/dashboard");
    return result;
  }

  async function updateCourseAction(formData: FormData) {
    "use server";
    const courseId = String(formData.get("courseId") || "");
    if (!courseId) return { success: false, message: "Missing course id" };
    const result = await updateTutorCourse(courseId, formData);
    if (!result.success) return result;
    revalidatePath("/courses");
    revalidatePath("/dashboard");
    redirect("/courses");
  }

  async function deleteCourseAction(formData: FormData) {
    "use server";
    const courseId = String(formData.get("courseId") || "");
    if (!courseId) return { success: false, message: "Missing course id" };
    const result = await deleteTutorCourse(courseId);
    if (result.success) {
      revalidatePath("/courses");
      revalidatePath("/dashboard");
    }
    return result;
  }

  async function enrollAction(formData: FormData) {
    "use server";
    const courseId = String(formData.get("courseId") || "");
    if (!courseId) return { success: false, message: "Missing course id" };
    const result = await enrollInCourse(courseId);
    if (!result.success) return result;
    revalidatePath("/dashboard");
    revalidatePath("/my-learning");
    redirect("/my-learning");
  }

  async function bookmarkAction(formData: FormData) {
    "use server";
    const courseId = String(formData.get("courseId") || "");
    if (!courseId) return { success: false, message: "Missing course id" };
    const result = await addBookmark(courseId, "course");
    if (result.success) revalidatePath("/courses");
    return result;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">{isTutorLike ? "Course Portfolio" : "Course Catalog"}</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">
            {isTutorLike ? "Create and publish learning paths" : "Browse available learning paths"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            {isTutorLike
              ? "Published courses become available in the student catalog and can receive enrollments, resources, and assignments."
              : "Explore published courses, choose one that fits your goals, and jump back into your dashboard."}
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
        <>
          <ActionForm action={createCourseAction} className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="lg:col-span-2">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">New course</p>
                <h2 className="mt-2 text-xl font-black text-slate-950">Publish content for student dashboards</h2>
              </div>
              <input name="title" required placeholder="Course title" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
              <input name="tag" placeholder="Tag, e.g. AI, Design" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
              <input name="category" placeholder="Category" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
              <select name="difficulty" defaultValue="beginner" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <input name="durationHours" type="number" min="1" defaultValue="1" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
              <input name="lessonTitle" placeholder="First lesson title" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
              <input name="lessonImageUrl" placeholder="First lesson photo URL (optional)" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
              <label className="flex min-h-28 cursor-pointer flex-col justify-center rounded-2xl border border-dashed border-cyan-300 bg-cyan-50 px-4 py-3 text-sm font-black text-cyan-800 transition hover:bg-cyan-100 lg:col-span-2">
                <span>Upload Course Image</span>
                <span className="mt-1 text-xs font-semibold text-cyan-700">Choose JPG, PNG, WebP, or GIF for the course card.</span>
                <input name="courseImage" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="mt-3 text-sm font-semibold text-slate-700 file:mr-4 file:rounded-xl file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-black file:text-white" />
              </label>
              <textarea name="description" required placeholder="Course description" className="min-h-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
              <textarea name="lessonContent" placeholder="First lesson content" className="min-h-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
              <label className="flex items-center gap-3 text-sm font-black text-slate-700">
                <input name="isPublished" type="checkbox" className="h-4 w-4 accent-cyan-500" />
                Publish immediately
              </label>
              <button type="submit" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 lg:justify-self-end">
                Save course
              </button>
            </div>
          </ActionForm>

          {editingCourse ? (
            <ActionForm action={updateCourseAction} className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="lg:col-span-2 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Edit course</p>
                    <h2 className="mt-2 text-xl font-black text-slate-950">{editingCourse.title}</h2>
                  </div>
                  <Link href="/courses" className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-50">
                    Cancel
                  </Link>
                </div>
                <input type="hidden" name="courseId" value={editingCourse._id} />
                <input type="hidden" name="imageUrl" value={editingCourse.imageUrl ?? ""} />
                <input name="title" required defaultValue={editingCourse.title} placeholder="Course title" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
                <input name="tag" defaultValue={editingCourse.tag} placeholder="Tag, e.g. AI, Design" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
                <input name="category" defaultValue={editingCourse.category} placeholder="Category" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
                <select name="difficulty" defaultValue={editingCourse.difficulty ?? "beginner"} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <input name="durationHours" type="number" min="1" defaultValue={editingCourse.durationHours ?? 1} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
                <label className="flex min-h-28 cursor-pointer flex-col justify-center rounded-2xl border border-dashed border-cyan-300 bg-cyan-50 px-4 py-3 text-sm font-black text-cyan-800 transition hover:bg-cyan-100 lg:col-span-2">
                  <span>Replace Course Image</span>
                  <span className="mt-1 text-xs font-semibold text-cyan-700">Leave empty to keep the current image.</span>
                  <input name="courseImage" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="mt-3 text-sm font-semibold text-slate-700 file:mr-4 file:rounded-xl file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-black file:text-white" />
                </label>
                <textarea name="description" required defaultValue={editingCourse.description} placeholder="Course description" className="min-h-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
                <label className="flex items-center gap-3 text-sm font-black text-slate-700">
                  <input name="isPublished" type="checkbox" defaultChecked={editingCourse.isPublished} className="h-4 w-4 accent-cyan-500" />
                  Published
                </label>
                <button type="submit" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 lg:justify-self-end">
                  Save changes
                </button>
              </div>
            </ActionForm>
          ) : null}

          <div className="grid gap-6 sm:grid-cols-2">
            {tutorCourses.map((course) => (
              <article key={course.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
                {course.imageUrl ? (
                  <img src={resolveImageUrl(course.imageUrl)} alt="" className="mb-5 h-44 w-full rounded-3xl object-cover" />
                ) : (
                  <div className="mb-5 flex h-44 w-full items-center justify-center rounded-3xl bg-cyan-50 text-sm font-black uppercase tracking-[0.2em] text-cyan-700">
                    Course Image
                  </div>
                )}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{course.tag}</p>
                    <h2 className="mt-3 text-xl font-black text-slate-950">{course.title}</h2>
                  </div>
                  <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                    {course.isPublished ? "Live" : "Draft"}
                  </span>
                </div>
                <p className="mt-5 text-sm leading-6 text-slate-600">{course.description}</p>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-cyan-600" style={{ width: `${course.completionRate}%` }} />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-600">{course.enrolledStudents} enrolled students</p>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/courses?edit=${course.id}`}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                  >
                    Edit
                  </Link>
                  <ActionForm
                    action={deleteCourseAction}
                    confirmMessage={`Delete "${course.title}"? This cannot be undone.`}
                  >
                    <input type="hidden" name="courseId" value={course.id} />
                    <button
                      type="submit"
                      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-black text-red-700 transition hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </ActionForm>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {!isTutorLike ? <form className="grid gap-3 rounded-3xl bg-white p-4 shadow-xl shadow-slate-200/50 md:grid-cols-[minmax(0,1fr)_180px_180px_160px]">
        <input
          name="search"
          type="search"
          defaultValue={query?.search ?? ""}
          placeholder="Search courses..."
          className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-cyan-300 focus:bg-white"
        />
        <input
          name="category"
          defaultValue={query?.category ?? ""}
          placeholder="Category"
          className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-cyan-300 focus:bg-white"
        />
        <select
          name="difficulty"
          defaultValue={query?.difficulty ?? ""}
          className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-cyan-300 focus:bg-white"
        >
          <option value="">Difficulty</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select
          name="sortBy"
          defaultValue={query?.sortBy ?? "newest"}
          className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-cyan-300 focus:bg-white"
        >
          <option value="newest">Newest</option>
          <option value="popularity">Popular</option>
          <option value="rating">Top rated</option>
        </select>
        <button type="submit" className="hidden" aria-hidden="true" />
      </form> : null}

      {!isTutorLike ? <div className="grid gap-6 sm:grid-cols-2">
        {courses.length > 0 ? (
          courses.map((course) => (
            <article key={course.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              {course.thumbnail || course.bannerUrl ? (
                <img src={resolveImageUrl(course.thumbnail || course.bannerUrl)} alt="" className="mb-5 h-44 w-full rounded-3xl object-cover" />
              ) : (
                <div className="mb-5 flex h-44 w-full items-center justify-center rounded-3xl bg-cyan-50 text-sm font-black uppercase tracking-[0.2em] text-cyan-700">
                  Course Image
                </div>
              )}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{course.category ?? "General"}</p>
                  <h2 className="mt-3 text-xl font-black text-slate-950">{course.title}</h2>
                </div>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                  {course.isEnrolled ? "Enrolled" : "Live"}
                </span>
              </div>
              <p className="mt-5 text-sm leading-6 text-slate-600">{course.description}</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/courses/${course.id}`}
                  className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white transition hover:bg-slate-800"
                >
                  View details
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                  {!course.isBookmarked ? (
                    <ActionForm action={bookmarkAction}>
                      <input type="hidden" name="courseId" value={course.id} />
                      <button
                        type="submit"
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                      >
                        Bookmark
                      </button>
                    </ActionForm>
                  ) : (
                    <span className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
                      Bookmarked
                    </span>
                  )}

                  {course.isEnrolled ? (
                    <Link
                      href="/my-learning"
                      className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                    >
                      Go to My Learning
                    </Link>
                  ) : (
                    <ActionForm action={enrollAction}>
                      <input type="hidden" name="courseId" value={course.id} />
                      <button
                        type="submit"
                        className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                      >
                        Enroll
                      </button>
                    </ActionForm>
                  )}
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No courses found</p>
            <p className="mt-4 text-slate-600">
              This usually means your backend has no published courses yet, or the API is not running.
            </p>
          </div>
        )}
      </div> : null}
    </div>
  );
}
