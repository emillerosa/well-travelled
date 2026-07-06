# Well Travelled v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimal travel check-in MVP — magic-link auth, profile page, and check-in creation/listing — on the existing Next.js 16 App Router + Supabase scaffold.

**Architecture:** Server Components fetch data; Server Actions handle all mutations (login, check-in creation, logout). `@supabase/ssr` handles session cookies on both server and client. Middleware protects `/profile` by checking for a valid session.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS v4, `@supabase/ssr`, Supabase (auth + Postgres).

---

## File Map

| File | Create / Modify | Purpose |
|---|---|---|
| `.env.local` | Create | Supabase env vars for Next.js |
| `styles/tokens.ts` | Create | Design tokens (fonts, colors) |
| `app/globals.css` | Modify | Add CSS vars for design tokens |
| `app/layout.tsx` | Modify | Load Inter + Libre Caslon via next/font; apply tokens |
| `lib/supabase/client.ts` | Create | Browser Supabase client (`createBrowserClient`) |
| `lib/supabase/server.ts` | Create | Server Supabase client (`createServerClient` + async cookie adapter) |
| `middleware.ts` | Create | Protect `/profile`; redirect unauthenticated to `/login` |
| `supabase/migrations/001_checkins.sql` | Create | `checkins` table + RLS policies |
| `app/login/page.tsx` | Create | Login page (email form + Server Action) |
| `app/auth/callback/route.ts` | Create | OTP code exchange route handler |
| `app/profile/page.tsx` | Create | Profile page (user email, check-in form, check-in list, logout) |
| `components/CheckInForm.tsx` | Create | City + country form wired to Server Action |
| `components/CheckInList.tsx` | Create | Renders sorted list of check-ins |
| `app/page.tsx` | Modify | Redirect root `/` to `/login` |

---

## Task 1: Install `@supabase/ssr` and wire env vars

**Files:**
- Modify: `package.json` (via npm install)
- Create: `.env.local`

- [ ] **Step 1: Install the package**

```bash
cd /Users/emillerosa/my-app && npm install @supabase/ssr
```

Expected output: `added N packages` with no errors.

- [ ] **Step 2: Create `.env.local`**

```
NEXT_PUBLIC_SUPABASE_URL=https://myapsepepyenqmdvwoze.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_a5odcZFqlXhYSoe0Psjb_w_GXboX5JE
```

- [ ] **Step 3: Verify env vars are readable by Next.js**

```bash
node -e "require('dotenv').config({ path: '.env.local' }); console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)"
```

Expected: `https://myapsepepyenqmdvwoze.supabase.co`

- [ ] **Step 4: Commit**

```bash
git init && git add package.json package-lock.json .env.local
```

> Note: `.env.local` is gitignored by default in Next.js. That's correct — do not force-add it.

---

## Task 2: Design tokens + global styles

**Files:**
- Create: `styles/tokens.ts`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create `styles/tokens.ts`**

```ts
export const fonts = {
  ui: 'var(--font-inter), sans-serif',
  heading: 'var(--font-caslon), serif',
}

export const colors = {
  primary: '#1A1A2E',
}
```

- [ ] **Step 2: Update `app/layout.tsx`** — replace the entire file:

```tsx
import type { Metadata } from 'next'
import { Inter, Libre_Caslon_Text } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const caslon = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-caslon',
})

export const metadata: Metadata = {
  title: 'Well Travelled',
  description: 'Track the places you have been.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${caslon.variable}`}>
      <body
        style={{
          fontFamily: 'var(--font-inter), sans-serif',
          color: '#1A1A2E',
          backgroundColor: '#ffffff',
          minHeight: '100vh',
          margin: 0,
        }}
      >
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Update `app/globals.css`** — replace entire file:

```css
@import "tailwindcss";

:root {
  --color-primary: #1A1A2E;
}
```

- [ ] **Step 4: Commit**

```bash
git add styles/tokens.ts app/layout.tsx app/globals.css
git commit -m "feat: add design tokens and global typography"
```

---

## Task 3: Supabase client files

**Files:**
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`

- [ ] **Step 1: Create `lib/supabase/client.ts`**

```ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
```

- [ ] **Step 2: Create `lib/supabase/server.ts`**

`cookies()` is async in Next.js 16. The `@supabase/ssr` cookie adapter must `await` it.

```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // setAll called from a Server Component — cookies will be set
            // by the middleware or route handler instead.
          }
        },
      },
    },
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/supabase/client.ts lib/supabase/server.ts
git commit -m "feat: add Supabase SSR client files"
```

---

## Task 4: Middleware (route protection only)

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: Create `middleware.ts`**

Middleware only reads the session to decide whether to redirect. It does NOT create or refresh sessions.

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    },
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user && request.nextUrl.pathname.startsWith('/profile')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: ['/profile/:path*'],
}
```

- [ ] **Step 2: Commit**

