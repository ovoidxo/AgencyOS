# AgencyOS

AgencyOS is a premium, minimal SaaS workspace for graphic designers and social media agencies to manage clients, image design uploads, project notes, approvals, and revision loops.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Supabase Authentication
- Supabase Postgres Database
- Supabase Storage

## Features

- Agency admin authentication with Supabase Auth
- Forgot password and reset password flows with strong password validation
- Admin dashboard with total clients, active projects, waiting approval, approved projects, and recent activity
- Client create, edit, delete, detail view, and linked project list
- Project create, edit, delete, client assignment, notes, due dates, and production statuses
- Multi-file design upload flow backed by private Supabase Storage
- Signed design previews and admin delete controls
- Per-project secure share links using `projects.share_token`
- Client portal for unauthenticated design review, per-design comments, approvals, and revision requests
- In-app notifications for client comments, approvals, and revision requests
- Settings for workspace/profile defaults, portal copy, notification preferences, compact UI, and light/dark/system theme
- Project status management:
  - Draft
  - Waiting for Approval
  - Revision Requested
  - Approved
  - Scheduled
  - Published
- Light-first premium SaaS interface with dark mode styles retained
- Demo fallback data when Supabase credentials are not configured

## Project Structure

```txt
agencyos
├── src
│   ├── app
│   │   ├── (admin)
│   │   │   ├── dashboard
│   │   │   ├── clients
│   │   │   ├── notifications
│   │   │   ├── projects
│   │   │   └── settings
│   │   ├── (auth)
│   │   │   ├── forgot-password
│   │   │   ├── login
│   │   │   ├── reset-password
│   │   │   └── signup
│   │   ├── actions
│   │   ├── auth/callback
│   │   ├── client
│   │   └── portal/[token]
│   ├── components
│   │   ├── agency
│   │   ├── layout
│   │   └── ui
│   └── lib
│       ├── supabase
│       ├── constants.ts
│       ├── mock-data.ts
│       ├── queries.ts
│       ├── types.ts
│       └── utils.ts
├── supabase
│   ├── schema.sql
│   └── seed.sql
├── .env.example
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

## Setup

1. Install dependencies.

```bash
npm install
```

2. Create your environment file.

```bash
cp .env.example .env.local
```

3. Create a Supabase project and add real values from **Supabase Project Settings -> API** to `.env.local`.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_SECRET_KEY
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use:

- `NEXT_PUBLIC_SUPABASE_URL`: **Project URL**
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: **anon public** API key
- `SUPABASE_SERVICE_ROLE_KEY`: **service_role secret** API key
- `NEXT_PUBLIC_APP_URL`: `http://localhost:3000`

`SUPABASE_SERVICE_ROLE_KEY` is server-only. It is used to create signed URLs for private storage previews, including unauthenticated client portal views. Do not expose it in client components or commit it publicly.

For password reset links, set Supabase Auth URL configuration:

- Site URL: `http://localhost:3000`
- Redirect URL: `http://localhost:3000/auth/callback`

4. In the Supabase SQL editor, run the full contents of:

```txt
supabase/schema.sql
```

Optionally run `supabase/seed.sql` after creating a matching auth user for the demo profile, or skip it and create data through the UI.

5. Start the development server.

```bash
npm run dev
```

6. Open:

```txt
http://localhost:3000
```

## Supabase Notes

- The `profiles` table stores agency admins and client users.
- The `clients` table stores client records and legacy client portal tokens.
- The `projects` table owns the full approval workflow status and secure `share_token` values used by `/portal/[token]`.
- The `designs` storage bucket is private by default.
- Storage paths are scoped by agency user id: `{agency_id}/{project_id}/{timestamp}.ext`.
- The `notifications` table stores unread/read in-app notifications for client activity.
- Row Level Security policies restrict admin data to the authenticated agency owner.
- Portal database access uses security-definer RPC functions that validate the project share token before returning data or writing comments/decisions.

## Local Test Flow

1. Run `npm install`.
2. Run `npm run build` to verify production compilation.
3. Run `npm run dev`.
4. Open `http://localhost:3000/signup` and create an agency admin.
5. Sign out, then sign back in at `/login`.
6. Test `/forgot-password` with the same email and confirm Supabase sends a recovery link.
7. Visit `/settings`, update workspace defaults, and switch between Light, Dark, and System themes.
8. Create a client at `/clients`.
9. Create a project at `/projects` and assign it to that client.
10. Open the project detail page, upload multiple files, and confirm the status changes to `Waiting for Approval`.
11. Open the project portal link from the project detail header.
12. In the portal, comment on a design, approve it, or request a revision.
13. Return to `/notifications` and verify unread notifications were created.
14. Mark notifications read and confirm the side navigation count updates.

## Demo Mode

If `.env.local` is missing or still contains placeholder values, AgencyOS renders with sample clients, projects, comments, notifications, and design cards. This is intentional so the UI can be reviewed before Supabase is configured.

When Supabase is configured with real values, AgencyOS uses real database data only. Supabase query failures are surfaced as readable app errors instead of falling back to mock data.
