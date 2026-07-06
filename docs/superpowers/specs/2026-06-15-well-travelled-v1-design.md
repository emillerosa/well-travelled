# Well Travelled v1 — Design Spec

**Date:** 2026-06-15  
**Status:** Approved

---

## Overview

Minimal MVP travel check-in app. Users log in via email magic link, create check-ins (city + country), and view their check-in history on a profile page. Built on Next.js 16 App Router + Supabase.

---

## Architecture

```
/app
  /login              — magic link email form
  /profile            — protected; check-in form + list + logout
  /auth/callback      — exchanges Supabase OTP code for session, sets cookies, redirects to /profile
/components
  CheckInForm.tsx     — city/country form wired to Server Action
  CheckInList.tsx     — renders list of check-ins (city, country, created_at)
/lib/supabase
  client.ts           — browser Supabase client (@supabase/ssr createBrowserClient)
  server.ts           — server Supabase client (@supabase/ssr createServerClient, reads/writes cookies)
/styles
  tokens.ts           — design tokens (fonts, primary color)
middleware.ts         — route protection only; no session creation
.env.local            — NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
supabase/migrations/
  001_checkins.sql    — creates checkins table + RLS policies
```

---

## Auth Flow

1. User visits `/login`, enters email, submits form.
2. Server Action calls `supabase.auth.signInWithOtp({ email })`.
3. Supabase sends magic link email. User sees "Check your email" confirmation.
4. User clicks link → lands on `/auth/callback?code=<otp>`.
5. Route handler calls `supabase.auth.exchangeCodeForSession(code)` using the server client (which sets session cookies via `@supabase/ssr`).
6. Redirect to `/profile`.

**Middleware:** Checks for a valid session on every request to `/profile`. If none, redirects to `/login`. Does NOT create or refresh sessions — that is handled by `/auth/callback` and `@supabase/ssr`'s cookie integration.

---

## Data Model

```sql
create table checkins (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  city        text not null,
  country     text not null,
  created_at  timestamptz not null default now()
);

-- RLS
alter table checkins enable row level security;

create policy "users can read own checkins"
  on checkins for select
  using (user_id = auth.uid());

create policy "users can insert own checkins"
  on checkins for insert
  with check (user_id = auth.uid());
```

---

## Pages

### `/login`
- Libre Caslon `<h1>` title.
- Single email input + submit button.
- On success: show inline confirmation message (no redirect yet).
- No client JS required (Server Action).

### `/profile`
- Protected by middleware.
- Shows logged-in user email.
- `CheckInForm`: city + country inputs, Server Action inserts row with `user_id = auth.uid()`.
- `CheckInList`: server-fetched list of check-ins sorted by `created_at desc`.
- Logout button: Server Action calls `supabase.auth.signOut()`, redirects to `/login`.

### `/auth/callback`
- Route handler (not a page component).
- Reads `code` from query params.
- Calls `supabase.auth.exchangeCodeForSession(code)` with the SSR server client.
- Redirects to `/profile`.

---

## Design System

**File:** `/styles/tokens.ts`

```ts
export const fonts = {
  ui: 'Inter, sans-serif',           // all body, inputs, buttons
  heading: '"Libre Caslon Text", serif', // page titles only
}

export const colors = {
  primary: '#1A1A2E',
}
```

- Inter loaded via `next/font/google` in `layout.tsx`, applied as CSS variable.
- Libre Caslon loaded via `next/font/google`, applied only in a `<Title>` component.
- No hardcoded fonts or colors anywhere else.
- Layout: centered, max-width constrained, generous whitespace.

---

## Supabase Client Setup

**`@supabase/ssr` is required** for correct session handling in App Router.

- `client.ts` — `createBrowserClient` (used only in client components if needed, e.g., auth state listener).
- `server.ts` — `createServerClient` with cookie adapter reading from `next/headers` cookies. Used in Server Components, Server Actions, Route Handlers, and middleware.

Env vars exposed to Next.js:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## Out of Scope (v1)

- Mobile app, payments, social graph, maps
- Check-in editing or deletion
- Public profiles
- Image uploads
- Pagination

---

## Success Criteria

- [ ] User can log in via email magic link
- [ ] User can create a check-in (city + country)
- [ ] User can see their check-ins on `/profile`
- [ ] Design tokens are centralized; no hardcoded fonts or colors
- [ ] App feels minimal, clean, editorial
