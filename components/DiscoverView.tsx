'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { X, Users, Lightbulb, MapPin, CalendarDays, TrainFront, PartyPopper, ChevronRight } from 'lucide-react'

const S: Record<string, React.CSSProperties> = {
  sans:  { fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  serif: { fontFamily: 'var(--font-playfair), Georgia, serif' },
  label: { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--text-tertiary)', fontFamily: 'var(--font-inter), system-ui, sans-serif' },
}

type CheckIn = { id: string; city: string; country: string; created_at: string }
type Sheet = 'places' | 'ideas' | 'paths' | null

// ── Mock network data (until friends are stored server-side) ────────────────
const FRIEND_TRIPS = [
  { friend: 'Sofia',  city: 'Kyoto',     country: 'Japan',   from: '2026-07-14', to: '2026-07-20' },
  { friend: 'Marco',  city: 'Osaka',     country: 'Japan',   from: '2026-07-15', to: '2026-07-18' },
  { friend: 'Emma',   city: 'Kyoto',     country: 'Japan',   from: '2026-07-23', to: '2026-07-28' },
  { friend: 'Lena',   city: 'Marrakech', country: 'Morocco', from: '2026-09-05', to: '2026-09-12' },
]

const TRIP_IDEAS = [
  { icon: 'users',  title: '5 friends going to Marrakech in September', sub: 'Lena, Rui and 3 others from your circle' },
  { icon: 'users',  title: '3 friends in Lisbon next month',            sub: 'They all land within the same week' },
  { icon: 'event',  title: 'Carnaval in Rio · Feb 2027',                sub: '4,887,235 people joining · 214 from the network' },
  { icon: 'event',  title: 'Cherry blossom season, Kyoto',              sub: 'Late March · 12 network members going' },
  { icon: 'event',  title: 'Design Week, Milan · Apr 2027',             sub: '38 network members going' },
]

// Similar-places table keyed by country the user has touched
const SIMILAR: Record<string, { city: string; country: string; reason: string }[]> = {
  japan:    [{ city: 'Kanazawa', country: 'Japan', reason: 'Quieter Kyoto energy' }, { city: 'Nara', country: 'Japan', reason: '40 min from Kyoto' }],
  portugal: [{ city: 'Madeira', country: 'Portugal', reason: 'Because you check in around Portugal' }, { city: 'Azores', country: 'Portugal', reason: 'Slow, green, remote' }],
  spain:    [{ city: 'San Sebastián', country: 'Spain', reason: 'Food-first, like your Spain stops' }],
  france:   [{ city: 'Aix-en-Provence', country: 'France', reason: 'Slower than Nice, same light' }],
  italy:    [{ city: 'Bologna', country: 'Italy', reason: 'Florence without the queues' }],
  morocco:  [{ city: 'Essaouira', country: 'Morocco', reason: 'Coastal counterpart to Marrakech' }],
  mexico:   [{ city: 'Mérida', country: 'Mexico', reason: 'Similar pace to Oaxaca' }],
}

const NETWORK_PLACES = [
  { city: 'Comporta', country: 'Portugal', reason: 'Most checked-in by the network this summer' },
  { city: 'Naoshima', country: 'Japan',    reason: '8 network check-ins near your Kyoto dates' },
]

export function DiscoverView({ checkIns }: { checkIns: CheckIn[] }) {
  const [sheet, setSheet] = useState<Sheet>(null)
  const [userTrips, setUserTrips] = useState<{ city: string; country: string; from: string; to: string }[]>([
    { city: 'Kyoto', country: 'Japan', from: '2026-07-12', to: '2026-07-22' },
  ])

  useEffect(() => {
    try {
      const custom = JSON.parse(localStorage.getItem('wt-trips') ?? '[]')
      if (Array.isArray(custom)) {
        setUserTrips(prev => [...prev, ...custom.map((t: { city: string; country: string; from: string; to: string }) =>
          ({ city: t.city, country: t.country, from: t.from, to: t.to }))])
      }
    } catch { /* ignore */ }
  }, [])

  // ── Cross-paths matching ──
  const matches = useMemo(() => {
    const exact: { friend: string; city: string; text: string }[] = []
    const suggestions: { friend: string; text: string; action: string }[] = []

    for (const trip of userTrips) {
      for (const ft of FRIEND_TRIPS) {
        const sameCity = ft.city.toLowerCase() === trip.city.toLowerCase()
        const tFrom = new Date(trip.from).getTime(), tTo = new Date(trip.to).getTime()
        const fFrom = new Date(ft.from).getTime(),  fTo = new Date(ft.to).getTime()
        const overlap = Math.min(tTo, fTo) - Math.max(tFrom, fFrom)

        if (sameCity && overlap > 0) {
          exact.push({
            friend: ft.friend, city: ft.city,
            text: `${ft.friend} will be in ${ft.city} ${fmt(ft.from)} – ${fmt(ft.to)} — you overlap ${Math.round(overlap / 86400_000)} days`,
          })
        } else if (sameCity && overlap <= 0) {
          const gapDays = Math.ceil(Math.abs(overlap) / 86400_000)
          suggestions.push({
            friend: ft.friend,
            text: `${ft.friend} arrives in ${ft.city} ${fmt(ft.from)}, just after you leave`,
            action: `Extend your trip by ${gapDays} day${gapDays > 1 ? 's' : ''} to cross paths`,
          })
        } else if (!sameCity && ft.country === trip.country && overlap > 0) {
          suggestions.push({
            friend: ft.friend,
            text: `${ft.friend} is in ${ft.city} ${fmt(ft.from)} – ${fmt(ft.to)}, while you're in ${trip.city}`,
            action: `${ft.city} is a short train ride away — add a day trip`,
          })
        }
      }
    }
    return { exact, suggestions }
  }, [userTrips])

  // ── Places for you ──
  const placesForYou = useMemo(() => {
    const anchors = new Set<string>()
    checkIns.forEach(c => anchors.add(c.country.toLowerCase()))
    userTrips.forEach(t => anchors.add(t.country.toLowerCase()))
    const personal = Array.from(anchors).flatMap(c => SIMILAR[c] ?? [])
    return [...personal, ...NETWORK_PLACES]
  }, [checkIns, userTrips])

  const cards = [
    { key: 'places' as const, title: 'Places for you',                  sub: 'Based on your check-ins, trips and your circle' },
    { key: 'ideas'  as const, title: 'Trip ideas',                      sub: 'Based on where the well travelled are going right now' },
    { key: 'paths'  as const, title: 'People you may cross paths with', sub: `${matches.exact.length + matches.suggestions.length} matches around your travel plans` },
  ]

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: 'calc(100svh - 64px)', paddingBottom: 96, color: 'var(--text-primary)' }} className="wt-page">
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '40px 20px 0' }}>

        {/* Hero */}
        <div style={{ marginBottom: 36 }}>
          <h1 style={{ ...S.serif, fontSize: 38, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 10px', lineHeight: 1.15, letterSpacing: '-0.02em' }}>
            well travelled<br />certified
          </h1>
          <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
            A curated take on where to go, what to do, who to know.
          </p>
        </div>

        {/* Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 32 }}>
          {cards.map((card) => (
            <button
              key={card.key}
              onClick={() => setSheet(card.key)}
              style={{
                backgroundColor: 'var(--surface)', borderRadius: 16, padding: '16px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
                border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%',
              }}
            >
              <div style={{ flex: 1 }}>
                <p style={{ ...S.sans, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px' }}>
                  {card.title}
                </p>
                <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                  {card.sub}
                </p>
              </div>
              <ChevronRight size={16} color="var(--text-tertiary)" style={{ flexShrink: 0 }} />
            </button>
          ))}
        </div>

        {/* Community card */}
        <div style={{
          backgroundColor: '#111111', borderRadius: 20, padding: '32px 24px',
          textAlign: 'center', overflow: 'hidden', position: 'relative',
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20, filter: 'blur(2px)', opacity: 0.5 }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} style={{
                width: 40, height: 40, borderRadius: '50%',
                backgroundColor: ['#DDDCD7', '#C8C7C2', '#E5E4DE', '#B8B7B2', '#D0CFC9'][i],
                border: '2px solid #111111',
                marginLeft: i > 0 ? -10 : 0,
              }} />
            ))}
          </div>
          <Users size={20} color="#767676" style={{ marginBottom: 10 }} />
          <p style={{ ...S.serif, fontSize: 22, color: '#FFFFFF', margin: '0 0 8px', letterSpacing: '-0.01em' }}>
            A curated circle<br />of travellers
          </p>
          <p style={{ ...S.sans, fontSize: 13, color: '#999999', margin: '0 0 24px' }}>
            Members only. Apply to join.
          </p>
          <Link href="/community">
            <button style={{
              ...S.sans, backgroundColor: '#FFFFFF', color: '#111111',
              border: 'none', borderRadius: 999, padding: '14px 32px',
              fontSize: 15, fontWeight: 600, cursor: 'pointer', width: '100%',
            }}>
              Join Community
            </button>
          </Link>
        </div>
      </div>

      {/* ── Sheets ── */}
      {sheet && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            backgroundColor: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            backdropFilter: 'blur(4px)',
          }}
          onClick={() => setSheet(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--background)',
              borderRadius: '24px 24px 0 0',
              width: '100%', maxWidth: 520,
              maxHeight: '85svh', overflowY: 'auto',
              padding: '24px 20px 32px',
              boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
              animation: 'wt-fade-in 220ms ease both',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ ...S.serif, fontSize: 24, fontWeight: 400, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' }}>
                {sheet === 'places' ? 'Places for you' : sheet === 'ideas' ? 'Trip ideas' : 'Cross paths'}
              </h2>
              <button onClick={() => setSheet(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {/* Places for you */}
            {sheet === 'places' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {placesForYou.length === 0 && (
                  <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-tertiary)', textAlign: 'center', padding: '24px 0' }}>
                    Check in somewhere first — suggestions follow your journey.
                  </p>
                )}
                {placesForYou.map((p) => (
                  <div key={`${p.city}`} className="wt-row" style={{
                    backgroundColor: 'var(--surface)', borderRadius: 14, padding: '14px 18px',
                    display: 'flex', alignItems: 'center', gap: 12,
                  }}>
                    <MapPin size={15} color="var(--text-tertiary)" style={{ flexShrink: 0 }} />
                    <div>
                      <p style={{ ...S.serif, fontSize: 17, color: 'var(--text-primary)', margin: '0 0 2px' }}>
                        {p.city} <span style={{ ...S.sans, fontSize: 12, color: 'var(--text-tertiary)' }}>· {p.country}</span>
                      </p>
                      <p style={{ ...S.sans, fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>{p.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Trip ideas */}
            {sheet === 'ideas' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {TRIP_IDEAS.map((idea) => (
                  <div key={idea.title} className="wt-row" style={{
                    backgroundColor: 'var(--surface)', borderRadius: 14, padding: '14px 18px',
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                  }}>
                    {idea.icon === 'users'
                      ? <Users size={15} color="var(--text-tertiary)" style={{ flexShrink: 0, marginTop: 2 }} />
                      : <PartyPopper size={15} color="var(--text-tertiary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    }
                    <div>
                      <p style={{ ...S.sans, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 3px', lineHeight: 1.4 }}>
                        {idea.title}
                      </p>
                      <p style={{ ...S.sans, fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>{idea.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Cross paths */}
            {sheet === 'paths' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                {/* Exact matches */}
                {matches.exact.length > 0 && (
                  <div>
                    <p style={{ ...S.label, marginBottom: 8 }}>You&apos;ll be in the same place</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {matches.exact.map((m) => (
                        <div key={m.text} style={{
                          backgroundColor: 'var(--surface)', borderRadius: 14, padding: '14px 18px',
                          display: 'flex', alignItems: 'flex-start', gap: 12,
                        }}>
                          <Users size={15} color="#3D7A57" style={{ flexShrink: 0, marginTop: 2 }} />
                          <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>
                            {m.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {matches.suggestions.length > 0 && (
                  <div>
                    <p style={{ ...S.label, marginBottom: 8 }}>Almost crossing paths</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {matches.suggestions.map((m) => (
                        <div key={m.text} style={{
                          backgroundColor: 'var(--surface)', borderRadius: 14, padding: '14px 18px',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                            {m.action.includes('train') || m.action.includes('day trip')
                              ? <TrainFront size={15} color="var(--text-tertiary)" style={{ flexShrink: 0, marginTop: 2 }} />
                              : <CalendarDays size={15} color="var(--text-tertiary)" style={{ flexShrink: 0, marginTop: 2 }} />
                            }
                            <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>
                              {m.text}
                            </p>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 27 }}>
                            <Lightbulb size={12} color="#B0893C" style={{ flexShrink: 0 }} />
                            <p style={{ ...S.sans, fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', margin: 0 }}>
                              {m.action}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {matches.exact.length === 0 && matches.suggestions.length === 0 && (
                  <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-tertiary)', textAlign: 'center', padding: '24px 0' }}>
                    No matches yet — add trips so we can find overlaps.
                  </p>
                )}

                {/* Network teaser */}
                <div style={{
                  backgroundColor: 'var(--pill)', borderRadius: 14, padding: '14px 18px',
                  display: 'flex', alignItems: 'center', gap: 12,
                }}>
                  <Users size={15} color="var(--text-tertiary)" style={{ flexShrink: 0 }} />
                  <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5, flex: 1 }}>
                    2 network members will also be in Kyoto during your dates — visible once you join.
                  </p>
                  <Link href="/community" style={{ ...S.sans, fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0 }}>
                    Join
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
