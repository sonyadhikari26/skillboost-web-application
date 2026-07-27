import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import {
  addStudyGroupComment,
  createStudyGroupPost,
  fetchStudyGroupDetails,
  joinStudyGroup,
  leaveStudyGroup,
  shareStudyGroupResource,
  toggleStudyGroupLike,
} from "@/lib/actions/student-action";
import ActionForm from "@/app/(app)/_components/ActionForm";

export default async function StudyGroupDetailPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const group = await fetchStudyGroupDetails(groupId);

  if (!group) {
    notFound();
  }

  async function joinAction() {
    "use server";
    const result = await joinStudyGroup(groupId);
    if (result.success) {
      revalidatePath(`/study-groups/${groupId}`);
      revalidatePath("/study-groups");
    }
    return result;
  }

  async function leaveAction() {
    "use server";
    const result = await leaveStudyGroup(groupId);
    if (!result.success) return result;
    revalidatePath(`/study-groups/${groupId}`);
    revalidatePath("/study-groups");
    redirect("/study-groups");
  }

  async function postAction(formData: FormData) {
    "use server";
    const content = String(formData.get("content") || "").trim();
    if (!content) return { success: false, message: "Comment cannot be empty" };
    const result = await createStudyGroupPost(groupId, content);
    if (result.success) revalidatePath(`/study-groups/${groupId}`);
    return result;
  }

  async function likeAction(formData: FormData) {
    "use server";
    const postId = String(formData.get("postId") || "");
    if (!postId) return { success: false, message: "Missing post id" };
    const result = await toggleStudyGroupLike(groupId, postId);
    if (result.success) revalidatePath(`/study-groups/${groupId}`);
    return result;
  }

  async function commentAction(formData: FormData) {
    "use server";
    const postId = String(formData.get("postId") || "");
    const content = String(formData.get("content") || "").trim();
    if (!postId || !content) return { success: false, message: "Comment cannot be empty" };
    const result = await addStudyGroupComment(groupId, postId, content);
    if (result.success) revalidatePath(`/study-groups/${groupId}`);
    return result;
  }

  async function resourceAction(formData: FormData) {
    "use server";
    const postId = String(formData.get("postId") || "");
    const title = String(formData.get("title") || "").trim();
    const url = String(formData.get("url") || "").trim();
    if (!postId || !title || !url) return { success: false, message: "Title and URL are required" };
    const result = await shareStudyGroupResource(groupId, postId, { title, url });
    if (result.success) revalidatePath(`/study-groups/${groupId}`);
    return result;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Study group</p>
            <h1 className="mt-3 text-3xl font-black text-slate-950">{group.title}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{group.description}</p>
            <p className="mt-4 text-sm font-semibold text-slate-600">{group.membersCount} members</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/study-groups"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              Back
            </Link>
            <Link
              href={`/messages/${encodeURIComponent(`group:${groupId}`)}`}
              className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
            >
              Open chat
            </Link>

            {group.joined ? (
              <ActionForm action={leaveAction}>
                <button
                  type="submit"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                >
                  Leave group
                </button>
              </ActionForm>
            ) : (
              <ActionForm action={joinAction}>
                <button
                  type="submit"
                  className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                >
                  Join group
                </button>
              </ActionForm>
            )}
          </div>
        </div>
      </div>

      {group.joined ? (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">New post</p>
          <ActionForm action={postAction} className="mt-4">
            <div className="grid gap-3 md:grid-cols-[1fr_180px]">
              <textarea
                name="content"
                required
                rows={3}
                placeholder="Share a question or resource with your classmates..."
                className="w-full rounded-3xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
              />
              <button
                type="submit"
                className="h-12 rounded-2xl bg-slate-950 px-5 text-sm font-black text-white transition hover:bg-slate-800"
              >
                Post
              </button>
            </div>
          </ActionForm>
        </div>
      ) : (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <p className="text-sm text-slate-600">Join this group to create posts, like, and comment.</p>
        </div>
      )}

      <div className="space-y-4">
        {group.posts.length ? (
          group.posts.map((post) => (
            <div key={post.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-950">{post.author.name}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{post.content}</p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                    {new Date(post.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ActionForm action={likeAction}>
                    <input type="hidden" name="postId" value={post.id} />
                    <button
                      type="submit"
                      className={[
                        "rounded-2xl px-4 py-2 text-sm font-black transition",
                        post.liked ? "bg-emerald-100 text-emerald-800" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                      ].join(" ")}
                      disabled={!group.joined}
                    >
                      Like ({post.likesCount})
                    </button>
                  </ActionForm>
                </div>
              </div>

              {post.resources?.length ? (
                <div className="mt-5 rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Shared resources</p>
                  <div className="mt-3 space-y-2">
                    {post.resources.map((resource) => (
                      <a
                        key={resource.url}
                        href={resource.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {resource.title}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              {group.joined ? (
                <div className="mt-5 grid gap-3 lg:grid-cols-2">
                  <ActionForm action={commentAction} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <input type="hidden" name="postId" value={post.id} />
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Add comment</p>
                    <div className="mt-3 flex gap-2">
                      <input
                        name="content"
                        required
                        placeholder="Write a comment..."
                        className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
                      />
                      <button
                        type="submit"
                        className="h-11 shrink-0 rounded-2xl bg-slate-950 px-4 text-sm font-black text-white hover:bg-slate-800"
                      >
                        Send
                      </button>
                    </div>
                  </ActionForm>

                  <ActionForm action={resourceAction} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <input type="hidden" name="postId" value={post.id} />
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Share resource</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <input
                        name="title"
                        required
                        placeholder="Title"
                        className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
                      />
                      <input
                        name="url"
                        required
                        placeholder="https://..."
                        className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
                      />
                    </div>
                    <button
                      type="submit"
                      className="mt-2 h-11 w-full rounded-2xl border border-slate-200 bg-white text-sm font-black text-slate-700 hover:bg-slate-50"
                    >
                      Add resource
                    </button>
                  </ActionForm>
                </div>
              ) : null}

              {post.comments?.length ? (
                <div className="mt-5 space-y-2">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="rounded-3xl bg-slate-50 p-4">
                      <p className="text-sm font-black text-slate-950">{comment.author.name}</p>
                      <p className="mt-2 text-sm text-slate-700">{comment.content}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No posts yet</p>
            <p className="mt-4 text-slate-600">Be the first to start a discussion.</p>
          </div>
        )}
      </div>
    </div>
  );
}

