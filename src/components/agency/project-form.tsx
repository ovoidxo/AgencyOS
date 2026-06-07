import { Plus } from "lucide-react";
import type { Client, ProjectStatus } from "@/lib/types";
import { createProjectRecord } from "@/app/actions/projects";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { SubmitButton } from "@/components/ui/submit-button";

export function ProjectForm({
  clients,
  defaultProjectStatus = "Draft"
}: {
  clients: Client[];
  defaultProjectStatus?: ProjectStatus;
}) {
  return (
    <Panel className="p-5">
      <form action={createProjectRecord} className="space-y-4">
        <input type="hidden" name="status" value={defaultProjectStatus} />
        <div>
          <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Create project</h2>
          <p className="mt-1 text-sm text-ink-700/60 dark:text-white/45">Start a design approval workflow for a client.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Project</Label>
            <Input id="name" name="name" placeholder="June launch carousel" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="client_id">Client</Label>
            <Select id="client_id" name="client_id" required disabled={!clients.length}>
              {!clients.length ? <option value="">Create a client first</option> : null}
              {clients.map((client) => (
                <option value={client.id} key={client.id}>{client.name}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="due_date">Due date</Label>
            <Input id="due_date" name="due_date" type="date" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input id="notes" name="notes" placeholder="Internal production notes" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="brief">Brief</Label>
            <Textarea id="brief" name="brief" placeholder="Creative brief, deliverables, goals, and constraints." />
          </div>
        </div>
        <SubmitButton className="w-full sm:w-auto" pendingLabel="Creating project...">
          <Plus className="size-4" aria-hidden />
          Create project
        </SubmitButton>
      </form>
    </Panel>
  );
}
