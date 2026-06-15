import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CheckInList } from '@/components/CheckInList'
import { fonts, colors, typography, space } from '@/styles/tokens'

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

  const list = checkIns ?? []
  const countriesCount = new Set(list.map((c) => c.country.trim().toLowerCase())).size

  return (
    <main
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: `${space.xl} ${space.md}`,
        color: colors.primary,
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: space.lg }}>
        <h1
          style={{
            fontFamily: fonts.heading,
            fontSize: typography.hero,
            fontWeight: 400,
            margin: 0,
            lineHeight: 1.05,
            letterSpacing: '-0.01em',
          }}
        >
          My Travels
        </h1>
        <p
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.caption,
            margin: `12px 0 0`,
            opacity: 0.38,
            letterSpacing: '0.01em',
          }}
        >
          {user.email}
        </p>
      </div>

      {/* Stats */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 32,
          marginBottom: space.lg,
          paddingBottom: space.md,
          borderBottom: `1px solid ${colors.gray}`,
        }}
      >
        <div>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: '28px',
              fontWeight: 500,
              margin: 0,
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}
          >
            {list.length}
          </p>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.meta,
              margin: '5px 0 0',
              opacity: 0.38,
              textTransform: 'uppercase',
              letterSpacing: '0.09em',
            }}
          >
            Check-ins
          </p>
        </div>

        <div
          style={{
            width: 1,
            height: 32,
            backgroundColor: colors.gray,
          }}
        />

        <div>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: '28px',
              fontWeight: 500,
              margin: 0,
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}
          >
            {countriesCount}
          </p>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.meta,
              margin: '5px 0 0',
              opacity: 0.38,
              textTransform: 'uppercase',
              letterSpacing: '0.09em',
            }}
          >
            Countries
          </p>
        </div>
      </div>

      {/* Journal feed */}
      {list.length > 0 && (
        <p
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.meta,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            opacity: 0.32,
            margin: `0 0 ${space.sm}`,
          }}
        >
          Recent
        </p>
      )}

      <CheckInList checkIns={list} />

      {list.length === 0 && (
        <a
          href="/checkin"
          style={{
            display: 'inline-block',
            marginTop: space.sm,
            fontFamily: fonts.ui,
            fontSize: typography.caption,
            color: colors.primary,
            opacity: 0.5,
            textDecoration: 'none',
            letterSpacing: '0.02em',
          }}
        >
          Add your first place →
        </a>
      )}

      {/* Sign out */}
      <form action={logout} style={{ marginTop: space.xl }}>
        <button
          type="submit"
          style={{
            fontFamily: fonts.ui,
            fontSize: typography.caption,
            color: colors.primary,
            opacity: 0.32,
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            letterSpacing: '0.02em',
          }}
        >
          Sign out
        </button>
      </form>
    </main>
  )
}