```bash
git add middleware.ts
git commit -m "feat: add middleware to protect /profile route"
```

---

## Task 5: Database migration

**Files:**
- Create: `supabase/migrations/001_checkins.sql`

- [ ] **Step 1: Create the migration file**

```bash
mkdir -p supabase/migrations
```

- [ ] **Step 2: Write `supabase/migrations/001_checkins.sql`**

```sql
create table if not exists checkins (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  city       text not null,
  country    text not null,
  created_at timestamptz not null default now()
);

alter table checkins enable row level security;

create policy "users can read own checkins"
  on checkins for select
  using (user_id = auth.uid());

create policy "users can insert own checkins"
  on checkins for insert
  with check (user_id = auth.uid());
```

- [ ] **Step 3: Run the migration in Supabase**

Go to the Supabase dashboard → SQL Editor → paste the contents of `supabase/migrations/001_checkins.sql` → Run.

Verify: the `checkins` table appears in the Table Editor with RLS enabled.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/001_checkins.sql
git commit -m "feat: add checkins table migration with RLS policies"
```

---

## Task 6: Login page

**Files:**
- Create: `app/login/page.tsx`

- [ ] **Step 1: Create `app/login/page.tsx`**

```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fonts, colors } from '@/styles/tokens'

async function sendMagicLink(formData: FormData) {
  'use server'
  const email = formData.get('email') as string
  const supabase = await createClient()
  await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/auth/callback`,
    },
  })
  redirect('/login?sent=true')
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>
}) {
  const { sent } = await searchParams

  return (
    <main
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: '80px 24px',
        color: colors.primary,
      }}
    >
      <h1
        style={{
          fontFamily: fonts.heading,
          fontSize: '2rem',
          fontWeight: 400,
          marginBottom: 8,
        }}
      >
        Well Travelled
      </h1>
      <p style={{ fontFamily: fonts.ui, marginBottom: 48, opacity: 0.6 }}>
        Track the places you have been.
      </p>

      {sent ? (
        <p style={{ fontFamily: fonts.ui }}>
          Check your email for a magic link.
        </p>
      ) : (
        <form action={sendMagicLink} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label style={{ fontFamily: fonts.ui, fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
            Email
            <input
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              style={{
                fontFamily: fonts.ui,
                fontSize: '1rem',
                padding: '10px 12px',
                border: `1px solid ${colors.primary}`,
                borderRadius: 4,
                outline: 'none',
                color: colors.primary,
              }}
            />
          </label>
          <button
            type="submit"
            style={{
              fontFamily: fonts.ui,
              fontSize: '0.875rem',
              padding: '10px 16px',
              backgroundColor: colors.primary,
              color: '#ffffff',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              alignSelf: 'flex-start',
            }}
          >
            Send magic link
          </button>
        </form>
      )}
    </main>
  )
}
```

- [ ] **Step 2: Add `NEXT_PUBLIC_SITE_URL` to `.env.local`**

Append to `.env.local`:
```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> In production, set this to your deployed URL.

- [ ] **Step 3: Commit**

```bash
git add app/login/page.tsx .env.local
git commit -m "feat: add login page with magic link Server Action"
```

---

## Task 7: Auth callback route handler

**Files:**
- Create: `app/auth/callback/route.ts`

- [ ] **Step 1: Create `app/auth/callback/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  return NextResponse.redirect(new URL('/profile', request.url))
}
```

- [ ] **Step 2: Configure Supabase redirect URL**

In the Supabase dashboard → Authentication → URL Configuration:
- Add `http://localhost:3000/auth/callback` to **Redirect URLs**.

- [ ] **Step 3: Commit**

```bash
git add app/auth/callback/route.ts
git commit -m "feat: add auth callback route to exchange OTP code for session"
```

---

## Task 8: CheckInForm component

**Files:**
- Create: `components/CheckInForm.tsx`

- [ ] **Step 1: Create `components/CheckInForm.tsx`**

```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fonts, colors } from '@/styles/tokens'

async function createCheckIn(formData: FormData) {
  'use server'
  const city = (formData.get('city') as string).trim()
  const country = (formData.get('country') as string).trim()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  await supabase.from('checkins').insert({
    city,
    country,
    user_id: user.id,
  })

  redirect('/profile')
}

export function CheckInForm() {
  return (
    <form
      action={createCheckIn}
      style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 48 }}
    >
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ fontFamily: fonts.ui, fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          City
          <input
            type="text"
            name="city"
            required
            placeholder="Tokyo"
            style={{
              fontFamily: fonts.ui,
              fontSize: '1rem',
              padding: '10px 12px',
              border: `1px solid ${colors.primary}`,
              borderRadius: 4,
              color: colors.primary,
              minWidth: 140,
            }}
          />
        </label>
        <label style={{ fontFamily: fonts.ui, fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          Country
          <input
            type="text"
            name="country"
            required
            placeholder="Japan"
            style={{
              fontFamily: fonts.ui,
              fontSize: '1rem',
              padding: '10px 12px',
              border: `1px solid ${colors.primary}`,
              borderRadius: 4,
              color: colors.primary,
              minWidth: 140,
            }}
          />
        </label>
      </div>
      <button
        type="submit"
        style={{
          fontFamily: fonts.ui,
          fontSize: '0.875rem',
          padding: '10px 16px',
          backgroundColor: colors.primary,
          color: '#ffffff',
          border: 'none',
          borderRadius: 4,
          cursor: 'pointer',
          alignSelf: 'flex-start',
        }}
      >
        Add check-in
      </button>
    </form>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/CheckInForm.tsx
git commit -m "feat: add CheckInForm component with Server Action"
```

