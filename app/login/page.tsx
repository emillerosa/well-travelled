import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fonts, colors, typography, space, radius } from '@/styles/tokens'

async function sendMagicLink(formData: FormData) {
  'use server'
  const email = formData.get('email') as string
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/auth/callback`,
    },
  })
  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`)
  }
  redirect('/login?sent=true')
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>
}) {
  const { sent, error } = await searchParams

  return (
    <main
      className="wt-page"
      style={{
        maxWidth: 420,
        margin: '0 auto',
        padding: `0 ${space.md}`,
        color: colors.textPrimary,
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
          color: colors.textPrimary,
        }}
      >
        Well<br />Travelled.
      </h1>

      <p
        style={{
          fontFamily: fonts.ui,
          fontSize: typography.body,
          margin: `0 0 ${space.lg}`,
          color: colors.textSecondary,
          lineHeight: 1.55,
        }}
      >
        A quiet log of where you have been.
      </p>

      {sent ? (
        <div
          className="wt-card"
          style={{ padding: space.md }}
        >
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.body,
              color: colors.textPrimary,
              lineHeight: 1.6,
              margin: `0 0 ${space['2']}`,
              fontWeight: 500,
            }}
          >
            Check your inbox.
          </p>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.caption,
              color: colors.textSecondary,
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            We sent a magic link to your email. Check spam if it doesn't arrive within a minute.
          </p>
        </div>
      ) : (
        <form
          action={sendMagicLink}
          style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}
        >
          <div
            className="wt-card"
            style={{ padding: `${space['3']} ${space.md}` }}
          >
            <label
              htmlFor="email"
              style={{
                display: 'block',
                fontFamily: fonts.ui,
                fontSize: typography.meta,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: colors.textTertiary,
                marginBottom: space['2'],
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
              autoComplete="email"
              className="wt-input"
              style={{
                fontFamily: fonts.ui,
                fontSize: '20px',
                color: colors.textPrimary,
                padding: `${space['3']} ${space.md}`,
                width: '100%',
              }}
            />
          </div>

          {error && (
            <p
              style={{
                fontFamily: fonts.ui,
                fontSize: typography.caption,
                color: colors.error,
                margin: 0,
                padding: `0 ${space['2']}`,
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="wt-btn"
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.caption,
              fontWeight: 600,
              letterSpacing: '0.04em',
              padding: '14px 24px',
              backgroundColor: colors.primary,
              color: colors.primaryText,
              border: 'none',
              borderRadius: radius.button,
              cursor: 'pointer',
              alignSelf: 'flex-start',
            }}
          >
            Continue →
          </button>
        </form>
      )}
    </main>
  )
}
