import Link from "next/link";
import { revalidatePath } from "next/cache";
import {
  clearNotifications,
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/actions/student-action";

async function markReadAction(formData: FormData) {
  "use server";
  const notificationId = String(formData.get("notificationId") || "");
  if (!notificationId) return;
  await markNotificationRead(notificationId);
  revalidatePath("/notifications");
}

async function deleteAction(formData: FormData) {
  "use server";
  const notificationId = String(formData.get("notificationId") || "");
  if (!notificationId) return;
  await deleteNotification(notificationId);
  revalidatePath("/notifications");
}

async function markAllReadAction() {
  "use server";
  await markAllNotificationsRead();
  revalidatePath("/notifications");
}

async function clearAllAction() {
  "use server";
  await clearNotifications();
  revalidatePath("/notifications");
}

function NotificationIcon({ type }: { type: string }) {
  const tone =
    type === "assignment"
      ? "bg-amber-100 text-amber-700"
      : type === "message"
        ? "bg-cyan-100 text-cyan-700"
        : type === "achievement"
          ? "bg-emerald-100 text-emerald-700"
          : "bg-slate-100 text-slate-700";

  return (
    <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone}`}>
      <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6.002 6.002 0 0 0-4-5.659V5a2 2 0 1 0-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0a3 3 0 0 1-6 0m6 0H9"
        />
      </svg>
    </span>
  );
}

export default async function NotificationsPage() {
  const notifications = await fetchNotifications();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/50">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Notifications</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">Updates and reminders</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">
            Keep track of announcements, assignment reminders, and new messages.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form action={markAllReadAction}>
            <button type="submit" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-50">
              Mark all read
            </button>
          </form>
          <form action={clearAllAction}>
            <button type="submit" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-700 transition hover:bg-slate-50">
              Clear all
            </button>
          </form>
          <Link href="/dashboard" className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800">
            Back to Dashboard
          </Link>
        </div>
      </div>

      {notifications.length ? (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`rounded-[2rem] border bg-white p-6 shadow-xl shadow-slate-200/50 ${
                notification.isRead ? "border-slate-200" : "border-cyan-200"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 flex-1 gap-4">
                  <NotificationIcon type={notification.type} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="truncate text-lg font-black text-slate-950">{notification.title}</h2>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.2em] ${
                          notification.isRead ? "bg-slate-100 text-slate-700" : "bg-cyan-100 text-cyan-700"
                        }`}
                      >
                        {notification.isRead ? "Read" : "New"}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{notification.message}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                      <span>{new Date(notification.createdAt).toLocaleString()}</span>
                      {notification.link ? (
                        <Link href={notification.link} className="text-cyan-700 hover:text-cyan-600">
                          Open link
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {!notification.isRead ? (
                    <form action={markReadAction}>
                      <input type="hidden" name="notificationId" value={notification.id} />
                      <button
                        type="submit"
                        className="rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-cyan-400"
                      >
                        Mark as read
                      </button>
                    </form>
                  ) : null}
                  <form action={deleteAction}>
                    <input type="hidden" name="notificationId" value={notification.id} />
                    <button
                      type="submit"
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-xl shadow-slate-200/50">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">All caught up</p>
          <p className="mt-4 text-slate-600">New notifications will appear here when something needs your attention.</p>
        </div>
      )}
    </div>
  );
}