---

## Task 9: CheckInList component

**Files:**
- Create: `components/CheckInList.tsx`

- [ ] **Step 1: Create `components/CheckInList.tsx`**

```tsx
import { fonts, colors } from '@/styles/tokens'

type CheckIn = {
  id: string
  city: string
  country: string
  created_at: string
}

export function CheckInList({ checkIns }: { checkIns: CheckIn[] }) {
  if (checkIns.length === 0) {
    return (
      <p style={{ fontFamily: fonts.ui, opacity: 0.5 }}>
        No check-ins yet. Add your first destination above.
      </p>
    )
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {checkIns.map((c) => (
        <li
          key={c.id}
          style={{
            borderBottom: `1px solid rgba(26,26,46,0.1)`,
            paddingBottom: 16,
          }}
        >
          <p style={{ fontFamily: fonts.ui, fontWeight: 500, margin: '0 0 4px', color: colors.primary }}>
            {c.city}, {c.country}
          </p>
          <p style={{ fontFamily: fonts.ui, fontSize: '0.8rem', margin: 0, opacity: 0.5 }}>
            {new Date(c.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </li>
      ))}
    </ul>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/CheckInList.tsx
git commit -m "feat: add CheckInList component"
```

---

## Task 10: Profile page

**Files:**
- Create: `app/profile/page.tsx`

- [ ] **Step 1: Create `app/profile/page.tsx`**

```tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CheckInForm } from '@/components/CheckInForm'
import { CheckInList } from '@/components/CheckInList'
import { fonts, colors } from '@/styles/tokens'

async function logout() {
  'use server'
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export default async function ProfilePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: checkIns } = await supabase
    .from('checkins')
    .select('id, city, country, created_at')
    .order('created_at', { ascending: false })

  return (
    <main
      style={{
        maxWidth: 600,
        margin: '0 auto',
        padding: '80px 24px',
        color: colors.primary,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 48 }}>
        <div>
          <h1
            style={{
              fontFamily: fonts.heading,
              fontSize: '2rem',
              fontWeight: 400,
              margin: '0 0 4px',
            }}
          >
            Well Travelled
          </h1>
          <p style={{ fontFamily: fonts.ui, fontSize: '0.875rem', margin: 0, opacity: 0.5 }}>
            {user.email}
          </p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            style={{
              fontFamily: fonts.ui,
              fontSize: '0.875rem',
              padding: '8px 14px',
              backgroundColor: 'transparent',
              color: colors.primary,
              border: `1px solid ${colors.primary}`,
              borderRadius: 4,
              cursor: 'pointer',
              opacity: 0.6,
            }}
          >
            Log out
          </button>
        </form>
      </div>

      <section style={{ marginBottom: 48 }}>
        <h2 style={{ fontFamily: fonts.ui, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20, opacity: 0.5 }}>
          Add a place
        </h2>
        <CheckInForm />
      </section>

      <section>
        <h2 style={{ fontFamily: fonts.ui, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20, opacity: 0.5 }}>
          Places visited
        </h2>
        <CheckInList checkIns={checkIns ?? []} />
      </section>
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/profile/page.tsx
git commit -m "feat: add profile page with check-in form and list"
```

---

## Task 11: Root redirect + final wiring

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Update `app/page.tsx`** — redirect root to `/login`

```tsx
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/login')
}
```

- [ ] **Step 2: Verify TypeScript compiles cleanly**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Start the dev server and smoke-test the full flow**

```bash
npm run dev
```

Manual test checklist:
1. Visit `http://localhost:3000` → should redirect to `/login`.
2. Enter your email → click "Send magic link" → see "Check your email" message.
3. Click the magic link in your email → lands on `/auth/callback` → redirects to `/profile`.
4. Profile page shows your email.
5. Add a city + country → click "Add check-in" → page reloads showing the new entry.
6. Click "Log out" → redirects to `/login`.
7. Try visiting `http://localhost:3000/profile` while logged out → redirects to `/login`.

- [ ] **Step 4: Final commit**

```bash
git add app/page.tsx
git commit -m "feat: redirect root to login, complete Well Travelled v1"
```
