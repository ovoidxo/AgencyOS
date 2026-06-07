import {
  BellRing,
  CheckCircle2,
  Database,
  KeyRound,
  LayoutDashboard,
  Link as LinkIcon,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  UserRound
} from "lucide-react";
import { updateProfileSettings } from "@/app/actions/settings";
import { ThemeModeControl } from "@/components/theme/theme-mode-control";
import { PageHeader } from "@/components/layout/page-header";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { SubmitButton } from "@/components/ui/submit-button";
import { PROJECT_STATUSES } from "@/lib/constants";
import { getProfile } from "@/lib/queries";
import { getSupabaseConfigIssue, hasSupabaseEnv } from "@/lib/supabase/env";
import type { Profile } from "@/lib/types";

function statusLabel(isReady: boolean) {
  return isReady ? "Ready" : "Needs attention";
}

function StatusRow({
  icon: Icon,
  label,
  value,
  ready = true
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
  ready?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <div className={`flex size-9 shrink-0 items-center justify-center rounded-md ${ready ? "bg-mint-500/12 text-mint-500" : "bg-coral-500/12 text-coral-500"}`}>
        <Icon className="size-4" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink-950 dark:text-paper-50">{label}</p>
        <p className="mt-1 break-words text-sm leading-6 text-ink-700/65 dark:text-white/50">{value}</p>
      </div>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  description
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-11 items-center justify-center rounded-xl bg-ink-950 text-white shadow-sm dark:bg-paper-50 dark:text-ink-950">
        <Icon className="size-5" aria-hidden />
      </div>
      <div>
        <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">{title}</h2>
        <p className="mt-1 text-sm text-ink-700/60 dark:text-white/45">{description}</p>
      </div>
    </div>
  );
}

function ToggleRow({
  name,
  label,
  description,
  defaultChecked
}: {
  name: string;
  label: string;
  description: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-black/10 bg-white/70 p-4 shadow-sm transition hover:bg-white dark:border-white/10 dark:bg-white/[0.045] dark:hover:bg-white/[0.075]">
      <span>
        <span className="block text-sm font-medium text-ink-950 dark:text-paper-50">{label}</span>
        <span className="mt-1 block text-sm leading-6 text-ink-700/58 dark:text-white/42">{description}</span>
      </span>
      <input className="peer sr-only" defaultChecked={defaultChecked} name={name} type="checkbox" />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-ink-950/12 transition after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition peer-checked:bg-ink-950 peer-checked:after:translate-x-5 dark:bg-white/14 dark:peer-checked:bg-paper-50 dark:after:bg-ink-950" />
    </label>
  );
}

function profileWithDefaults(profile: Profile | null) {
  return {
    full_name: profile?.full_name ?? "",
    company_name: profile?.company_name ?? "",
    default_project_status: profile?.default_project_status ?? "Draft",
    default_portal_message: profile?.default_portal_message ?? "Please review the latest designs and leave feedback.",
    notify_client_comments: profile?.notify_client_comments ?? true,
    notify_approval_updates: profile?.notify_approval_updates ?? true,
    notify_revision_requests: profile?.notify_revision_requests ?? true,
    compact_ui: profile?.compact_ui ?? false,
    auto_open_portal_links: profile?.auto_open_portal_links ?? true
  };
}

