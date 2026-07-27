import Link from "next/link";
import { getUserData } from "@/lib/cookies";
import { fetchConversations } from "@/lib/actions/student-action";

export default async function MessagesPage() {
  const user = await getUserData();
  const isTutorLike = user?.role === "tutor" || user?.role === "admin";
  const conversations = await fetchConversations();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Messages</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">
            {isTutorLike ? "Student conversations" : "Tutor conversations"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            {isTutorLike
              ? "See the latest message updates from students and course groups."
              : "See the latest message updates from your tutors and stay on top of learning activities."}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>

      <div className="grid gap-6">
        {conversations.length > 0 ? (
          conversations.map((conversation) => {
            const title =
              conversation.type === "group"
                ? conversation.title ?? "Study Group"
                : conversation.participant?.name ?? "Conversation";
            const subtitle =
              conversation.type === "group"
                ? `${conversation.membersCount ?? 0} members`
                : conversation.participant?.role ?? "direct";

            return (
              <Link
                key={conversation.id}
                href={`/messages/${encodeURIComponent(conversation.id)}`}
                className="block rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 transition hover:border-cyan-200 hover:bg-slate-50"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{subtitle}</p>
                    <h2 className="mt-3 truncate text-xl font-black text-slate-950">{title}</h2>
                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
                      {conversation.lastMessage || "No messages yet. Open to start chatting."}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                      {new Date(conversation.lastMessageAt).toLocaleString()}
                    </p>
                    {conversation.unreadCount > 0 ? (
                      <span className="mt-3 inline-flex rounded-full bg-cyan-100 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                        {conversation.unreadCount} new
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">No messages yet</p>
            <p className="mt-4 text-slate-600">
              Conversations appear after you enroll in a course, join a study group, or a tutor messages you.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
