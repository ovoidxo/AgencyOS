import Link from "next/link";
import { CheckCircle2, Clock, FolderKanban, MessageSquareText, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel } from "@/components/ui/panel";
import { LinkButton } from "@/components/ui/button";
import { ProjectTable } from "@/components/agency/project-table";
import { StatusBadge } from "@/components/agency/status-badge";
import { getClients, getNotifications, getProjects } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const [projects, clients] = await Promise.all([getProjects(), getClients()]);
  let notifications: Awaited<ReturnType<typeof getNotifications>> = [];
  let notificationsError = "";

  try {
    notifications = await getNotifications();
  } catch (error) {
    notificationsError = error instanceof Error ? error.message : "Unable to load notifications.";
  }

  const waiting = projects.filter((project) => project.status === "Waiting for Approval").length;
  const approved = projects.filter((project) => project.status === "Approved").length;
  const active = projects.filter((project) => !["Published", "Approved"].includes(project.status)).length;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A calm command center for client approvals, production notes, and creative status."
        action={<LinkButton href="/projects">New project</LinkButton>}
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Active clients", value: clients.length, icon: Users, tint: "from-mint-300/28 to-white" },
          { label: "Active projects", value: active, icon: FolderKanban, tint: "from-iris-400/18 to-white" },
          { label: "Waiting approval", value: waiting, icon: Clock, tint: "from-sky-300/22 to-white" },
          { label: "Approved", value: approved, icon: CheckCircle2, tint: "from-emerald-300/22 to-white" }
        ].map((metric) => (
          <Panel className={`bg-gradient-to-br ${metric.tint} p-5`} key={metric.label}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-700/60 dark:text-white/45">{metric.label}</p>
              <span className="flex size-9 items-center justify-center rounded-md bg-white/80 text-ink-700 shadow-sm dark:bg-white/[0.08] dark:text-white/65">
                <metric.icon className="size-4" aria-hidden />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-normal text-ink-950 dark:text-paper-50">{metric.value}</p>
          </Panel>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <Panel className="p-2">
          <div className="flex items-center justify-between px-3 py-3">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Current projects</h2>
            <LinkButton href="/projects" variant="ghost" className="h-8 px-2">View all</LinkButton>
          </div>
          <ProjectTable projects={projects.slice(0, 5)} />
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Recent activity</h2>
            <LinkButton href="/notifications" variant="ghost" className="h-8 px-2">Open</LinkButton>
          </div>
          <div className="mt-5 space-y-3">
            {notificationsError ? (
              <div className="rounded-lg border border-coral-500/20 bg-coral-500/8 p-4">
                <p className="text-sm font-medium text-coral-500">Notifications need setup</p>
                <p className="mt-2 text-xs leading-5 text-ink-700/65 dark:text-white/55">{notificationsError}</p>
              </div>
            ) : notifications.length ? notifications.slice(0, 5).map((notification) => (
              <div className="rounded-lg border border-black/10 p-4 dark:border-white/10" key={notification.id}>
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-black/[0.04] text-ink-700 dark:bg-white/[0.06] dark:text-white/50">
                    <MessageSquareText className="size-4" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-950 dark:text-paper-50">{notification.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-700/60 dark:text-white/45">{notification.body}</p>
                    {notification.projects ? (
                      <Link className="mt-2 inline-flex text-xs font-medium underline" href={`/projects/${notification.projects.id}`}>
                        {notification.projects.name}
                      </Link>
                    ) : null}
                  </div>
                  <p className="ml-auto shrink-0 text-xs text-ink-700/45 dark:text-white/35">{formatDate(notification.created_at)}</p>
                </div>
              </div>
            )) : projects.slice(0, 4).map((project) => (
              <div className="rounded-lg border border-black/10 p-4 dark:border-white/10" key={project.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-950 dark:text-paper-50">{project.name}</p>
                    <p className="mt-1 text-xs text-ink-700/60 dark:text-white/45">{project.clients?.name}</p>
                  </div>
                  <StatusBadge status={project.status} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </>
  );
}
