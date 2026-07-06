'use client'
import { useMemo, useState } from 'react'
import { MapPin } from 'lucide-react'

const sans  = 'var(--font-inter), system-ui, sans-serif'
const serif = 'var(--font-playfair), Georgia, serif'
const label: React.CSSProperties = {
  fontFamily: sans, fontSize: 10, letterSpacing: '0.1em',
  textTransform: 'uppercase', color: 'var(--text-tertiary)',
}

type CheckIn = { id: string; city: string; country: string; created_at: string }
type View = 'feed' | 'map'

const PLACE_TYPES = ['All', 'City', 'Airport', 'Hotel', 'Restaurant', 'Park', 'Shop']

function formatPlaceDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()
}

export function PlacesSection({ checkIns }: { checkIns: CheckIn[] }) {
  const [view, setView] = useState<View>('feed')
  const [country, setCountry] = useState('All countries')
  const [placeType, setPlaceType] = useState('All')

  const countries = useMemo(
    () => ['All countries', ...Array.from(new Set(checkIns.map(c => c.country))).sort()],
    [checkIns]
  )

  const filtered = useMemo(() => {
    let out = checkIns
    if (country !== 'All countries') out = out.filter(c => c.country === country)
    // All existing check-ins are city-level places
    if (placeType !== 'All' && placeType !== 'City') out = []
    return out
  }, [checkIns, country, placeType])

  const rows = view === 'feed' ? checkIns : filtered

  return (
    <div>
      {/* Header + toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <p style={{ ...label, margin: 0 }}>My Places</p>
        <div style={{ display: 'flex', backgroundColor: 'var(--pill)', borderRadius: 999, padding: 2 }}>
          {(['feed', 'map'] as View[]).map(v => {
            const active = view === v
            return (
              <button
                key={v}
                onClick={() => setView(v)}
                style={{
                  fontFamily: sans, fontSize: 12, fontWeight: active ? 600 : 400,
                  padding: '4px 12px', borderRadius: 999, border: 'none', cursor: 'pointer',
                  backgroundColor: active ? 'var(--background)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  textTransform: 'capitalize',
                  transition: 'background-color 160ms ease',
                }}
              >
                {v}
              </button>
            )
          })}
        </div>
      </div>

      {/* Map view: filters */}
      {view === 'map' && (
        <div style={{ marginBottom: 12 }}>
          <select
            value={country}
            onChange={e => setCountry(e.target.value)}
            style={{
              fontFamily: sans, fontSize: 14, fontWeight: 500,
              width: '100%', padding: '12px 16px', borderRadius: 12,
              border: 'none', outline: 'none', cursor: 'pointer',
              backgroundColor: 'var(--surface)', color: 'var(--text-primary)',
              appearance: 'none', WebkitAppearance: 'none',
              marginBottom: 10,
            }}
          >
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 2 }}>
            {PLACE_TYPES.map(t => {
              const active = placeType === t
              return (
                <button
                  key={t}
                  onClick={() => setPlaceType(t)}
                  style={{
                    fontFamily: sans, fontSize: 12, fontWeight: active ? 600 : 400,
                    padding: '6px 14px', borderRadius: 999, border: 'none', cursor: 'pointer',
                    backgroundColor: active ? 'var(--primary)' : 'var(--pill)',
                    color: active ? 'var(--primary-text)' : 'var(--text-secondary)',
                    flexShrink: 0,
                    transition: 'background-color 160ms ease',
                  }}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* List */}
      {rows.length === 0 ? (
        <div style={{ padding: '32px 0', textAlign: 'center' }}>
          <MapPin size={18} color="var(--text-tertiary)" style={{ marginBottom: 8 }} />
          <p style={{ fontFamily: sans, fontSize: 14, color: 'var(--text-tertiary)', margin: 0 }}>
            {view === 'map' && placeType !== 'All' && placeType !== 'City'
              ? `No ${placeType.toLowerCase()} check-ins yet.`
              : 'The first stamp in your passport starts here.'}
          </p>
        </div>
      ) : (
        <div style={{ backgroundColor: 'var(--surface)', borderRadius: 16, overflow: 'hidden' }}>
          {rows.map((c, i) => (
            <div
              key={c.id}
              className="wt-row"
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '14px 20px',
                borderTop: i > 0 ? '1px solid var(--border)' : 'none',
              }}
            >
              <div>
                <p style={{ fontFamily: serif, fontSize: 18, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
                  {c.city}
                </p>
                <p style={{ fontFamily: sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>{c.country}</p>
              </div>
              <p style={{ ...label, margin: 0, flexShrink: 0, marginLeft: 12, letterSpacing: '0.05em' }}>
                {formatPlaceDate(c.created_at)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
