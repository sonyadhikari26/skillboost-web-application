import Link from "next/link";
import { revalidatePath } from "next/cache";
import { getUserData } from "@/lib/cookies";
import { fetchConversations, fetchMessages, markMessageSeen, sendStudentMessage } from "@/lib/actions/student-action";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId: raw } = await params;
  const conversationId = decodeURIComponent(raw);

  const [currentUser, conversations, messages] = await Promise.all([
    getUserData(),
    fetchConversations(),
    fetchMessages(conversationId),
  ]);

  const active = conversations.find((c) => c.id === conversationId);
  const title =
    active?.type === "group" ? active?.title ?? "Study Group" : active?.participant?.name ?? "Conversation";

  async function sendAction(formData: FormData) {
    "use server";
    const content = String(formData.get("content") || "").trim();
    if (!content) return;

    if (conversationId.startsWith("group:")) {
      await sendStudentMessage({
        chatType: "group",
        groupId: conversationId.replace("group:", ""),
        content,
      });
    } else {
      await sendStudentMessage({
        chatType: "direct",
        conversationId,
        content,
      });
    }

    revalidatePath(`/messages/${encodeURIComponent(conversationId)}`);
    revalidatePath("/messages");
  }

  async function seenAction(formData: FormData) {
    "use server";
    const messageId = String(formData.get("messageId") || "");
    if (!messageId) return;
    await markMessageSeen(messageId);
    revalidatePath(`/messages/${encodeURIComponent(conversationId)}`);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Messages</p>
            <h1 className="mt-3 truncate text-3xl font-black text-slate-950">{title}</h1>
            <p className="mt-3 text-sm text-slate-600">
              {active?.type === "group"
                ? `${active?.membersCount ?? 0} members`
                : active?.participant?.online
                  ? "Online now"
                  : "Direct chat"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/messages"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              Back
            </Link>
            {active?.type === "group" && conversationId.startsWith("group:") ? (
              <Link
                href={`/study-groups/${conversationId.replace("group:", "")}`}
                className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
              >
                Open group
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Conversations</p>
          <div className="mt-4 space-y-2">
            {conversations.length ? (
              conversations.map((c) => {
                const isActive = c.id === conversationId;
                const itemTitle = c.type === "group" ? c.title ?? "Group" : c.participant?.name ?? "Chat";
                return (
                  <Link
                    key={c.id}
                    href={`/messages/${encodeURIComponent(c.id)}`}
                    className={[
                      "block rounded-2xl border px-4 py-3 text-sm font-semibold transition",
                      isActive ? "border-cyan-200 bg-cyan-50 text-cyan-900" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-black">{itemTitle}</span>
                      {c.unreadCount > 0 ? (
                        <span className="rounded-full bg-cyan-200 px-2 py-1 text-[11px] font-black text-cyan-900">
                          {c.unreadCount}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 truncate text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                      {new Date(c.lastMessageAt).toLocaleString()}
                    </p>
                  </Link>
                );
              })
            ) : (
              <p className="text-sm text-slate-600">No conversations yet.</p>
            )}
          </div>
        </aside>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
          <div className="space-y-4">
            {messages.length ? (
              messages.map((msg) => {
                const isMe = Boolean(currentUser?._id) && msg.sender.id === currentUser._id;
                const bubbleTone = isMe ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-800";
                return (
                  <div key={msg.id} className={["flex", isMe ? "justify-end" : "justify-start"].join(" ")}>
                    <div className="max-w-[520px]">
                      <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-950 text-[10px] font-black text-white">
                          {initials(msg.sender.name) || "U"}
                        </span>
                        <span>{msg.sender.name}</span>
                        <span>•</span>
                        <span>{new Date(msg.createdAt).toLocaleString()}</span>
                      </div>
                      <div className={`rounded-3xl px-5 py-4 text-sm font-semibold leading-6 ${bubbleTone}`}>
                        {msg.content}
                      </div>

                      {!msg.seen ? (
                        <form action={seenAction} className="mt-2">
                          <input type="hidden" name="messageId" value={msg.id} />
                          <button
                            type="submit"
                            className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-700 hover:text-cyan-600"
                          >
                            Mark seen
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-600">
                No messages in this conversation yet. Send the first message below.
              </div>
            )}
          </div>

          <form action={sendAction} className="mt-6 flex flex-wrap gap-3">
            <input
              name="content"
              required
              placeholder="Type a message..."
              className="h-12 flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-cyan-300"
            />
            <button
              type="submit"
              className="h-12 rounded-2xl bg-cyan-500 px-6 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
            >
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

