"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PROJECT_STATUSES } from "@/lib/constants";
import type { ProjectStatus } from "@/lib/types";

const MAX_UPLOAD_SIZE = 20 * 1024 * 1024;
const ACCEPTED_UPLOAD_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf"]);

function projectError(path: string, message: string) {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function parseStatus(value: FormDataEntryValue | null): ProjectStatus | null {
  const status = String(value ?? "");
  return PROJECT_STATUSES.includes(status as ProjectStatus) ? (status as ProjectStatus) : null;
}

async function getUserId() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, userId: null };

  const {
    data: { user }
  } = await supabase.auth.getUser();

  return { supabase, userId: user?.id ?? null };
}

export async function createProjectRecord(formData: FormData) {
  const { supabase, userId } = await getUserId();
  if (!supabase) redirect("/projects");
  if (!userId) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  const clientId = String(formData.get("client_id") ?? "").trim();
  const status = parseStatus(formData.get("status")) ?? "Draft";

  if (!name || !clientId) {
    projectError("/projects", "Project name and client are required.");
  }

  const { data, error } = await supabase.from("projects").insert({
    agency_id: userId,
    client_id: clientId,
      name,
      brief: String(formData.get("brief") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      status,
      due_date: String(formData.get("due_date") || "") || null
  }).select("id").single();

  if (error) projectError("/projects", `Unable to create project: ${error.message}`);

  revalidatePath("/projects");
  redirect(data?.id ? `/projects/${data.id}` : "/projects");
}

export async function updateProjectRecord(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const { supabase, userId } = await getUserId();
  if (!supabase) redirect(`/projects/${projectId}`);
  if (!userId) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  const clientId = String(formData.get("client_id") ?? "").trim();
  const status = parseStatus(formData.get("status"));

  if (!name || !clientId) {
    projectError(`/projects/${projectId}/edit`, "Project name and client are required.");
  }

  if (!status) {
    projectError(`/projects/${projectId}/edit`, "Choose a valid project status.");
  }

  const { error } = await supabase
    .from("projects")
    .update({
      name,
      client_id: clientId,
      brief: String(formData.get("brief") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      due_date: String(formData.get("due_date") || "") || null,
      status
    })
    .eq("id", projectId)
    .eq("agency_id", userId);

  if (error) projectError(`/projects/${projectId}/edit`, `Unable to update project: ${error.message}`);

  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function deleteProjectRecord(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const { supabase, userId } = await getUserId();
  if (!supabase) redirect("/projects");
  if (!userId) redirect("/login");

  const { data: designs, error: designsError } = await supabase
    .from("designs")
    .select("file_path")
    .eq("project_id", projectId)
    .eq("agency_id", userId);

  if (designsError) projectError(`/projects/${projectId}`, `Unable to load project files before delete: ${designsError.message}`);

  const filePaths = (designs ?? []).map((design) => design.file_path).filter(Boolean);
  if (filePaths.length) {
    const { error } = await supabase.storage.from("designs").remove(filePaths);
    if (error) projectError(`/projects/${projectId}`, `Unable to delete storage files: ${error.message}`);
  }

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("agency_id", userId);

  if (error) projectError(`/projects/${projectId}`, `Unable to delete project: ${error.message}`);

  revalidatePath("/projects");
  redirect("/projects");
}

export async function updateProjectStatus(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const status = parseStatus(formData.get("status"));
  const { supabase, userId } = await getUserId();

  if (!supabase) redirect(`/projects/${projectId}`);
  if (!userId) redirect("/login");
  if (!status) projectError(`/projects/${projectId}`, "Choose a valid project status.");

  const { error } = await supabase
    .from("projects")
    .update({ status })
    .eq("id", projectId)
    .eq("agency_id", userId);

  if (error) projectError(`/projects/${projectId}`, `Unable to update status: ${error.message}`);

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  redirect(`/projects/${projectId}`);
}

export async function updateProjectNotes(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const { supabase, userId } = await getUserId();

  if (!supabase) redirect(`/projects/${projectId}`);
  if (!userId) redirect("/login");

  const { error } = await supabase
    .from("projects")
    .update({ notes: String(formData.get("notes") ?? "") })
    .eq("id", projectId)
    .eq("agency_id", userId);

  if (error) projectError(`/projects/${projectId}`, `Unable to save notes: ${error.message}`);

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function uploadDesign(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const files = formData.getAll("designs").filter((value): value is File => value instanceof File);
  const { supabase, userId } = await getUserId();

  if (!supabase) redirect(`/projects/${projectId}`);
  if (!userId) redirect("/login");
  if (!files.length) projectError(`/projects/${projectId}`, "Choose at least one file to upload.");

  const { count, error: countError } = await supabase
    .from("designs")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId);

  if (countError) projectError(`/projects/${projectId}`, `Unable to prepare upload: ${countError.message}`);

  let uploaded = 0;
  let lastUploadError = "";

  for (const [index, file] of files.entries()) {
    if (!file.size) continue;
    if (file.size > MAX_UPLOAD_SIZE) {
      lastUploadError = `${file.name} is larger than the 20 MB upload limit.`;
      continue;
    }
    if (file.type && !ACCEPTED_UPLOAD_TYPES.has(file.type)) {
      lastUploadError = `${file.name} is not a supported file type. Upload PNG, JPG, WebP, or PDF files.`;
      continue;
    }

    const extension = file.name.split(".").pop() ?? "bin";
    const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9._-]/g, "-");
    const filePath = `${userId}/${projectId}/${Date.now()}-${index}-${baseName}.${extension}`;

    const upload = await supabase.storage.from("designs").upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type || undefined,
      upsert: false
    });

    if (upload.error) {
      lastUploadError = upload.error.message;
      continue;
    }

    const { error: insertError } = await supabase.from("designs").insert({
        project_id: projectId,
        agency_id: userId,
        file_path: filePath,
        file_name: file.name,
        content_type: file.type || null,
        file_size: file.size,
        version: (count ?? 0) + uploaded + 1
      });

    if (insertError) {
      await supabase.storage.from("designs").remove([filePath]);
      lastUploadError = insertError.message;
      continue;
    }

    uploaded += 1;
  }

  if (!uploaded) {
    projectError(`/projects/${projectId}`, `No files were uploaded.${lastUploadError ? ` ${lastUploadError}` : ""}`);
  }

  if (uploaded) {
    const { error } = await supabase
      .from("projects")
      .update({ status: "Waiting for Approval" })
      .eq("id", projectId)
      .eq("agency_id", userId);

    if (error) projectError(`/projects/${projectId}`, `Files uploaded, but status could not be updated: ${error.message}`);
  }

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function deleteDesign(formData: FormData) {
  const designId = String(formData.get("design_id") ?? "");
  const projectId = String(formData.get("project_id") ?? "");
  const filePath = String(formData.get("file_path") ?? "");
  const { supabase, userId } = await getUserId();

  if (!supabase) redirect(`/projects/${projectId}`);
  if (!userId) redirect("/login");

  if (filePath) {
    const { error } = await supabase.storage.from("designs").remove([filePath]);
    if (error) projectError(`/projects/${projectId}`, `Unable to delete storage file: ${error.message}`);
  }

  const { error } = await supabase
    .from("designs")
    .delete()
    .eq("id", designId)
    .eq("agency_id", userId);

  if (error) projectError(`/projects/${projectId}`, `Unable to delete design: ${error.message}`);

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function addComment(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const token = String(formData.get("portal_token") ?? "");
  const designId = String(formData.get("design_id") || "") || null;
  const body = String(formData.get("body") ?? "");
  const authorName = String(formData.get("author_name") || "Client");
  const supabase = await createClient();

  if (!body.trim()) {
    projectError(token ? `/portal/${token}` : `/projects/${projectId}`, "Comment cannot be empty.");
  }

  if (supabase) {
    if (token) {
      const { error } = await supabase.rpc("portal_add_design_comment", {
        input_token: token,
        input_project_id: projectId,
        input_design_id: designId,
        input_author_name: authorName,
        input_body: body.trim()
      });
      if (error) projectError(`/portal/${token}`, `Unable to send comment: ${error.message}`);
    } else {
      const { error } = await supabase.from("comments").insert({
        project_id: projectId,
        author_name: authorName,
        body: body.trim(),
        is_client_visible: true
      });
      if (error) projectError(`/projects/${projectId}`, `Unable to post comment: ${error.message}`);
    }
  }

  revalidatePath(token ? `/portal/${token}` : `/projects/${projectId}`);
  redirect(token ? `/portal/${token}` : `/projects/${projectId}`);
}

export async function clientDecision(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const token = String(formData.get("portal_token") ?? "");
  const designId = String(formData.get("design_id") || "") || null;
  const decision = String(formData.get("decision") ?? "");
  const feedback = String(formData.get("feedback") ?? "");
  const supabase = await createClient();

  if (!["approve", "revision"].includes(decision)) {
    projectError(`/portal/${token}`, "Choose approve or request revision.");
  }

  if (supabase) {
    const { error } = await supabase.rpc("portal_project_decision", {
      input_token: token,
      input_project_id: projectId,
      input_design_id: designId,
      input_decision: decision,
      input_feedback: feedback
    });
    if (error) projectError(`/portal/${token}`, `Unable to submit decision: ${error.message}`);
  }

  revalidatePath(`/portal/${token}`);
  redirect(`/portal/${token}`);
}
