import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoClients, demoComments, demoDesigns, demoNotifications, demoProjects } from "@/lib/mock-data";
import { dataError } from "@/lib/data-error";
import type { Client, Comment, Design, Notification, Profile, Project } from "@/lib/types";

export async function getCurrentUser() {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } =
    await supabase.auth.getUser();

  if (error) {
    if (error.message.toLowerCase().includes("session")) {
      return null;
    }
    throw dataError("Unable to load current user", error.message);
  }

  return data.user;
}

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      id: "agency-demo",
      full_name: "Alex Morgan",
      role: "agency_admin",
      company_name: "Northstar Studio",
      avatar_url: null,
      default_project_status: "Draft",
      default_portal_message: "Please review the latest designs and leave feedback.",
      notify_client_comments: true,
      notify_approval_updates: true,
      notify_revision_requests: true,
      compact_ui: false,
      auto_open_portal_links: true,
      created_at: "2026-05-18T09:00:00Z"
    };
  }

  const user = await getCurrentUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw dataError("Unable to load profile", error.message);

  return data ?? {
    id: user.id,
    full_name: String(user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Agency Admin"),
    role: "agency_admin",
    company_name: String(user.user_metadata?.company_name ?? "AgencyOS Workspace"),
    avatar_url: null,
    default_project_status: "Draft",
    default_portal_message: "Please review the latest designs and leave feedback.",
    notify_client_comments: true,
    notify_approval_updates: true,
    notify_revision_requests: true,
    compact_ui: false,
    auto_open_portal_links: true,
    created_at: user.created_at
  };
}

export async function getClients(): Promise<Client[]> {
  const supabase = await createClient();
  if (!supabase) return demoClients;

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw dataError("Unable to load clients", error.message);
  return data ?? [];
}

export async function getClient(clientId: string): Promise<Client | null> {
  const supabase = await createClient();
  if (!supabase) return demoClients.find((client) => client.id === clientId) ?? null;

  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", clientId)
    .maybeSingle();

  if (error) throw dataError("Unable to load client", error.message);
  return data;
}

export async function getProjects(): Promise<Project[]> {
  const supabase = await createClient();
  if (!supabase) return demoProjects;

  const { data, error } = await supabase
    .from("projects")
    .select("*, clients(name, contact_name, email, portal_token)")
    .order("updated_at", { ascending: false });

  if (error) throw dataError("Unable to load projects", error.message);
  return (data ?? []) as Project[];
}

export async function getClientProjects(clientId: string): Promise<Project[]> {
  const supabase = await createClient();
  if (!supabase) return demoProjects.filter((project) => project.client_id === clientId);

  const { data, error } = await supabase
    .from("projects")
    .select("*, clients(name, contact_name, email, portal_token)")
    .eq("client_id", clientId)
    .order("updated_at", { ascending: false });

  if (error) throw dataError("Unable to load linked projects", error.message);
  return (data ?? []) as Project[];
}

export async function getProject(projectId: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((project) => project.id === projectId) ?? null;
}

async function addSignedUrls(supabase: Awaited<ReturnType<typeof createClient>>, designs: Design[]) {
  if (designs.length === 0) return designs;
  const storageClient = createAdminClient() ?? supabase;
  if (!storageClient) return designs;

  return Promise.all(
    designs.map(async (design) => {
      if (design.public_url || design.file_path.startsWith("/")) {
        return { ...design, signed_url: design.public_url };
      }

      const { data, error } = await storageClient.storage
        .from("designs")
        .createSignedUrl(design.file_path, 60 * 60);

      if (error) {
        return { ...design, signed_url: null };
      }

      return { ...design, signed_url: data?.signedUrl ?? null };
    })
  );
}

export async function getDesigns(projectId?: string): Promise<Design[]> {
  const supabase = await createClient();
  if (!supabase) {
    return projectId ? demoDesigns.filter((design) => design.project_id === projectId) : demoDesigns;
  }

  let query = supabase.from("designs").select("*").order("created_at", { ascending: false });
  if (projectId) query = query.eq("project_id", projectId);

  const { data, error } = await query;
  if (error) throw dataError("Unable to load designs", error.message);
  return addSignedUrls(supabase, (data ?? []) as Design[]);
}

export async function getComments(projectId: string): Promise<Comment[]> {
  const supabase = await createClient();
  if (!supabase) {
    return demoComments.filter((comment) => comment.project_id === projectId);
  }

  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) throw dataError("Unable to load comments", error.message);
  return data ?? [];
}

export async function getNotifications(): Promise<Notification[]> {
  const supabase = await createClient();
  if (!supabase) return [...demoNotifications] as Notification[];

  const { data, error } = await supabase
    .from("notifications")
    .select("*, projects(id, name, share_token)")
    .order("created_at", { ascending: false });

  if (error) throw dataError("Unable to load notifications", error.message);
  return (data ?? []) as Notification[];
}

export async function getUnreadNotificationCount() {
  const notifications = await getNotifications();
  return notifications.filter((notification) => !notification.is_read).length;
}

export async function getPortalProjects(token: string): Promise<Project[]> {
  const supabase = await createClient();
  if (!supabase) {
    return demoProjects.filter((project) => project.share_token === token || project.clients?.portal_token === token);
  }

  const { data, error } = await supabase.rpc("get_portal_projects", {
    input_token: token
  });

  if (error) throw dataError("Unable to load portal project", error.message);

  return (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    agency_id: String(row.agency_id),
    client_id: String(row.client_id),
    share_token: String(row.share_token),
    name: String(row.name),
    brief: String(row.brief ?? ""),
    notes: String(row.notes ?? ""),
    status: row.status as Project["status"],
    due_date: row.due_date ? String(row.due_date) : null,
    portal_message: String(row.portal_message ?? "Please review the latest designs and leave feedback."),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    clients: {
      name: String(row.client_name),
      contact_name: String(row.client_contact_name),
      email: String(row.client_email),
      portal_token: String(row.client_portal_token)
    }
  }));
}

export async function getPortalDesigns(token: string, projectId: string): Promise<Design[]> {
  const supabase = await createClient();
  if (!supabase) {
    return demoDesigns.filter((design) => design.project_id === projectId);
  }

  const { data, error } = await supabase.rpc("get_portal_designs", {
    input_token: token,
    input_project_id: projectId
  });

  if (error) throw dataError("Unable to load portal designs", error.message);
  return addSignedUrls(supabase, (data ?? []) as Design[]);
}

export async function getPortalComments(token: string, projectId: string): Promise<Comment[]> {
  const supabase = await createClient();
  if (!supabase) {
    return demoComments.filter((comment) => comment.project_id === projectId);
  }

  const { data, error } = await supabase.rpc("get_portal_comments", {
    input_token: token,
    input_project_id: projectId
  });

  if (error) throw dataError("Unable to load portal comments", error.message);
  return (data ?? []) as Comment[];
}
