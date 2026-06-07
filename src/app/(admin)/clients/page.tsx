import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { ClientForm } from "@/components/agency/client-form";
import { PageHeader } from "@/components/layout/page-header";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { getClients } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <>
      <PageHeader
        title="Clients"
        description="Create client records and share tokenized portals for design review."
      />

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <ClientForm />
        <Panel className="overflow-hidden">
          <div className="border-b border-black/10 px-5 py-4 dark:border-white/10">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Client directory</h2>
          </div>
          <div className="divide-y divide-black/5 dark:divide-white/5">
            {clients.length ? clients.map((client) => (
              <div className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_auto]" key={client.id}>
                <div className="min-w-0">
                  <Link href={`/clients/${client.id}`} className="font-medium text-ink-950 hover:underline dark:text-paper-50">{client.name}</Link>
                  <p className="mt-1 text-sm text-ink-700/60 dark:text-white/45">{client.contact_name} · {client.email}</p>
                  <p className="mt-2 text-xs text-ink-700/50 dark:text-white/35">Created {formatDate(client.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    className="inline-flex size-9 items-center justify-center rounded-md border border-black/10 text-ink-700 transition hover:bg-black/[0.04] dark:border-white/10 dark:text-white/60 dark:hover:bg-white/[0.06]"
                    href={`/clients/${client.id}`}
                    title="View client"
                  >
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <a
                    className="inline-flex size-9 items-center justify-center rounded-md border border-black/10 text-ink-700 transition hover:bg-black/[0.04] dark:border-white/10 dark:text-white/60 dark:hover:bg-white/[0.06]"
                    href={`/portal/${client.portal_token}`}
                    title="Open portal"
                  >
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                </div>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState
                  title="No clients yet"
                  description="Create your first client to start assigning projects and sharing approval links."
                  action={<LinkButton href="/clients" variant="secondary">Add a client</LinkButton>}
                />
              </div>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
