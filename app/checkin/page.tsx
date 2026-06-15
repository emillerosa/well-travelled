import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fonts, colors, typography, space } from '@/styles/tokens'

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
          color: colors.primary,
          minHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <p
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.meta,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            opacity: 0.38,
            margin: `0 0 ${space.sm}`,
          }}
        >
          Checked in
        </p>
        <h1
          style={{
            fontFamily: fonts.heading,
            fontSize: typography.hero,
            fontWeight: 400,
            margin: `0 0 ${space.xs}`,
            lineHeight: 1.05,
            letterSpacing: '-0.01em',
          }}
        >
          {city}.
        </h1>
        <p
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.body,
            opacity: 0.42,
            margin: `0 0 ${space.lg}`,
            lineHeight: 1.5,
          }}
        >
          {country}
        </p>
        <a
          href="/profile"
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.caption,
            color: colors.primary,
            textDecoration: 'none',
            opacity: 0.5,
            letterSpacing: '0.02em',
          }}
        >
          View my travels →
        </a>
      </main>
    )
  }

  return (
    <main
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: `${space.xl} ${space.md}`,
        color: colors.primary,
      }}
    >
      <h1
        style={{
          fontFamily: fonts.heading,
          fontSize: typography.h1,
          fontWeight: 400,
          margin: `0 0 ${space.lg}`,
          lineHeight: 1.1,
        }}
      >
        Where are you?
      </h1>

      <form
        action={createCheckIn}
        style={{ display: 'flex', flexDirection: 'column', gap: space.md }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label
            htmlFor="city"
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.meta,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              opacity: 0.42,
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
            style={{
              fontFamily: fonts.ui,
              fontSize: '22px',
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
          <label
            htmlFor="country"
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.meta,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              opacity: 0.42,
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
            style={{
              fontFamily: fonts.ui,
              fontSize: '22px',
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
            marginTop: space.sm,
          }}
        >
          Check in
        </button>
      </form>
    </main>
  )
}
