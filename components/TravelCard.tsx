'use client'
import { useMemo, useState } from 'react'
import { Clipboard } from 'lucide-react'
import { getVisitedCountries } from '@/lib/countryUtils'
import { totalMiles } from '@/lib/places'
import { StickerModal } from './StickerModal'

const TOTAL_COUNTRIES = 195

const sans = 'var(--font-inter), system-ui, sans-serif'
const label: React.CSSProperties = {
  fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase',
  color: 'var(--text-tertiary)', fontFamily: sans,
}

type CheckIn = { city: string; country: string; created_at: string }

function formatMiles(m: number): string {
  if (m === 0) return '—'
  if (m >= 1000) return `${(m / 1000).toFixed(1)}k`
  return String(m)
}
type Period = 'all' | 'month' | 'week'

type Props = {
  checkIns: CheckIn[]
  handle: string
  fullName: string | null
  mapSlot: React.ReactNode
}

export function TravelCard({ checkIns, handle, fullName, mapSlot }: Props) {
  const [period, setPeriod] = useState<Period>('all')
  const [stickerOpen, setStickerOpen] = useState(false)

  const filtered = useMemo(() => {
    if (period === 'all') return checkIns
    const days = period === 'month' ? 30 : 7
    const cutoff = Date.now() - days * 86400_000
    return checkIns.filter(c => new Date(c.created_at).getTime() >= cutoff)
  }, [checkIns, period])

  const countriesCount = useMemo(() => getVisitedCountries(filtered).size, [filtered])
  const worldCovered = ((countriesCount / TOTAL_COUNTRIES) * 100).toFixed(0)
  const miles = useMemo(() => {
    // Chronological order for leg-by-leg distance
    const chrono = [...filtered].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    return totalMiles(chrono.map(c => c.city))
  }, [filtered])

  const stats = [
    { value: String(countriesCount),  label: 'Countries' },
    { value: `${worldCovered}%`,      label: 'Of World'  },
    { value: String(filtered.length), label: 'Check-ins' },
    { value: formatMiles(miles),      label: 'Miles'     },
  ]

  const periodLabel = period === 'all' ? 'All time' : period === 'month' ? 'This month' : 'This week'

  return (
    <>
      <div style={{ backgroundColor: 'var(--surface)', borderRadius: 20, overflow: 'hidden' }}>

        {/* Meta row + period switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px 12px' }}>
          <div>
            <p style={{ fontFamily: sans, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', margin: 0 }}>{handle}</p>
            {fullName && <p style={{ fontFamily: sans, fontSize: 11, color: 'var(--text-tertiary)', margin: 0 }}>{fullName}</p>}
          </div>
          <div style={{ display: 'flex', backgroundColor: 'var(--pill)', borderRadius: 999, padding: 2 }}>
            {([
              { key: 'all',   label: 'All'   },
              { key: 'month', label: 'Month' },
              { key: 'week',  label: 'Week'  },
            ] as { key: Period; label: string }[]).map(({ key, label: l }) => {
              const active = period === key
              return (
                <button
                  key={key}
                  onClick={() => setPeriod(key)}
                  style={{
                    fontFamily: sans, fontSize: 11, fontWeight: active ? 600 : 400,
                    padding: '4px 11px', borderRadius: 999, border: 'none', cursor: 'pointer',
                    backgroundColor: active ? 'var(--background)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    transition: 'background-color 160ms ease',
                  }}
                >
                  {l}
                </button>
              )
            })}
          </div>
        </div>

        {/* World map — always all-time */}
        {mapSlot}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderTop: '1px solid var(--border)' }}>
          {stats.map((s, i) => (
            <div key={s.label} style={{ padding: '14px 0', textAlign: 'center', borderLeft: i > 0 ? '1px solid var(--border)' : 'none' }}>
              <p style={{ fontFamily: sans, fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: '0 0 2px' }}>
                {s.value}
              </p>
              <p style={label}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Footer: badge + copy sticker */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ ...label, fontSize: 9, letterSpacing: '0.14em', margin: 0 }}>Well Travelled · {periodLabel}</p>
          <button
            onClick={() => setStickerOpen(true)}
            style={{
              fontFamily: sans, fontSize: 12, fontWeight: 500,
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-secondary)', padding: 0,
            }}
          >
            <Clipboard size={13} />
            copy sticker
          </button>
        </div>
      </div>

      {stickerOpen && (
        <StickerModal
          data={{
            title: periodLabel.toLowerCase(),
            lines: [
              `${countriesCount} countries · ${worldCovered}% of world`,
              `${filtered.length} check-ins · ${formatMiles(miles)} miles`,
            ],
            footer: handle,
          }}
          onClose={() => setStickerOpen(false)}
        />
      )}
    </>
  )
}
