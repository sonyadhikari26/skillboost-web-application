import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUserData } from "@/lib/cookies";
import { fetchTutorDashboardCourses, fetchTutorDashboardMaterials } from "@/lib/actions/dashboard-action";
import { addBookmark, fetchResources, trackResourceDownload } from "@/lib/actions/student-action";
import {
  createTutorMaterial,
  deleteTutorMaterial,
  fetchTutorMaterialById,
  updateTutorMaterial,
} from "@/lib/actions/tutor-action";
import ActionForm from "@/app/(app)/_components/ActionForm";

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams?: Promise<{ search?: string; edit?: string }>;
}) {
  const query = await searchParams;
  const search = String(query?.search || "");
  const user = await getUserData();
  const isTutorLike = user?.role === "tutor" || user?.role === "admin";
  const materials = isTutorLike ? await fetchTutorDashboardMaterials() : await fetchResources(search);
  const tutorCourses = isTutorLike ? await fetchTutorDashboardCourses() : [];
  const editingMaterial = isTutorLike && query?.edit ? await fetchTutorMaterialById(query.edit) : null;

  async function createMaterialAction(formData: FormData) {
    "use server";
    await createTutorMaterial(formData);
    revalidatePath("/materials");
    revalidatePath("/dashboard");
  }

  async function updateMaterialAction(formData: FormData) {
    "use server";
    const resourceId = String(formData.get("resourceId") || "");
    if (!resourceId) return { success: false, message: "Missing resource id" };
    const result = await updateTutorMaterial(resourceId, formData);
    if (!result.success) return result;
    revalidatePath("/materials");
    revalidatePath("/dashboard");
    redirect("/materials");
  }

  async function deleteMaterialAction(formData: FormData) {
    "use server";
    const resourceId = String(formData.get("resourceId") || "");
    if (!resourceId) return { success: false, message: "Missing resource id" };
    const result = await deleteTutorMaterial(resourceId);
    if (result.success) {
      revalidatePath("/materials");
      revalidatePath("/dashboard");
    }
    return result;
  }

  async function bookmarkAction(formData: FormData) {
    "use server";
    const resourceId = String(formData.get("resourceId") || "");
    if (!resourceId) return { success: false, message: "Missing resource id" };
    const result = await addBookmark(resourceId, "resource");
    if (result.success) revalidatePath("/materials");
    return result;
  }

  async function downloadAction(formData: FormData) {
    "use server";
    const resourceId = String(formData.get("resourceId") || "");
    if (!resourceId) return { success: false, message: "Missing resource id" };
    const result = await trackResourceDownload(resourceId);
    if (result.success) revalidatePath("/materials");
    return result;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Resources</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">
            {isTutorLike ? "Upload and publish resources" : "Learning resources"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            {isTutorLike
              ? "Resources you publish here become visible to enrolled students in their materials library and dashboard."
              : "Open the latest course materials and keep your study routine on track."}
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
        <form action={createMaterialAction} className="grid gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">New resource</p>
            <h2 className="mt-2 text-xl font-black text-slate-950">Attach material to a course</h2>
          </div>
          <select name="courseId" required className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300">
            <option value="">Select course</option>
            {tutorCourses.map((course) => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
          <input name="title" required placeholder="Resource title" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
          <select name="type" defaultValue="document" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300">
            <option value="document">Document</option>
            <option value="photo">Photo</option>
            <option value="slides">Slides</option>
            <option value="link">Link</option>
          </select>
          <input name="fileUrl" required placeholder="File URL" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
          <input name="previewUrl" placeholder="Preview URL" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
          <textarea name="description" required placeholder="Resource description" className="min-h-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
          <label className="flex items-center gap-3 text-sm font-black text-slate-700">
            <input name="isPublished" type="checkbox" className="h-4 w-4 accent-cyan-500" />
            Publish immediately
          </label>
          <button type="submit" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 lg:justify-self-end">
            Save resource
          </button>
        </form>
      ) : null}

      {editingMaterial ? (
        <ActionForm action={updateMaterialAction} className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="lg:col-span-2 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Edit resource</p>
                <h2 className="mt-2 text-xl font-black text-slate-950">{editingMaterial.title}</h2>
              </div>
              <Link href="/materials" className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-50">
                Cancel
              </Link>
            </div>
            <input type="hidden" name="resourceId" value={editingMaterial.id} />
            <input name="title" required defaultValue={editingMaterial.title} placeholder="Resource title" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
            <select name="type" defaultValue={editingMaterial.type} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300">
              <option value="document">Document</option>
              <option value="photo">Photo</option>
              <option value="slides">Slides</option>
              <option value="link">Link</option>
            </select>
            <input name="fileUrl" required defaultValue={editingMaterial.fileUrl} placeholder="File URL" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300" />
            <input name="previewUrl" defaultValue={editingMaterial.previewUrl} placeholder="Preview URL" className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
            <textarea name="description" required defaultValue={editingMaterial.description} placeholder="Resource description" className="min-h-28 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-cyan-300 lg:col-span-2" />
            <label className="flex items-center gap-3 text-sm font-black text-slate-700">
              <input name="isPublished" type="checkbox" defaultChecked={editingMaterial.isPublished} className="h-4 w-4 accent-cyan-500" />
              Published
            </label>
            <button type="submit" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 lg:justify-self-end">
              Save changes
            </button>
          </div>
        </ActionForm>
      ) : null}

      {!isTutorLike ? <form className="rounded-3xl bg-white p-4 shadow-xl shadow-slate-200/50">
        <input
          name="search"
          type="search"
          defaultValue={search}
          placeholder="Search resources..."
          className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-cyan-300 focus:bg-white"
        />
      </form> : null}

      <div className="grid gap-6 sm:grid-cols-2">
        {materials.length > 0 ? (
          materials.map((material) => (
            <article key={material.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{material.type}</p>
                  <h2 className="mt-3 text-xl font-black text-slate-950">{material.title}</h2>
                </div>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                  {material.courseTitle}
                </span>
              </div>
              <p className="mt-5 text-sm leading-6 text-slate-600">
                {"description" in material ? material.description : material.subtitle}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                <p>{"downloadCount" in material ? `${material.downloadCount} downloads` : material.courseTitle}</p>
                <p>{"isBookmarked" in material && material.isBookmarked ? "Bookmarked" : "Available"}</p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                {!isTutorLike ? (
                  <>
                <a
                  href={"previewUrl" in material ? material.previewUrl : material.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:bg-slate-800"
                >
                  Preview
                </a>
                <ActionForm action={downloadAction}>
                  <input type="hidden" name="resourceId" value={material.id} />
                  <button
                    type="submit"
                    className="rounded-full bg-cyan-500 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-slate-950 transition hover:bg-cyan-400"
                  >
                    Download
                  </button>
                </ActionForm>
                {"isBookmarked" in material && !material.isBookmarked ? (
                  <ActionForm action={bookmarkAction}>
                    <input type="hidden" name="resourceId" value={material.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-slate-700 transition hover:bg-slate-50"
                    >
                      Bookmark
                    </button>
                  </ActionForm>
                ) : null}
                <a
                  href={`mailto:?subject=SkillBoost resource&body=${encodeURIComponent("previewUrl" in material ? material.previewUrl : material.url ?? "")}`}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-slate-700 transition hover:bg-slate-50"
                >
                  Share
                </a>
                  </>
                ) : (
                  <>
                    <Link
                      href={`/materials?edit=${material.id}`}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-slate-700 transition hover:bg-slate-50"
                    >
                      Edit
                    </Link>
                    <ActionForm
                      action={deleteMaterialAction}
                      confirmMessage={`Delete "${material.title}"? This cannot be undone.`}
                    >
                      <input type="hidden" name="resourceId" value={material.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-red-700 transition hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </ActionForm>
                  </>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No materials yet</p>
            <p className="mt-4 text-slate-600">
              Resources appear after you enroll in a course and your tutor publishes materials.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
