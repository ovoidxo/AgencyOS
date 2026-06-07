import type { Comment } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";

export function CommentThread({ comments }: { comments: Comment[] }) {
  if (!comments.length) {
    return (
      <div className="rounded-lg border border-dashed border-black/15 p-6 text-sm text-ink-700/70 dark:border-white/15 dark:text-white/50">
        No comments yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div className="flex gap-3" key={comment.id}>
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-ink-950 text-xs font-semibold text-white dark:bg-paper-50 dark:text-ink-950">
            {initials(comment.author_name)}
          </div>
          <div className="min-w-0 flex-1 rounded-lg border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink-900 dark:text-paper-50">{comment.author_name}</p>
              <p className="text-xs text-ink-700/55 dark:text-white/40">{formatDate(comment.created_at)}</p>
            </div>
            <p className="mt-2 text-sm leading-6 text-ink-700 dark:text-white/70">{comment.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
