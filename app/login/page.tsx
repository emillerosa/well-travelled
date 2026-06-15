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
