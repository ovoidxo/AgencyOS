import Link from "next/link";
import { Check, MessageSquareText, RotateCcw } from "lucide-react";
import { addComment, clientDecision } from "@/app/actions/projects";
import { CommentThread } from "@/components/agency/comment-thread";
import { DesignPreview } from "@/components/agency/design-preview";
import { StatusBadge } from "@/components/agency/status-badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Label, Textarea } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { getPortalComments, getPortalDesigns, getPortalProjects } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export default async function PortalPage({
  params,
  searchParams
}: {
  params: Promise<{ token: string }>;
  searchParams?: Promise<{ error?: string }>;
}) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  const projects = await getPortalProjects(token);
  const project = projects[0];

  if (!project) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper-50 px-5 text-ink-900 dark:bg-ink-950 dark:text-paper-50">
        <Panel className="max-w-md p-6 text-center">
          <h1 className="text-xl font-semibold">Portal not found</h1>
          <p className="mt-2 text-sm text-ink-700/60 dark:text-white/45">Ask your agency for a fresh review link.</p>
          <Link className="mt-5 inline-flex text-sm font-medium underline" href="/login">Agency sign in</Link>
        </Panel>
      </main>
    );
  }

  const [designs, comments] = await Promise.all([
    getPortalDesigns(token, project.id),
    getPortalComments(token, project.id)
  ]);

  return (
    <main className="min-h-screen bg-paper-50 text-ink-900 dark:bg-ink-950 dark:text-paper-50">
      <header className="border-b border-black/10 bg-white/70 px-5 py-4 backdrop-blur-xl dark:border-white/10 dark:bg-ink-900/76">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <Link href={`/portal/${token}`} className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-ink-950 text-sm font-semibold text-white dark:bg-paper-50 dark:text-ink-950">
              AO
            </span>
            <span className="font-semibold">Client Portal</span>
          </Link>
          <StatusBadge status={project.status} />
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-700/55 dark:text-white/35">{project.clients?.name}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-ink-950 dark:text-paper-50">{project.name}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-700/65 dark:text-white/50">{project.brief}</p>
            {project.portal_message ? (
              <p className="mt-4 max-w-2xl rounded-lg border border-black/10 bg-white/72 px-4 py-3 text-sm leading-6 text-ink-700/72 shadow-sm dark:border-white/10 dark:bg-white/[0.055] dark:text-white/58">
                {project.portal_message}
              </p>
            ) : null}
          </div>

          <Panel className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Design review</h2>
                <p className="mt-1 text-sm text-ink-700/60 dark:text-white/45">Review the latest uploads and submit a decision.</p>
                {query?.error ? (
                  <p className="mt-3 rounded-md bg-coral-500/12 px-3 py-2 text-sm text-coral-500">{query.error}</p>
                ) : null}
              </div>
              <p className="text-sm text-ink-700/60 dark:text-white/45">Due {formatDate(project.due_date)}</p>
            </div>
            {designs.length ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {designs.map((design) => {
                  const designComments = comments.filter((comment) => comment.design_id === design.id);

                  return (
                    <DesignPreview design={design} key={design.id}>
                      <div className="space-y-4">
                        {designComments.length ? (
                          <div className="space-y-2">
                            {designComments.slice(-2).map((comment) => (
                              <div className="rounded-md bg-black/[0.04] p-3 text-sm dark:bg-white/[0.06]" key={comment.id}>
                                <p className="font-medium text-ink-950 dark:text-paper-50">{comment.author_name}</p>
                                <p className="mt-1 leading-6 text-ink-700/70 dark:text-white/60">{comment.body}</p>
                              </div>
                            ))}
                          </div>
                        ) : null}
                        <form action={addComment} className="space-y-2">
                          <input type="hidden" name="project_id" value={project.id} />
                          <input type="hidden" name="portal_token" value={token} />
                          <input type="hidden" name="design_id" value={design.id} />
                          <input type="hidden" name="author_name" value={project.clients?.contact_name ?? "Client"} />
                          <Label htmlFor={`comment-${design.id}`}>Comment</Label>
                          <Textarea id={`comment-${design.id}`} name="body" placeholder="Leave feedback on this design." required />
                          <Button className="w-full" variant="secondary">Send comment</Button>
                        </form>
                        <div className="grid gap-2">
                          <form action={clientDecision}>
                            <input type="hidden" name="project_id" value={project.id} />
                            <input type="hidden" name="portal_token" value={token} />
                            <input type="hidden" name="design_id" value={design.id} />
                            <input type="hidden" name="decision" value="approve" />
                            <Button className="w-full">
                              <Check className="size-4" aria-hidden />
                              Approve
                            </Button>
                          </form>
                          <form action={clientDecision} className="space-y-2">
                            <input type="hidden" name="project_id" value={project.id} />
                            <input type="hidden" name="portal_token" value={token} />
                            <input type="hidden" name="design_id" value={design.id} />
                            <input type="hidden" name="decision" value="revision" />
                            <Textarea name="feedback" placeholder="What should be revised?" required />
                            <Button className="w-full" variant="secondary">
                              <RotateCcw className="size-4" aria-hidden />
                              Request revision
                            </Button>
                          </form>
                        </div>
                      </div>
                    </DesignPreview>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                className="mt-5"
                title="No designs available"
                description="Your agency has not uploaded review files to this project yet."
              />
            )}
          </Panel>
        </section>

        <aside className="space-y-6">
          <Panel className="p-5">
            <div className="flex items-center gap-2">
              <MessageSquareText className="size-4 text-ink-700/50 dark:text-white/40" aria-hidden />
              <h2 className="text-base font-semibold text-ink-950 dark:text-paper-50">Comments</h2>
            </div>
            <div className="mt-5">
              <CommentThread comments={comments} />
            </div>
            <form action={addComment} className="mt-5 space-y-3">
              <input type="hidden" name="project_id" value={project.id} />
              <input type="hidden" name="portal_token" value={token} />
              <input type="hidden" name="author_name" value={project.clients?.contact_name ?? "Client"} />
              <Label htmlFor="body">Leave comment</Label>
              <Textarea id="body" name="body" placeholder="Add clear feedback for the design team." required />
              <Button className="w-full" variant="secondary">Send comment</Button>
            </form>
          </Panel>
        </aside>
      </div>
    </main>
  );
}
