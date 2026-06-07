import { Panel } from "@/components/ui/panel";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-56 animate-pulse rounded-md bg-black/10 dark:bg-white/10" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Panel className="h-32 animate-pulse" key={index} />
        ))}
      </div>
      <Panel className="h-96 animate-pulse" />
    </div>
  );
}
