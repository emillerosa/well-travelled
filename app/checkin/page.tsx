import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fonts, colors, typography, space, radius, shadows } from '@/styles/tokens'

async function createCheckIn(formData: FormData) {
  'use server'
  const city = (formData.get('city') as string).trim()
  const country = (formData.get('country') as string).trim()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  await supabase.from('checkins').insert({ city, country, user_id: user.id })

  redirect(
    `/checkin?success=1&city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}`,
  )
}

export default async function CheckInPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; city?: string; country?: string }>
}) {
  const params = await searchParams
  const isSuccess = params.success === '1'
  const city = params.city ?? ''
  const country = params.country ?? ''

  if (isSuccess) {
    return (
      <main
        style={{
          maxWidth: 480,
          margin: '0 auto',
          padding: `0 ${space.md}`,
          color: colors.textPrimary,
          minHeight: 'calc(100vh - 52px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <p
          className="wt-reveal"
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.meta,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: colors.textTertiary,
            margin: `0 0 ${space.sm}`,
            animationDelay: '0ms',
          }}
        >
          Added to your journey.
        </p>
        <h1
          className="wt-reveal"
          style={{
            fontFamily: fonts.heading,
            fontSize: typography.hero,
            fontWeight: 400,
            margin: `0 0 ${space.xs}`,
            lineHeight: 1.05,
            letterSpacing: '-0.01em',
            color: colors.textPrimary,
            animationDelay: '80ms',
          }}
        >
          {city}.
        </h1>
        <p
          className="wt-reveal"
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.body,
            color: colors.textSecondary,
            margin: `0 0 ${space.lg}`,
            lineHeight: 1.5,
            animationDelay: '160ms',
          }}
        >
          {country}
        </p>
        <a
          href="/profile"
          className="wt-reveal wt-link"
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.caption,
            letterSpacing: '0.02em',
            animationDelay: '260ms',
          }}
        >
          View my travels →
        </a>
      </main>
    )
  }

  return (
    <main
      className="wt-page"
      style={{
        maxWidth: 520,
        margin: '0 auto',
        padding: `${space.lg} ${space.md} ${space.xl}`,
        color: colors.textPrimary,
      }}
    >
      <h1
        style={{
          fontFamily: fonts.heading,
          fontSize: typography.h1,
          fontWeight: 400,
          margin: `0 0 ${space.md}`,
          lineHeight: 1.1,
          color: colors.textPrimary,
        }}
      >
        Where are you?
      </h1>

      <form
        action={createCheckIn}
        style={{ display: 'flex', flexDirection: 'column', gap: space.sm }}
      >
        {/* City input */}
        <div
          className="wt-card"
          style={{
            padding: `${space['3']} ${space.md}`,
            boxShadow: shadows.elevation1,
          }}
        >
          <label
            htmlFor="city"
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
            City
          </label>
          <input
            id="city"
            type="text"
            name="city"
            required
            placeholder="Tokyo"
            autoComplete="off"
            className="wt-input"
            style={{
              fontFamily: fonts.ui,
              fontSize: '22px',
              color: colors.textPrimary,
              padding: `${space['3']} ${space.md}`,
              width: '100%',
            }}
          />
        </div>

        {/* Country input */}
        <div
          className="wt-card"
          style={{
            padding: `${space['3']} ${space.md}`,
            boxShadow: shadows.elevation1,
          }}
        >
          <label
            htmlFor="country"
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
            Country
          </label>
          <input
            id="country"
            type="text"
            name="country"
            required
            placeholder="Japan"
            autoComplete="off"
            className="wt-input"
            style={{
              fontFamily: fonts.ui,
              fontSize: '22px',
              color: colors.textPrimary,
              padding: `${space['3']} ${space.md}`,
              width: '100%',
            }}
          />
        </div>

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
            marginTop: space['2'],
          }}
        >
          Check in
        </button>
      </form>
    </main>
  )
}
