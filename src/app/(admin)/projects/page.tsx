import { ProjectForm } from "@/components/agency/project-form";
import { ProjectTable } from "@/components/agency/project-table";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { getClients, getProfile, getProjects } from "@/lib/queries";

export default async function ProjectsPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const [projects, clients, profile] = await Promise.all([getProjects(), getClients(), getProfile()]);

  return (
    <>
      <PageHeader
        title="Projects"
        description="Create projects, monitor approvals, and move content through production statuses."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.3fr]">
        <ProjectForm clients={clients} defaultProjectStatus={profile?.default_project_status ?? "Draft"} />
        <Panel className="overflow-hidden p-2">
          <div className="px-3 py-3">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">All projects</h2>
            {query?.error ? <p className="mt-2 rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p> : null}
          </div>
          {projects.length ? (
            <ProjectTable projects={projects} />
          ) : (
            <div className="p-3">
              <EmptyState
                title="No projects yet"
                description="Create a project, assign it to a client, and upload files for approval."
              />
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
