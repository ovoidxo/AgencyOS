import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { updateProjectRecord } from "@/app/actions/projects";
import { PageHeader } from "@/components/layout/page-header";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { SubmitButton } from "@/components/ui/submit-button";
import { PROJECT_STATUSES } from "@/lib/constants";
import { getClients, getProject } from "@/lib/queries";

export default async function EditProjectPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [project, clients] = await Promise.all([getProject(id), getClients()]);

  if (!project) notFound();

  return (
    <>
      <Link href={`/projects/${project.id}`} className="mb-4 inline-flex items-center gap-2 text-sm text-ink-700/65 hover:text-ink-950 dark:text-white/45 dark:hover:text-white">
        <ArrowLeft className="size-4" aria-hidden />
        Project
      </Link>
      <PageHeader title="Edit project" description="Update client assignment, status, brief, due date, and notes." />

      <Panel className="max-w-3xl p-5">
        <form action={updateProjectRecord} className="space-y-4">
          <input type="hidden" name="project_id" value={project.id} />
          {query?.error ? <p className="rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Project</Label>
              <Input id="name" name="name" defaultValue={project.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client_id">Client</Label>
              <Select id="client_id" name="client_id" defaultValue={project.client_id} required>
                {clients.map((client) => (
                  <option value={client.id} key={client.id}>{client.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={project.status}>
                {PROJECT_STATUSES.map((status) => (
                  <option value={status} key={status}>{status}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_date">Due date</Label>
              <Input id="due_date" name="due_date" type="date" defaultValue={project.due_date ?? ""} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="brief">Brief</Label>
              <Textarea id="brief" name="brief" defaultValue={project.brief} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" defaultValue={project.notes} />
            </div>
          </div>
          <SubmitButton pendingLabel="Saving project...">Save project</SubmitButton>
        </form>
      </Panel>
    </>
  );
}
