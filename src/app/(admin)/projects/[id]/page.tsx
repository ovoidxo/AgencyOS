import { ArrowLeft, CheckCircle2, Link as LinkIcon, Pencil, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { addComment, deleteProjectRecord, updateProjectNotes, updateProjectStatus } from "@/app/actions/projects";
import { CommentThread } from "@/components/agency/comment-thread";
import { DesignPreview } from "@/components/agency/design-preview";
import { StatusBadge } from "@/components/agency/status-badge";
import { UploadDesignForm } from "@/components/agency/upload-design-form";
import { PageHeader } from "@/components/layout/page-header";
import { Button, LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Label, Select, Textarea } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { PROJECT_STATUSES } from "@/lib/constants";
import { getComments, getDesigns, getProfile, getProject } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export default async function ProjectDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const project = await getProject(id);
  if (!project) {
    return (
      <Panel className="p-8">
        <EmptyState title="Project not found" description="This project may have been deleted or you may not have access." />
      </Panel>
    );
  }
  const [designs, comments, profile] = await Promise.all([
    getDesigns(project.id),
    getComments(project.id),
    getProfile()
  ]);
  const portalHref = `/portal/${project.share_token}`;
  const portalTarget = profile?.auto_open_portal_links ? "_blank" : undefined;

  return (
    <>
      <Link href="/projects" className="mb-4 inline-flex items-center gap-2 text-sm text-ink-700/65 hover:text-ink-950 dark:text-white/45 dark:hover:text-white">
        <ArrowLeft className="size-4" aria-hidden />
        Projects
      </Link>
      <PageHeader
        title={project.name}
        description={project.brief}
        action={
          <div className="flex flex-wrap gap-2">
            <LinkButton href={`/projects/${project.id}/edit`} variant="secondary"><Pencil className="size-4" aria-hidden /> Edit</LinkButton>
            <LinkButton href={portalHref} rel={portalTarget ? "noreferrer" : undefined} target={portalTarget} variant="secondary"><LinkIcon className="size-4" aria-hidden /> Portal</LinkButton>
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <div className="space-y-6">
          <Panel className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Uploaded designs</h2>
                <p className="mt-1 text-sm text-ink-700/60 dark:text-white/45">Image concepts ready for review and approval.</p>
                {query?.error ? <p className="mt-3 rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p> : null}
              </div>
              <StatusBadge status={project.status} />
            </div>
            {designs.length ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {designs.map((design) => (
                  <DesignPreview canDelete design={design} key={design.id} />
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-5"
                title="No designs uploaded"
                description="Upload one or more files to start the client review workflow."
              />
            )}
            <div className="mt-5">
              <UploadDesignForm projectId={project.id} />
            </div>
          </Panel>

          <Panel className="p-5">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Client comments</h2>
            <div className="mt-5">
              <CommentThread comments={comments} />
            </div>
            <form action={addComment} className="mt-5 space-y-3">
              <input type="hidden" name="project_id" value={project.id} />
              <input type="hidden" name="author_name" value="Agency Admin" />
              <Label htmlFor="body">Add note</Label>
              <Textarea id="body" name="body" placeholder="Reply to the client or add a visible project note." required />
              <Button variant="secondary">Post comment</Button>
            </form>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel className="p-5">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Project controls</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink-700/60 dark:text-white/45">Client</dt>
                <dd className="font-medium text-ink-950 dark:text-paper-50">{project.clients?.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink-700/60 dark:text-white/45">Due</dt>
                <dd className="font-medium text-ink-950 dark:text-paper-50">{formatDate(project.due_date)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink-700/60 dark:text-white/45">Updated</dt>
                <dd className="font-medium text-ink-950 dark:text-paper-50">{formatDate(project.updated_at)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink-700/60 dark:text-white/45">Share link</dt>
                <dd className="truncate font-medium text-ink-950 dark:text-paper-50">{portalHref}</dd>
              </div>
            </dl>
            <form action={updateProjectStatus} className="mt-5 space-y-3">
              <input type="hidden" name="project_id" value={project.id} />
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={project.status}>
                {PROJECT_STATUSES.map((status) => (
                  <option value={status} key={status}>{status}</option>
                ))}
              </Select>
              <Button className="w-full" variant="secondary">
                <CheckCircle2 className="size-4" aria-hidden />
                Update status
              </Button>
            </form>
          </Panel>

          <Panel className="p-5">
            <form action={updateProjectNotes} className="space-y-3">
              <input type="hidden" name="project_id" value={project.id} />
              <Label htmlFor="notes">Project notes</Label>
              <Textarea id="notes" name="notes" defaultValue={project.notes} />
              <Button className="w-full" variant="secondary">
                <Save className="size-4" aria-hidden />
                Save notes
              </Button>
            </form>
          </Panel>

          <Panel className="p-5">
            <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Danger zone</h2>
            <p className="mt-2 text-sm leading-6 text-ink-700/60 dark:text-white/45">
              Delete the project, its comments, notifications, design records, and storage files.
            </p>
            <form action={deleteProjectRecord} className="mt-4">
              <input type="hidden" name="project_id" value={project.id} />
              <Button className="w-full" variant="danger">
                <Trash2 className="size-4" aria-hidden />
                Delete project
              </Button>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}
