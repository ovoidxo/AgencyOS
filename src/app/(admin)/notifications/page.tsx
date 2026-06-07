import Link from "next/link";
import { Bell, CheckCircle2 } from "lucide-react";
import { markAllNotificationsRead, markNotificationRead, markNotificationUnread } from "@/app/actions/notifications";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { getNotifications } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export default async function NotificationsPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const notifications = await getNotifications();
  const unread = notifications.filter((notification) => !notification.is_read).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Client comments, approvals, and revision requests that need agency attention."
        action={
          unread ? (
            <form action={markAllNotificationsRead}>
              <Button variant="secondary">
                <CheckCircle2 className="size-4" aria-hidden />
                Mark all read
              </Button>
            </form>
          ) : null
        }
      />

      <Panel className="overflow-hidden">
        {query?.error ? (
          <div className="border-b border-black/10 px-5 py-4 dark:border-white/10">
            <p className="rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p>
          </div>
        ) : null}
        {notifications.length ? (
          <div className="divide-y divide-black/5 dark:divide-white/5">
            {notifications.map((notification) => (
              <div className="grid gap-4 px-5 py-4 md:grid-cols-[auto_1fr_auto]" key={notification.id}>
                <div className={`mt-1 flex size-9 items-center justify-center rounded-md ${notification.is_read ? "bg-black/[0.04] text-ink-700 dark:bg-white/[0.06] dark:text-white/45" : "bg-coral-500 text-white"}`}>
                  <Bell className="size-4" aria-hidden />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink-950 dark:text-paper-50">{notification.title}</p>
                    {!notification.is_read ? <span className="rounded-md bg-mint-500/12 px-2 py-1 text-xs text-mint-500 dark:text-mint-300">Unread</span> : null}
                  </div>
                  <p className="mt-1 text-sm leading-6 text-ink-700/65 dark:text-white/55">{notification.body}</p>
                  <p className="mt-2 text-xs text-ink-700/50 dark:text-white/35">
                    {formatDate(notification.created_at)}
                    {notification.projects ? " · " : ""}
                    {notification.projects ? (
                      <Link className="font-medium underline" href={`/projects/${notification.projects.id}`}>
                        {notification.projects.name}
                      </Link>
                    ) : null}
                  </p>
                </div>
                {!notification.is_read ? (
                  <form action={markNotificationRead}>
                    <input type="hidden" name="notification_id" value={notification.id} />
                    <Button variant="secondary">Mark read</Button>
                  </form>
                ) : (
                  <form action={markNotificationUnread}>
                    <input type="hidden" name="notification_id" value={notification.id} />
                    <Button variant="ghost">Mark unread</Button>
                  </form>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5">
            <EmptyState
              title="No notifications"
              description="Client comments, approvals, and revision requests will appear here."
            />
          </div>
        )}
      </Panel>
    </>
  );
}
