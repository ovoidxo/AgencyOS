import Link from "next/link";
import type { Project } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/agency/status-badge";

export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="text-xs uppercase tracking-[0.12em] text-ink-700/55 dark:text-white/35">
          <tr className="border-b border-black/10 dark:border-white/10">
            <th className="px-4 py-3 font-medium">Project</th>
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Due</th>
            <th className="px-4 py-3 font-medium">Updated</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr className="border-b border-black/5 last:border-0 dark:border-white/5" key={project.id}>
              <td className="px-4 py-4">
                <Link className="font-medium text-ink-900 hover:underline dark:text-paper-50" href={`/projects/${project.id}`}>
                  {project.name}
                </Link>
                <p className="mt-1 max-w-md truncate text-xs text-ink-700/60 dark:text-white/45">{project.brief}</p>
              </td>
              <td className="px-4 py-4 text-ink-700 dark:text-white/65">{project.clients?.name ?? "Unassigned"}</td>
              <td className="px-4 py-4"><StatusBadge status={project.status} /></td>
              <td className="px-4 py-4 text-ink-700 dark:text-white/65">{formatDate(project.due_date)}</td>
              <td className="px-4 py-4 text-ink-700 dark:text-white/65">{formatDate(project.updated_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