export default async function SettingsPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string; message?: string }>;
}) {
  const query = await searchParams;
  let profile: Profile | null = null;
  let profileError = "";

  try {
    profile = await getProfile();
  } catch (error) {
    profileError = error instanceof Error ? error.message : "Unable to load profile settings.";
  }

  const defaults = profileWithDefaults(profile);
  const supabaseIssue = getSupabaseConfigIssue();
  const supabaseReady = hasSupabaseEnv();
  const serviceRoleReady = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("YOUR_") &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.toLowerCase().includes("placeholder")
  );

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your AgencyOS workspace, profile, and Supabase setup."
      />

      {query?.error ? (
        <p className="mb-6 rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p>
      ) : null}
      {query?.message ? (
        <p className="mb-6 rounded-md bg-mint-500/12 px-3 py-2 text-sm text-mint-500 dark:text-mint-300">{query.message}</p>
      ) : null}
      {profileError ? (
        <p className="mb-6 rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{profileError}</p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <form action={updateProfileSettings} className="space-y-6">
          <Panel className="p-5">
            <SectionHeader
              icon={UserRound}
              title="Profile"
              description="Your name and workspace identity across AgencyOS."
            />

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <Input id="full_name" name="full_name" defaultValue={defaults.full_name} placeholder="Alex Morgan" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_name">Workspace name</Label>
                <Input id="company_name" name="company_name" defaultValue={defaults.company_name} placeholder="Northstar Studio" required />
              </div>
            </div>
          </Panel>

          <Panel className="p-5">
            <SectionHeader
              icon={Palette}
              title="Appearance"
              description="Choose how the admin workspace feels on this device."
            />
            <div className="mt-5 space-y-4">
              <ThemeModeControl />
              <ToggleRow
                defaultChecked={defaults.compact_ui}
                description="Tightens vertical spacing in the admin shell for denser review days."
                label="Compact UI"
                name="compact_ui"
              />
            </div>
          </Panel>

          <Panel className="p-5">
            <SectionHeader
              icon={SlidersHorizontal}
              title="Workspace defaults"
              description="Set the defaults used when new projects and portal links are created."
            />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="default_project_status">Default project status</Label>
                <Select id="default_project_status" name="default_project_status" defaultValue={defaults.default_project_status}>
                  {PROJECT_STATUSES.map((status) => (
                    <option value={status} key={status}>{status}</option>
                  ))}
                </Select>
              </div>
              <ToggleRow
                defaultChecked={defaults.auto_open_portal_links}
                description="Open generated project portal links in a new tab from the admin workspace."
                label="Open portal links in new tab"
                name="auto_open_portal_links"
              />
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="default_portal_message">Default client portal message</Label>
                <Textarea
                  id="default_portal_message"
                  name="default_portal_message"
                  defaultValue={defaults.default_portal_message}
                  placeholder="Please review the latest designs and leave feedback."
                />
              </div>
            </div>
          </Panel>

          <Panel className="p-5">
            <SectionHeader
              icon={BellRing}
              title="Notifications"
              description="Control which client actions create in-app notifications."
            />
            <div className="mt-5 grid gap-3">
              <ToggleRow
                defaultChecked={defaults.notify_client_comments}
                description="Notify when a client leaves feedback on a design or project."
                label="Client comments"
                name="notify_client_comments"
              />
              <ToggleRow
                defaultChecked={defaults.notify_approval_updates}
                description="Notify when a client approves a design from the portal."
                label="Approval updates"
                name="notify_approval_updates"
              />
              <ToggleRow
                defaultChecked={defaults.notify_revision_requests}
                description="Notify when a client requests revisions from the portal."
                label="Revision requests"
                name="notify_revision_requests"
              />
            </div>
          </Panel>

          <SubmitButton className="w-full sm:w-auto" pendingLabel="Saving settings...">
            <CheckCircle2 className="size-4" aria-hidden />
            Save settings
          </SubmitButton>
        </form>

        <Panel className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Supabase setup</h2>
              <p className="mt-1 text-sm text-ink-700/60 dark:text-white/45">Environment and database readiness for the MVP.</p>
            </div>
            <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${supabaseReady ? "bg-mint-500/12 text-mint-500" : "bg-coral-500/12 text-coral-500"}`}>
              {statusLabel(supabaseReady)}
            </span>
          </div>

          <div className="mt-5 grid gap-3">
            <StatusRow
              icon={LinkIcon}
              label="Project URL"
              ready={supabaseReady}
              value={process.env.NEXT_PUBLIC_SUPABASE_URL || "Missing NEXT_PUBLIC_SUPABASE_URL"}
            />
            <StatusRow
              icon={KeyRound}
              label="Anon key"
              ready={supabaseReady}
              value={supabaseReady ? "Configured" : "Missing or placeholder NEXT_PUBLIC_SUPABASE_ANON_KEY"}
            />
            <StatusRow
              icon={ShieldCheck}
              label="Service-role key"
              ready={serviceRoleReady}
              value={serviceRoleReady ? "Configured for private Storage signed URLs" : "Missing or placeholder SUPABASE_SERVICE_ROLE_KEY"}
            />
            <StatusRow
              icon={Database}
              label="Database schema"
              ready={supabaseReady}
              value={supabaseIssue ?? "Run supabase/schema.sql in Supabase SQL Editor if any table errors appear."}
            />
            <StatusRow
              icon={LayoutDashboard}
              label="Required env"
              value="NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_APP_URL"
            />
          </div>
        </Panel>
      </div>
    </>
  );
}
