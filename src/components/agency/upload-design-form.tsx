import { Upload } from "lucide-react";
import { uploadDesign } from "@/app/actions/projects";
import { Label } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export function UploadDesignForm({ projectId }: { projectId: string }) {
  return (
    <form action={uploadDesign} className="rounded-lg border border-dashed border-black/15 p-5 dark:border-white/15">
      <input type="hidden" name="project_id" value={projectId} />
      <div className="space-y-3">
        <Label htmlFor="design">Upload image design</Label>
        <input
          id="design"
          name="designs"
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,application/pdf"
          className="block w-full cursor-pointer rounded-md border border-black/10 bg-white/70 text-sm text-ink-700 file:mr-4 file:h-10 file:border-0 file:bg-ink-950 file:px-4 file:text-sm file:font-medium file:text-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white/55 dark:file:bg-paper-50 dark:file:text-ink-950"
        />
        <SubmitButton variant="secondary" pendingLabel="Uploading...">
          <Upload className="size-4" aria-hidden />
          Upload design
        </SubmitButton>
      </div>
    </form>
  );
}
