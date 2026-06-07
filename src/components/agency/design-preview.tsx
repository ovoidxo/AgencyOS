import Image from "next/image";
import { FileText, ImageIcon, Trash2 } from "lucide-react";
import { deleteDesign } from "@/app/actions/projects";
import { Button } from "@/components/ui/button";
import type { Design } from "@/lib/types";
import { formatDate } from "@/lib/utils";

function formatBytes(size?: number | null) {
  if (!size) return null;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function DesignPreview({
  design,
  canDelete = false,
  children
}: {
  design: Design;
  canDelete?: boolean;
  children?: React.ReactNode;
}) {
  const source = design.signed_url ?? design.public_url;
  const isImage = design.content_type?.startsWith("image/") ?? true;

  return (
    <div className="overflow-hidden rounded-lg border border-black/10 bg-white dark:border-white/10 dark:bg-white/[0.04]">
      <div className="design-thumb relative aspect-[4/3] overflow-hidden">
        {source && isImage ? (
          <Image
            alt={design.file_name}
            className="object-cover"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            src={source}
          />
        ) : (
          <div className="absolute inset-0 p-5">
            <div className="absolute inset-x-6 top-6 h-7 rounded bg-black/10 dark:bg-white/10" />
            <div className="absolute bottom-5 left-5 right-16 space-y-2">
              <div className="h-3 rounded bg-ink-950/70 dark:bg-white/75" />
              <div className="h-3 w-2/3 rounded bg-ink-950/25 dark:bg-white/30" />
            </div>
            <div className="absolute bottom-5 right-5 flex size-9 items-center justify-center rounded-md bg-ink-950 text-white dark:bg-paper-50 dark:text-ink-950">
              {isImage ? <ImageIcon className="size-4" aria-hidden /> : <FileText className="size-4" aria-hidden />}
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink-900 dark:text-paper-50">{design.file_name}</p>
          <p className="text-xs text-ink-700/60 dark:text-white/45">
            Version {design.version} · {formatDate(design.created_at)}
            {formatBytes(design.file_size) ? ` · ${formatBytes(design.file_size)}` : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-md bg-black/[0.04] px-2 py-1 text-xs capitalize text-ink-700 dark:bg-white/[0.07] dark:text-white/60">
            {design.decision.replace("_", " ")}
          </span>
          {canDelete ? (
            <form action={deleteDesign}>
              <input type="hidden" name="design_id" value={design.id} />
              <input type="hidden" name="project_id" value={design.project_id} />
              <input type="hidden" name="file_path" value={design.file_path} />
              <Button className="size-8 px-0" variant="ghost" title="Delete design">
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </form>
          ) : null}
        </div>
      </div>
      {children ? <div className="border-t border-black/10 p-4 dark:border-white/10">{children}</div> : null}
    </div>
  );
}
