import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fonts, colors, typography, space } from '@/styles/tokens'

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
        maxWidth: 420,
        margin: '0 auto',
        padding: `0 ${space.md}`,
        color: colors.primary,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <h1
        style={{
          fontFamily: fonts.heading,
          fontSize: typography.hero,
          fontWeight: 400,
          margin: `0 0 ${space.sm}`,
          lineHeight: 1.05,
          letterSpacing: '-0.01em',
        }}
      >
        Well<br />Travelled.
      </h1>

      <p
        style={{
          fontFamily: fonts.ui,
          fontSize: typography.body,
          margin: `0 0 ${space.lg}`,
          opacity: 0.42,
          lineHeight: 1.55,
        }}
      >
        A quiet log of where you have been.
      </p>

      {sent ? (
        <div>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.body,
              lineHeight: 1.6,
              margin: `0 0 ${space.xs}`,
            }}
          >
            Check your inbox.
          </p>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.caption,
              opacity: 0.42,
              margin: 0,
            }}
          >
            We sent a magic link to your email.
          </p>
        </div>
      ) : (
        <form action={sendMagicLink} style={{ display: 'flex', flexDirection: 'column', gap: space.md }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label
              htmlFor="email"
              style={{
                fontFamily: fonts.ui,
                fontSize: typography.meta,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                opacity: 0.42,
              }}
            >
              Your email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              style={{
                fontFamily: fonts.ui,
                fontSize: '20px',
                color: colors.primary,
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: `1px solid ${colors.gray}`,
                borderRadius: 0,
                padding: '10px 0',
                width: '100%',
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.caption,
              letterSpacing: '0.04em',
              padding: '12px 24px',
              backgroundColor: colors.primary,
              color: '#ffffff',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              alignSelf: 'flex-start',
              marginTop: space.xs,
            }}
          >
            Continue →
          </button>
        </form>
      )}
    </main>
  )
}
