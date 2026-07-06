'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Hotel, Plane, Sparkles, CalendarDays, MapPin, Users } from 'lucide-react'

type LookingFor = 'hotel' | 'flights' | 'both'

const S: Record<string, React.CSSProperties> = {
  sans:  { fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  serif: { fontFamily: 'var(--font-playfair), Georgia, serif' },
  label: { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--text-tertiary)', fontFamily: 'var(--font-inter), system-ui, sans-serif' },
}

const inputStyle: React.CSSProperties = {
  backgroundColor: 'var(--surface)',
  border: 'none', borderRadius: 12, width: '100%',
  padding: '14px 16px', fontSize: 15, color: 'var(--text-primary)',
  fontFamily: 'var(--font-inter), system-ui, sans-serif', outline: 'none',
}

// Mock friend trip used for the align-dates suggestion
const FRIEND_TRIP = { friend: 'Sofia', city: 'Kyoto', from: '2026-07-14', to: '2026-07-20' }

const RESULTS = [
  { name: 'Machiya stay, Gion',        detail: 'Hotel · 10 nights',            price: '€1,840' },
  { name: 'ANA via Tokyo',             detail: 'Flights · LIS → KIX return',   price: '€910'   },
  { name: 'Stay + flights bundle',     detail: 'Best value · save €220',       price: '€2,530' },
]

export default function BookTripPage() {
  const [destination, setDestination] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [lookingFor, setLookingFor] = useState<LookingFor>('both')
  const [flexDates, setFlexDates] = useState(false)
  const [flexLocation, setFlexLocation] = useState(false)
  const [searched, setSearched] = useState(false)
  const [aligned, setAligned] = useState(false)

  // Friend overlap: same destination + overlapping-ish dates
  const showFriendSuggestion =
    destination.trim().toLowerCase() === FRIEND_TRIP.city.toLowerCase() &&
    from && to && !aligned &&
    Math.abs(new Date(from).getTime() - new Date(FRIEND_TRIP.from).getTime()) < 14 * 86400_000

  function alignDates() {
    setFrom(FRIEND_TRIP.from)
    setTo(FRIEND_TRIP.to)
    setAligned(true)
  }

  const checkRow = (checked: boolean, toggle: () => void, icon: React.ReactNode, title: string, sub: string) => (
    <button
      type="button"
      onClick={toggle}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        backgroundColor: checked ? 'var(--primary)' : 'var(--surface)',
        borderRadius: 14, padding: '13px 16px', border: 'none', cursor: 'pointer', textAlign: 'left',
        transition: 'background-color 160ms ease',
      }}
    >
      <span style={{ color: checked ? 'var(--primary-text)' : 'var(--text-secondary)', display: 'flex' }}>{icon}</span>
      <span style={{ flex: 1 }}>
        <span style={{ ...S.sans, display: 'block', fontSize: 14, fontWeight: 600, color: checked ? 'var(--primary-text)' : 'var(--text-primary)' }}>{title}</span>
        <span style={{ ...S.sans, display: 'block', fontSize: 12, color: checked ? 'var(--primary-text)' : 'var(--text-tertiary)', opacity: checked ? 0.7 : 1 }}>{sub}</span>
      </span>
      <span style={{
        width: 18, height: 18, borderRadius: 6, flexShrink: 0,
        border: checked ? 'none' : '1.5px solid var(--border)',
        backgroundColor: checked ? 'var(--primary-text)' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, color: 'var(--primary)',
      }}>
        {checked ? '✓' : ''}
      </span>
    </button>
  )

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: '100svh', paddingBottom: 96, color: 'var(--text-primary)' }} className="wt-page">
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '40px 20px 0' }}>

        <Link href="/trips" style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 28 }}>
          <ArrowLeft size={14} /> Back
        </Link>

        <p style={S.label}>Book a trip</p>
        <h1 style={{ ...S.serif, fontSize: 34, fontWeight: 400, margin: '8px 0 28px', letterSpacing: '-0.02em' }}>
          Where next?
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Destination */}
          <div>
            <p style={{ ...S.label, marginBottom: 6 }}>Destination</p>
            <input
              value={destination}
              onChange={e => { setDestination(e.target.value); setAligned(false) }}
              placeholder="e.g. Kyoto"
              style={inputStyle}
            />
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <p style={{ ...S.label, marginBottom: 6 }}>From</p>
              <input type="date" value={from} onChange={e => { setFrom(e.target.value); setAligned(false) }} style={inputStyle} />
            </div>
            <div>
              <p style={{ ...S.label, marginBottom: 6 }}>To</p>
              <input type="date" value={to} onChange={e => { setTo(e.target.value); setAligned(false) }} style={inputStyle} />
            </div>
          </div>

          {/* Friend alignment suggestion */}
          {showFriendSuggestion && (
            <div style={{
              backgroundColor: 'var(--pill)', borderRadius: 14, padding: '14px 16px',
              display: 'flex', alignItems: 'center', gap: 12,
              animation: 'wt-fade-in 200ms ease both',
            }}>
              <Users size={16} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
              <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-primary)', margin: 0, flex: 1, lineHeight: 1.45 }}>
                <strong>{FRIEND_TRIP.friend}</strong> will be in {FRIEND_TRIP.city} Jul 14 – 20. Align your dates?
              </p>
              <button
                onClick={alignDates}
                className="wt-btn-primary"
                style={{ ...S.sans, fontSize: 12, fontWeight: 600, padding: '8px 14px', borderRadius: 999, flexShrink: 0 }}
              >
                Align
              </button>
            </div>
          )}
          {aligned && (
            <p style={{ ...S.sans, fontSize: 12, color: '#3D7A57', margin: '-6px 0 0 4px' }}>
              Dates aligned with {FRIEND_TRIP.friend} ✓
            </p>
          )}

          {/* Looking for */}
          <div>
            <p style={{ ...S.label, marginBottom: 6 }}>Looking for</p>
            <div style={{ display: 'flex', backgroundColor: 'var(--pill)', borderRadius: 999, padding: 3 }}>
              {([
                { key: 'hotel',   label: 'Hotel',   icon: <Hotel size={13} /> },
                { key: 'flights', label: 'Flights', icon: <Plane size={13} /> },
                { key: 'both',    label: 'Both',    icon: <Sparkles size={13} /> },
              ] as { key: LookingFor; label: string; icon: React.ReactNode }[]).map(({ key, label, icon }) => {
                const active = lookingFor === key
                return (
                  <button
                    key={key}
                    onClick={() => setLookingFor(key)}
                    style={{
                      ...S.sans, flex: 1, fontSize: 13, fontWeight: active ? 600 : 400,
                      padding: '9px 0', borderRadius: 999, border: 'none', cursor: 'pointer',
                      backgroundColor: active ? 'var(--background)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                      boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      transition: 'background-color 160ms ease',
                    }}
                  >
                    {icon} {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Flexible options */}
          {checkRow(flexDates, () => setFlexDates(!flexDates), <CalendarDays size={16} />, 'Flexible dates', '± 3 days around your window')}
          {checkRow(flexLocation, () => setFlexLocation(!flexLocation), <MapPin size={16} />, 'Flexible location', 'Nearby cities and regions too')}

          {/* Search */}
          <button
            onClick={() => setSearched(true)}
            disabled={!destination || !from || !to}
            className="wt-btn-primary"
            style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '16px 24px', borderRadius: 999, marginTop: 4 }}
          >
            Find best options
          </button>

          {/* Results */}
          {searched && (
            <div style={{ marginTop: 8 }}>
              <p style={{ ...S.label, marginBottom: 10 }}>Best options · {destination}</p>
              <div style={{ backgroundColor: 'var(--surface)', borderRadius: 16, overflow: 'hidden' }}>
                {RESULTS
                  .filter(r =>
                    lookingFor === 'both' ||
                    (lookingFor === 'hotel' && r.detail.startsWith('Hotel')) ||
                    (lookingFor === 'flights' && r.detail.startsWith('Flights'))
                  )
                  .map((r, i) => (
                    <div key={r.name} className="wt-row" style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '14px 20px',
                      borderTop: i > 0 ? '1px solid var(--border)' : 'none',
                    }}>
                      <div>
                        <p style={{ ...S.sans, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 2px' }}>{r.name}</p>
                        <p style={{ ...S.sans, fontSize: 12, color: 'var(--text-tertiary)', margin: 0 }}>{r.detail}</p>
                      </div>
                      <span style={{ ...S.sans, fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{r.price}</span>
                    </div>
                  ))}
              </div>
              <p style={{ ...S.sans, fontSize: 11, color: 'var(--text-tertiary)', margin: '10px 0 0', textAlign: 'center' }}>
                Booking partners coming soon
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
