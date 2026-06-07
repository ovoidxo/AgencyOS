export type UserRole = "agency_admin" | "client";

export type ProjectStatus =
  | "Draft"
  | "Waiting for Approval"
  | "Revision Requested"
  | "Approved"
  | "Scheduled"
  | "Published";

export type DesignDecision = "pending" | "approved" | "revision_requested";

export type Profile = {
  id: string;
  full_name: string;
  role: UserRole;
  company_name: string | null;
  avatar_url: string | null;
  default_project_status: ProjectStatus;
  default_portal_message: string;
  notify_client_comments: boolean;
  notify_approval_updates: boolean;
  notify_revision_requests: boolean;
  compact_ui: boolean;
  auto_open_portal_links: boolean;
  created_at: string;
};

export type Client = {
  id: string;
  agency_id: string;
  name: string;
  contact_name: string;
  email: string;
  portal_token: string;
  created_at: string;
};

export type Project = {
  id: string;
  agency_id: string;
  client_id: string;
  share_token: string;
  name: string;
  brief: string;
  notes: string;
  status: ProjectStatus;
  due_date: string | null;
  portal_message?: string | null;
  created_at: string;
  updated_at: string;
  clients?: Pick<Client, "name" | "contact_name" | "email" | "portal_token"> | null;
};

export type Design = {
  id: string;
  project_id: string;
  agency_id: string;
  file_path: string;
  file_name: string;
  public_url: string | null;
  signed_url?: string | null;
  content_type: string | null;
  file_size: number | null;
  version: number;
  decision: DesignDecision;
  created_at: string;
};

export type Comment = {
  id: string;
  project_id: string;
  design_id: string | null;
  author_id: string | null;
  author_name: string;
  body: string;
  is_client_visible: boolean;
  created_at: string;
};

export type NotificationType = "client_comment" | "client_approved" | "client_revision";

export type Notification = {
  id: string;
  agency_id: string;
  project_id: string | null;
  design_id: string | null;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
  projects?: Pick<Project, "id" | "name" | "share_token"> | null;
};
