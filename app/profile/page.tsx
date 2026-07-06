import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getVisitedCountries } from '@/lib/countryUtils'
import { WorldMap } from '@/components/WorldMap'
import { ProfileHeader } from '@/components/ProfileHeader'
import { TravelCard } from '@/components/TravelCard'
import { LanguagesSection } from '@/components/LanguagesSection'
import { PlacesSection } from '@/components/PlacesSection'

async function logout() {
  'use server'
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

function formatMonthYear(date: string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

const S: Record<string, React.CSSProperties> = {
  center: { maxWidth: 480, margin: '0 auto', padding: '0 20px' },
  serif:  { fontFamily: 'var(--font-playfair), Georgia, serif' },
  sans:   { fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  label:  { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--text-tertiary)', fontFamily: 'var(--font-inter), system-ui, sans-serif' },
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
  const visitedCountries = getVisitedCountries(list)
  const fullName     = user.user_metadata?.full_name ?? user.user_metadata?.name ?? null
  const handle       = '@' + (user.email?.split('@')[0] ?? 'traveller')
  const avatarUrl    = user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? ''
  const emailInitial = (user.email ?? 'W')[0].toUpperCase()
  const memberSince  = formatMonthYear(user.created_at)
  const currentCity    = list[0]?.city ?? null
  const currentCountry = list[0]?.country ?? null

  return (
    <div style={{ backgroundColor: 'var(--background)', paddingBottom: 96, minHeight: '100svh', color: 'var(--text-primary)' }} className="wt-page">

      {/* ── Header ── */}
      <div style={{ ...S.center, paddingTop: 40 }}>
        <ProfileHeader
          fallbackName={fullName}
          handle={handle}
          avatarUrl={avatarUrl}
          emailInitial={emailInitial}
          currentCity={currentCity}
          currentCountry={currentCountry}
          memberSince={memberSince}
        />
      </div>

      {/* ── My Travels card — period switcher + copy sticker ── */}
      <div style={{ ...S.center, marginBottom: 36 }}>
        <TravelCard
          checkIns={list}
          handle={handle}
          fullName={fullName}
          mapSlot={<WorldMap visitedCountries={visitedCountries} bgColor="var(--surface)" visitedColor="var(--text-primary)" unvisitedColor="var(--surface-2, #DDDCD7)" />}
        />
      </div>

      {/* ── Upcoming Trips — horizontal slider ── */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ ...S.center, marginBottom: 12 }}>
          <p style={{ ...S.label, margin: 0 }}>Upcoming Trips</p>
        </div>
        <div style={{
          display: 'flex',
          gap: 10,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          padding: '0 max(20px, calc((100% - 480px) / 2 + 20px))',
          scrollbarWidth: 'none',
        }}>
          {[
            { city: 'Kyoto',     country: 'Japan',   dates: 'Jul 12 – Jul 22, 2026', badge: 'In 9 Days'   },
            { city: 'Marrakech', country: 'Morocco', dates: 'Sep 3 – Sep 10, 2026',  badge: 'In 2 Months' },
            { city: 'Oaxaca',    country: 'Mexico',  dates: 'Nov 1 – Nov 9, 2026',   badge: 'In 4 Months' },
          ].map((trip) => (
            <div key={trip.city} style={{
              backgroundColor: 'var(--surface)',
              borderRadius: 16,
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              minWidth: 300,
              flexShrink: 0,
              scrollSnapAlign: 'start',
            }}>
              <div>
                <p style={{ ...S.serif, fontSize: 22, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 4px', letterSpacing: '-0.01em' }}>
                  {trip.city}
                </p>
                <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
                  {trip.dates} · {trip.country}
                </p>
              </div>
              <span style={{ ...S.label, backgroundColor: 'var(--background)', padding: '4px 10px', borderRadius: 999, flexShrink: 0, marginTop: 2, marginLeft: 12, whiteSpace: 'nowrap' }}>
                {trip.badge}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── My Places — feed / map with filters ── */}
      <div style={{ ...S.center, marginBottom: 36 }}>
        <PlacesSection checkIns={list} />
      </div>

      {/* ── Languages ── */}
      <div style={{ ...S.center, marginBottom: 36 }}>
        <LanguagesSection />
      </div>

      {/* ── Travel Style ── */}
      <div style={{ ...S.center, marginBottom: 40 }}>
        <p style={{ ...S.label, marginBottom: 12 }}>Travel Style</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
          {['Slow', 'Luxury', 'Artsy'].map((tag) => (
            <span key={tag} style={{
              ...S.sans, fontSize: 14, fontWeight: 500,
              padding: '8px 18px', borderRadius: 999,
              backgroundColor: 'var(--pill)', color: 'var(--text-primary)',
            }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* ── Sign out ── */}
      <div style={{ ...S.center, textAlign: 'center', paddingBottom: 16 }}>
        <form action={logout}>
          <button type="submit" style={{
            ...S.sans, fontSize: 13, color: 'var(--text-tertiary)', background: 'none', border: 'none', cursor: 'pointer',
          }}>
            Sign out
          </button>
        </form>
      </div>
    </div>
  )
}
