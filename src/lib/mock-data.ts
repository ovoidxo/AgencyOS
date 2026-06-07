import type { Client, Comment, Design, Project } from "@/lib/types";

export const demoClients: Client[] = [
  {
    id: "client-aster",
    agency_id: "agency-demo",
    name: "Aster Coffee Co.",
    contact_name: "Mia Chen",
    email: "mia@aster.example",
    portal_token: "demo-aster-portal",
    created_at: "2026-05-18T09:00:00Z"
  },
  {
    id: "client-orbit",
    agency_id: "agency-demo",
    name: "Orbit Fitness",
    contact_name: "Sam Lee",
    email: "sam@orbit.example",
    portal_token: "demo-orbit-portal",
    created_at: "2026-05-21T12:00:00Z"
  },
  {
    id: "client-luma",
    agency_id: "agency-demo",
    name: "Luma Home",
    contact_name: "Priya Rao",
    email: "priya@luma.example",
    portal_token: "demo-luma-portal",
    created_at: "2026-05-25T15:00:00Z"
  }
];

export const demoProjects: Project[] = [
  {
    id: "project-carousel",
    agency_id: "agency-demo",
    client_id: "client-aster",
    share_token: "share-carousel",
    name: "June launch carousel",
    brief: "Five slide Instagram carousel for a seasonal cold brew launch.",
    notes: "Client prefers editorial layouts, warm photography, and restrained type.",
    status: "Waiting for Approval",
    due_date: "2026-06-08",
    created_at: "2026-05-29T10:00:00Z",
    updated_at: "2026-06-03T16:20:00Z",
    clients: {
      name: "Aster Coffee Co.",
      contact_name: "Mia Chen",
      email: "mia@aster.example",
      portal_token: "demo-aster-portal"
    }
  },
  {
    id: "project-membership",
    agency_id: "agency-demo",
    client_id: "client-orbit",
    share_token: "share-membership",
    name: "Summer membership ads",
    brief: "Paid social creative for Meta and TikTok membership promotion.",
    notes: "Needs mobile-first crops and stronger headline hierarchy.",
    status: "Revision Requested",
    due_date: "2026-06-11",
    created_at: "2026-05-31T11:30:00Z",
    updated_at: "2026-06-04T09:12:00Z",
    clients: {
      name: "Orbit Fitness",
      contact_name: "Sam Lee",
      email: "sam@orbit.example",
      portal_token: "demo-orbit-portal"
    }
  },
  {
    id: "project-lookbook",
    agency_id: "agency-demo",
    client_id: "client-luma",
    share_token: "share-lookbook",
    name: "Outdoor living lookbook",
    brief: "Static Pinterest and Instagram set for outdoor furniture collection.",
    notes: "Approved layouts are ready for scheduling.",
    status: "Scheduled",
    due_date: "2026-06-15",
    created_at: "2026-06-01T13:45:00Z",
    updated_at: "2026-06-03T10:05:00Z",
    clients: {
      name: "Luma Home",
      contact_name: "Priya Rao",
      email: "priya@luma.example",
      portal_token: "demo-luma-portal"
    }
  }
];

export const demoDesigns: Design[] = [
  {
    id: "design-1",
    project_id: "project-carousel",
    agency_id: "agency-demo",
    file_path: "/designs/aster-carousel-v2.png",
    file_name: "aster-carousel-v2.png",
    public_url: null,
    signed_url: null,
    content_type: "image/png",
    file_size: 248000,
    version: 2,
    decision: "pending",
    created_at: "2026-06-03T16:15:00Z"
  },
  {
    id: "design-2",
    project_id: "project-carousel",
    agency_id: "agency-demo",
    file_path: "/designs/aster-story-cover.png",
    file_name: "aster-story-cover.png",
    public_url: null,
    signed_url: null,
    content_type: "image/png",
    file_size: 192000,
    version: 1,
    decision: "pending",
    created_at: "2026-06-03T16:18:00Z"
  },
  {
    id: "design-3",
    project_id: "project-membership",
    agency_id: "agency-demo",
    file_path: "/designs/orbit-paid-social.png",
    file_name: "orbit-paid-social.png",
    public_url: null,
    signed_url: null,
    content_type: "image/png",
    file_size: 301000,
    version: 3,
    decision: "revision_requested",
    created_at: "2026-06-04T08:40:00Z"
  }
];

export const demoNotifications = [
  {
    id: "notification-1",
    agency_id: "agency-demo",
    project_id: "project-carousel",
    design_id: "design-1",
    type: "client_comment",
    title: "New client comment",
    body: "The second slide is very close. Can we make the product label more visible on mobile?",
    is_read: false,
    created_at: "2026-06-03T17:05:00Z",
    projects: { id: "project-carousel", name: "June launch carousel", share_token: "share-carousel" }
  },
  {
    id: "notification-2",
    agency_id: "agency-demo",
    project_id: "project-membership",
    design_id: "design-3",
    type: "client_revision",
    title: "Revision requested",
    body: "Please make the offer clearer in the first frame and use the darker gym photo.",
    is_read: true,
    created_at: "2026-06-04T09:12:00Z",
    projects: { id: "project-membership", name: "Summer membership ads", share_token: "share-membership" }
  }
] as const;

export const demoComments: Comment[] = [
  {
    id: "comment-1",
    project_id: "project-carousel",
    design_id: "design-1",
    author_id: null,
    author_name: "Mia Chen",
    body: "The second slide is very close. Can we make the product label more visible on mobile?",
    is_client_visible: true,
    created_at: "2026-06-03T17:05:00Z"
  },
  {
    id: "comment-2",
    project_id: "project-carousel",
    design_id: null,
    author_id: null,
    author_name: "Alex Morgan",
    body: "Added a stronger crop and left the typography unchanged for consistency.",
    is_client_visible: true,
    created_at: "2026-06-03T17:28:00Z"
  },
  {
    id: "comment-3",
    project_id: "project-membership",
    design_id: "design-3",
    author_id: null,
    author_name: "Sam Lee",
    body: "Please make the offer clearer in the first frame and use the darker gym photo.",
    is_client_visible: true,
    created_at: "2026-06-04T09:12:00Z"
  }
];
