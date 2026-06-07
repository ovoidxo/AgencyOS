import { Plus } from "lucide-react";
import { createClientRecord } from "@/app/actions/clients";
import { Input, Label } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { SubmitButton } from "@/components/ui/submit-button";

export function ClientForm() {
  return (
    <Panel className="p-5">
      <form action={createClientRecord} className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Create client</h2>
          <p className="mt-1 text-sm text-ink-700/60 dark:text-white/45">Add a client and generate a secure portal token.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Client</Label>
            <Input id="name" name="name" placeholder="Aster Coffee Co." required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact_name">Contact</Label>
            <Input id="contact_name" name="contact_name" placeholder="Mia Chen" required />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" placeholder="client@example.com" type="email" required />
          </div>
        </div>
        <SubmitButton className="w-full sm:w-auto" pendingLabel="Adding client...">
          <Plus className="size-4" aria-hidden />
          Add client
        </SubmitButton>
      </form>
    </Panel>
  );
}
