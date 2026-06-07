import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { notFound } from "next/navigation";
import { deleteClientRecord, updateClientRecord } from "@/app/actions/clients";
import { ProjectTable } from "@/components/agency/project-table";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { SubmitButton } from "@/components/ui/submit-button";
import { getClient, getClientProjects } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export default async function ClientDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const client = await getClient(id);

  if (!client) notFound();

  const projects = await getClientProjects(client.id);

  return (
    <>
      <Link href="/clients" className="mb-4 inline-flex items-center gap-2 text-sm text-ink-700/65 hover:text-ink-950 dark:text-white/45 dark:hover:text-white">
        <ArrowLeft className="size-4" aria-hidden />
        Clients
      </Link>
      <PageHeader
        title={client.name}
        description={`${client.contact_name} · ${client.email} · Created ${formatDate(client.created_at)}`}
      />

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.25fr]">
        <div className="space-y-6">
          <Panel className="p-5">
            <form action={updateClientRecord} className="space-y-4">
              <input type="hidden" name="client_id" value={client.id} />
              <div>
                <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Edit client</h2>
                {query?.error ? <p className="mt-2 rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Client</Label>
                <Input id="name" name="name" defaultValue={client.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact_name">Contact</Label>
                <Input id="contact_name" name="contact_name" defaultValue={client.contact_name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={client.email} required />
              </div>
              <SubmitButton className="w-full" pendingLabel="Saving client...">Save client</SubmitButton>
            </form>
          </Panel>

          <Panel className="p-5">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Danger zone</h2>
            <p className="mt-2 text-sm leading-6 text-ink-700/60 dark:text-white/45">
              Deleting a client also removes their linked projects, comments, and design records.
            </p>
            <form action={deleteClientRecord} className="mt-4">
              <input type="hidden" name="client_id" value={client.id} />
              <Button className="w-full" variant="danger">
                <Trash2 className="size-4" aria-hidden />
                Delete client
              </Button>
            </form>
          </Panel>
        </div>

        <Panel className="overflow-hidden p-2">
          <div className="px-3 py-3">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Linked projects</h2>
          </div>
          {projects.length ? (
            <ProjectTable projects={projects} />
          ) : (
            <div className="p-3">
              <EmptyState
                title="No projects linked"
                description="Create a project and assign it to this client to start an approval workflow."
              />
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
