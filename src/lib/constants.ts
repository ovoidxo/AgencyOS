import type { ProjectStatus } from "@/lib/types";

export const PROJECT_STATUSES: ProjectStatus[] = [
  "Draft",
  "Waiting for Approval",
  "Revision Requested",
  "Approved",
  "Scheduled",
  "Published"
];

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; tone: "neutral" | "blue" | "orange" | "green" | "mint" | "purple" }
> = {
  Draft: { label: "Draft", tone: "neutral" },
  "Waiting for Approval": { label: "Waiting", tone: "blue" },
  "Revision Requested": { label: "Revision", tone: "orange" },
  Approved: { label: "Approved", tone: "green" },
  Scheduled: { label: "Scheduled", tone: "purple" },
  Published: { label: "Published", tone: "mint" }
};
