'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Plane, Clipboard, CircleCheck, Mail, PenLine, Pencil, Check, Timer, Smartphone, Luggage } from 'lucide-react'
import { StickerModal } from './StickerModal'

type CheckIn = { id: string; city: string; country: string; created_at: string }

type Trip = {
  id: string
  city: string
  country: string
  from: string
  to: string
  flight: {
    number: string
    route: string
    departs: string
    status: 'On time' | 'Delayed' | 'Boarding' | 'Scheduled'
    gate: string
    ref: string
    baggage: string
  }
  booking: {
    ref: string
    hotel: string
    nights: number
  }
}

const DEFAULT_TRIPS: Trip[] = [
  {
    id: 'kyoto-2026', city: 'Kyoto', country: 'Japan',
    from: '2026-07-12', to: '2026-07-22',
    flight: { number: 'NH 842', route: 'LIS → KIX', departs: 'Jul 12 · 21:35', status: 'On time', gate: 'TBA', ref: 'A8X2KQ', baggage: '1 × 23kg checked · 1 cabin bag' },
    booking: { ref: 'WT-8K4M2', hotel: 'Machiya stay, Gion', nights: 10 },
  },
  {
    id: 'sintra-2026', city: 'Sintra', country: 'Portugal',
    from: '2026-06-19', to: '2026-06-21',
    flight: { number: '—', route: 'Road trip', departs: 'Jun 19', status: 'Scheduled', gate: '—', ref: '—', baggage: '—' },
    booking: { ref: 'WT-2P7SN', hotel: 'Quinta, Serra de Sintra', nights: 2 },
  },
]

const S: Record<string, React.CSSProperties> = {
  sans:  { fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  serif: { fontFamily: 'var(--font-playfair), Georgia, serif' },
  label: { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--text-tertiary)', fontFamily: 'var(--font-inter), system-ui, sans-serif' },
}

const inputStyle: React.CSSProperties = {
  backgroundColor: 'var(--surface)',
  border: 'none', borderRadius: 12, width: '100%',
  padding: '13px 16px', fontSize: 15, color: 'var(--text-primary)',
  fontFamily: 'var(--font-inter), system-ui, sans-serif', outline: 'none',
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()
}
function formatTripDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function daysUntil(d: string): number {
  return Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400_000))
}
function daysAwayLabel(d: string): string {
  const n = daysUntil(d)
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  if (n < 60) return `In ${n} Days`
  return `In ${Math.round(n / 30)} Months`
}

function loadCustomTrips(): Trip[] {
  try {
    const raw = JSON.parse(localStorage.getItem('wt-trips') ?? '[]')
    return Array.isArray(raw) ? raw : []
  } catch { return [] }
}

export function TripsView({ checkIns }: { checkIns: CheckIn[] }) {
  const router = useRouter()
  const [trips, setTrips] = useState<Trip[]>(DEFAULT_TRIPS)
  const [openTrip, setOpenTrip] = useState<Trip | null>(null)
  const [stickerOpen, setStickerOpen] = useState<'location' | 'countdown' | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [widgetInfo, setWidgetInfo] = useState(false)
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')

  useEffect(() => {
    setTrips([...DEFAULT_TRIPS, ...loadCustomTrips()])
  }, [])

  function addTrip(trip: Trip) {
    const custom = [...loadCustomTrips(), trip]
    localStorage.setItem('wt-trips', JSON.stringify(custom))
    setTrips([...DEFAULT_TRIPS, ...custom])
    setAddOpen(false)
  }

  function updateTrip(updated: Trip) {
    // Persist edits: custom trips in their slot; default-trip edits stored as overrides
    const customs = loadCustomTrips()
    const idx = customs.findIndex(t => t.id === updated.id)
    if (idx >= 0) {
      customs[idx] = updated
    } else {
      const overrides = JSON.parse(localStorage.getItem('wt-trip-overrides') ?? '{}')
      overrides[updated.id] = updated
      localStorage.setItem('wt-trip-overrides', JSON.stringify(overrides))
    }
    localStorage.setItem('wt-trips', JSON.stringify(customs))
    setTrips(prev => prev.map(t => (t.id === updated.id ? updated : t)))
    setOpenTrip(updated)
  }

  // Apply default-trip overrides on load
  useEffect(() => {
    try {
      const overrides = JSON.parse(localStorage.getItem('wt-trip-overrides') ?? '{}')
      setTrips(prev => prev.map(t => overrides[t.id] ?? t))
    } catch { /* ignore */ }
  }, [])

  return (
    <div style={{ backgroundColor: 'var(--background)', minHeight: 'calc(100svh - 64px)', paddingBottom: 96, color: 'var(--text-primary)' }} className="wt-page">
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '40px 20px 0' }}>

        {/* Header */}
        <h1 style={{ ...S.serif, fontSize: 40, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 32px', letterSpacing: '-0.02em' }}>
          Trips
        </h1>

        {/* Upcoming / Past switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <p style={{ ...S.label, margin: 0 }}>{tab === 'upcoming' ? 'Upcoming Trips' : 'Past Trips'}</p>
          <div style={{ display: 'flex', backgroundColor: 'var(--pill)', borderRadius: 999, padding: 2 }}>
            {(['upcoming', 'past'] as const).map(t => {
              const active = tab === t
              return (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  style={{
                    ...S.sans, fontSize: 12, fontWeight: active ? 600 : 400,
                    padding: '4px 12px', borderRadius: 999, border: 'none', cursor: 'pointer',
                    backgroundColor: active ? 'var(--background)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                    textTransform: 'capitalize',
                    transition: 'background-color 160ms ease',
                  }}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 32 }}>
          {trips.filter(t => tab === 'upcoming'
            ? new Date(t.to).getTime() >= Date.now()
            : new Date(t.to).getTime() < Date.now()
          ).map(trip => (
            <button
              key={trip.id}
              onClick={() => setOpenTrip(trip)}
              style={{
                backgroundColor: 'var(--surface)', borderRadius: 16, padding: '16px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%',
              }}
            >
              <div>
                <p style={{ ...S.serif, fontSize: 24, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 4px', letterSpacing: '-0.01em' }}>
                  {trip.city}
                </p>
                <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
                  {formatTripDate(trip.from)} – {formatTripDate(trip.to)} · {trip.country}
                </p>
              </div>
              <span style={{ ...S.label, backgroundColor: 'var(--background)', padding: '4px 10px', borderRadius: 999, flexShrink: 0, marginTop: 2 }}>
                {tab === 'past' ? formatDate(trip.to) : daysAwayLabel(trip.from)}
              </span>
            </button>
          ))}
          {tab === 'past' && trips.every(t => new Date(t.to).getTime() >= Date.now()) && (
            <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-tertiary)', textAlign: 'center', padding: '16px 0', margin: 0 }}>
              No past trips yet.
            </p>
          )}
        </div>

        {/* Past check-ins */}
        {checkIns.length > 0 && (
          <>
            <p style={{ ...S.label, marginBottom: 12 }}>Past Places</p>
            <div style={{ backgroundColor: 'var(--surface)', borderRadius: 16, overflow: 'hidden', marginBottom: 32 }}>
              {checkIns.map((c, i) => (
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
                    <p style={{ ...S.serif, fontSize: 18, fontWeight: 400, color: 'var(--text-primary)', margin: '0 0 2px' }}>{c.city}</p>
                    <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>{c.country}</p>
                  </div>
                  <p style={{ ...S.label, flexShrink: 0, marginLeft: 12 }}>{formatDate(c.created_at)}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={() => setAddOpen(true)}
            className="wt-btn-primary"
            style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '16px 24px', borderRadius: 999 }}
          >
            Add trip
          </button>
          <button
            onClick={() => router.push('/trips/book')}
            className="wt-btn-pill"
            style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 500, padding: '16px 24px', borderRadius: 999 }}
          >
            Book a trip
          </button>
        </div>
      </div>

      {/* ── Trip detail ── */}
      {openTrip && (
        <TripDetail
          trip={openTrip}
          onClose={() => setOpenTrip(null)}
          onUpdate={updateTrip}
          onSticker={(kind) => setStickerOpen(kind)}
          onWidget={() => setWidgetInfo(true)}
        />
      )}

      {/* ── Stickers ── */}
      {openTrip && stickerOpen === 'location' && (
        <StickerModal
          data={{
            title: openTrip.city.toLowerCase(),
            lines: [openTrip.country, `${formatTripDate(openTrip.from)} – ${formatTripDate(openTrip.to)}`],
            footer: 'well travelled',
          }}
          onClose={() => setStickerOpen(null)}
        />
      )}
      {openTrip && stickerOpen === 'countdown' && (
        <StickerModal
          data={{
            title: `${daysUntil(openTrip.from)} days`,
            lines: [`until ${openTrip.city}`, openTrip.country],
            footer: 'well travelled',
          }}
          onClose={() => setStickerOpen(null)}
        />
      )}

      {/* ── Lock screen widget info ── */}
      {widgetInfo && openTrip && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 120,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 24px', backdropFilter: 'blur(4px)',
          }}
          onClick={() => setWidgetInfo(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--background)', borderRadius: 24,
              width: '100%', maxWidth: 340, padding: '32px 24px 24px', textAlign: 'center',
              boxShadow: '0 12px 48px rgba(0,0,0,0.3)', animation: 'wt-fade-in 200ms ease both',
            }}
          >
            <Smartphone size={22} style={{ color: 'var(--text-tertiary)', marginBottom: 12 }} />
            <p style={{ ...S.serif, fontSize: 22, color: 'var(--text-primary)', margin: '0 0 8px' }}>
              {daysUntil(openTrip.from)} days until {openTrip.city}
            </p>
            <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 20px' }}>
              Add Well Travelled to your home screen (Share → Add to Home Screen), then add the countdown widget from your lock screen&apos;s widget gallery.
            </p>
            <button
              onClick={() => setWidgetInfo(false)}
              className="wt-btn-primary"
              style={{ ...S.sans, width: '100%', fontSize: 14, fontWeight: 600, padding: '13px 24px', borderRadius: 999 }}
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* ── Add trip ── */}
      {addOpen && <AddTripModal onClose={() => setAddOpen(false)} onAdd={addTrip} />}
    </div>
  )
}

// ── Trip detail sheet with editable sections ────────────────────────────────
function TripDetail({ trip, onClose, onUpdate, onSticker, onWidget }: {
  trip: Trip
  onClose: () => void
  onUpdate: (t: Trip) => void
  onSticker: (kind: 'location' | 'countdown') => void
  onWidget: () => void
}) {
  const [editFlight, setEditFlight] = useState(false)
  const [editStay, setEditStay] = useState(false)
  const [draft, setDraft] = useState<Trip>(trip)

  function saveFlight() { onUpdate(draft); setEditFlight(false) }
  function saveStay()   { onUpdate(draft); setEditStay(false) }

  const editBtn = (editing: boolean, toggle: () => void, save: () => void) => (
    <button
      onClick={editing ? save : toggle}
      style={{
        ...S.sans, fontSize: 11, fontWeight: 600,
        display: 'flex', alignItems: 'center', gap: 4,
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'var(--text-secondary)', padding: 4,
      }}
    >
      {editing ? <><Check size={12} /> Save</> : <><Pencil size={12} /> Edit</>}
    </button>
  )

  const row = (k: string, v: string) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
      <span style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)' }}>{k}</span>
      <span style={{ ...S.sans, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', textAlign: 'right' }}>{v}</span>
    </div>
  )

  const miniInput = (value: string, set: (v: string) => void, placeholder = '') => (
    <input
      value={value}
      onChange={e => set(e.target.value)}
      placeholder={placeholder}
      style={{ ...inputStyle, padding: '9px 12px', fontSize: 13, marginBottom: 8 }}
    />
  )

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        backgroundColor: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--background)',
          borderRadius: '24px 24px 0 0',
          width: '100%', maxWidth: 520,
          maxHeight: '88svh', overflowY: 'auto',
          padding: '24px 20px 32px',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
          animation: 'wt-fade-in 220ms ease both',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <p style={{ ...S.label, margin: '0 0 6px' }}>{daysAwayLabel(trip.from)}</p>
            <h2 style={{ ...S.serif, fontSize: 32, fontWeight: 400, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.01em' }}>
              {trip.city}
            </h2>
            <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: '4px 0 0' }}>
              {formatTripDate(trip.from)} – {formatTripDate(trip.to)} · {trip.country}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Flight */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <p style={{ ...S.label, margin: 0 }}>Flight</p>
          {editBtn(editFlight, () => { setDraft(trip); setEditFlight(true) }, saveFlight)}
        </div>
        <div style={{ backgroundColor: 'var(--surface)', borderRadius: 16, padding: '16px 20px', marginBottom: 20 }}>
          {editFlight ? (
            <>
              {miniInput(draft.flight.number, v => setDraft({ ...draft, flight: { ...draft.flight, number: v } }), 'Flight number')}
              {miniInput(draft.flight.route, v => setDraft({ ...draft, flight: { ...draft.flight, route: v } }), 'Route')}
              {miniInput(draft.flight.departs, v => setDraft({ ...draft, flight: { ...draft.flight, departs: v } }), 'Departure')}
              {miniInput(draft.flight.ref, v => setDraft({ ...draft, flight: { ...draft.flight, ref: v } }), 'Booking reference')}
              {miniInput(draft.flight.baggage, v => setDraft({ ...draft, flight: { ...draft.flight, baggage: v } }), 'Baggage allowance')}
            </>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Plane size={15} color="var(--text-secondary)" />
                  <span style={{ ...S.sans, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{trip.flight.number}</span>
                  <span style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)' }}>{trip.flight.route}</span>
                </div>
                <span style={{
                  ...S.sans, fontSize: 11, fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: 4,
                  color: trip.flight.status === 'On time' ? '#3D7A57' : '#B0893C',
                }}>
                  <CircleCheck size={12} />
                  {trip.flight.status}
                </span>
              </div>
              {row('Departs', trip.flight.departs)}
              {row('Gate', trip.flight.gate)}
              {row('Booking ref', trip.flight.ref)}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Luggage size={13} /> Baggage
                </span>
                <span style={{ ...S.sans, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', textAlign: 'right' }}>{trip.flight.baggage}</span>
              </div>
            </>
          )}
        </div>

        {/* Stay */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <p style={{ ...S.label, margin: 0 }}>Stay</p>
          {editBtn(editStay, () => { setDraft(trip); setEditStay(true) }, saveStay)}
        </div>
        <div style={{ backgroundColor: 'var(--surface)', borderRadius: 16, padding: '16px 20px', marginBottom: 20 }}>
          {editStay ? (
            <>
              {miniInput(draft.booking.hotel, v => setDraft({ ...draft, booking: { ...draft.booking, hotel: v } }), 'Hotel / stay')}
              {miniInput(String(draft.booking.nights), v => setDraft({ ...draft, booking: { ...draft.booking, nights: Number(v) || 0 } }), 'Nights')}
              {miniInput(draft.booking.ref, v => setDraft({ ...draft, booking: { ...draft.booking, ref: v } }), 'Booking reference')}
            </>
          ) : (
            <>
              {row('Stay', trip.booking.hotel)}
              {row('Nights', String(trip.booking.nights))}
              {row('Reference', trip.booking.ref)}
            </>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            onClick={() => onSticker('countdown')}
            className="wt-btn-primary"
            style={{
              ...S.sans, width: '100%', fontSize: 14, fontWeight: 600,
              padding: '14px 24px', borderRadius: 999,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <Timer size={14} />
            Share countdown
          </button>
          <button
            onClick={onWidget}
            className="wt-btn-pill"
            style={{
              ...S.sans, width: '100%', fontSize: 14, fontWeight: 500,
              padding: '14px 24px', borderRadius: 999,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <Smartphone size={14} />
            Add countdown to lock screen
          </button>
          <button
            onClick={() => onSticker('location')}
            className="wt-btn-pill"
            style={{
              ...S.sans, width: '100%', fontSize: 14, fontWeight: 500,
              padding: '14px 24px', borderRadius: 999,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <Clipboard size={14} />
            copy location sticker
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Add trip modal: fetch from email or manual ──────────────────────────────
function AddTripModal({ onClose, onAdd }: { onClose: () => void; onAdd: (t: Trip) => void }) {
  const [mode, setMode] = useState<'choice' | 'email' | 'manual'>('choice')
  const [scanning, setScanning] = useState(false)
  const [found, setFound] = useState(false)

  // Manual form state
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [flightNo, setFlightNo] = useState('')
  const [flightRef, setFlightRef] = useState('')
  const [baggage, setBaggage] = useState('')
  const [hotel, setHotel] = useState('')
  const [hotelRef, setHotelRef] = useState('')

  const EMAIL_TRIP: Trip = {
    id: `email-${Date.now()}`, city: 'Marrakech', country: 'Morocco',
    from: '2026-09-03', to: '2026-09-10',
    flight: { number: 'AT 971', route: 'LIS → RAK', departs: 'Sep 3 · 10:20', status: 'Scheduled', gate: 'TBA', ref: 'QP7NM3', baggage: '1 × 23kg checked · 1 cabin bag' },
    booking: { ref: 'WT-3R9TA', hotel: 'Riad, Medina', nights: 7 },
  }

  function scanEmail() {
    setScanning(true)
    setTimeout(() => { setScanning(false); setFound(true) }, 1600)
  }

  function submitManual(e: React.FormEvent) {
    e.preventDefault()
    const nights = from && to ? Math.max(1, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86400_000)) : 0
    onAdd({
      id: `manual-${Date.now()}`,
      city: city.trim(), country: country.trim(), from, to,
      flight: {
        number: flightNo.trim() || '—', route: '—',
        departs: from ? formatTripDate(from) : '—',
        status: 'Scheduled', gate: 'TBA',
        ref: flightRef.trim() || '—',
        baggage: baggage.trim() || '—',
      },
      booking: { ref: hotelRef.trim() || '—', hotel: hotel.trim() || '—', nights },
    })
  }

  const choiceCard = (icon: React.ReactNode, title: string, sub: string, onClick: () => void) => (
    <button
      onClick={onClick}
      style={{
        backgroundColor: 'var(--surface)', borderRadius: 16, padding: '18px 20px',
        display: 'flex', alignItems: 'center', gap: 14,
        border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%',
      }}
    >
      <span style={{ color: 'var(--text-secondary)', display: 'flex', flexShrink: 0 }}>{icon}</span>
      <span>
        <span style={{ ...S.sans, display: 'block', fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 3 }}>{title}</span>
        <span style={{ ...S.sans, display: 'block', fontSize: 13, color: 'var(--text-secondary)' }}>{sub}</span>
      </span>
    </button>
  )

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        backgroundColor: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--background)',
          borderRadius: '24px 24px 0 0',
          width: '100%', maxWidth: 520,
          maxHeight: '88svh', overflowY: 'auto',
          padding: '24px 20px 32px',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
          animation: 'wt-fade-in 220ms ease both',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ ...S.serif, fontSize: 26, fontWeight: 400, color: 'var(--text-primary)', margin: 0 }}>New trip</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {mode === 'choice' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {choiceCard(<Mail size={18} />, 'Fetch from email', 'We find bookings in your inbox automatically.', () => setMode('email'))}
            {choiceCard(<PenLine size={18} />, 'Enter manually', 'Add destination, dates and booking details.', () => setMode('manual'))}
          </div>
        )}

        {mode === 'email' && (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            {!scanning && !found && (
              <>
                <Mail size={22} style={{ color: 'var(--text-tertiary)', marginBottom: 12 }} />
                <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 20px' }}>
                  We&apos;ll scan your inbox for flight and hotel confirmations.
                </p>
                <button
                  onClick={scanEmail}
                  className="wt-btn-primary"
                  style={{ ...S.sans, fontSize: 14, fontWeight: 600, padding: '14px 32px', borderRadius: 999 }}
                >
                  Scan inbox
                </button>
              </>
            )}
            {scanning && (
              <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', padding: '24px 0' }}>
                Scanning your inbox…
              </p>
            )}
            {found && (
              <div style={{ textAlign: 'left' }}>
                <p style={{ ...S.label, marginBottom: 10 }}>Found in your inbox</p>
                <div style={{ backgroundColor: 'var(--surface)', borderRadius: 16, padding: '16px 20px', marginBottom: 14 }}>
                  <p style={{ ...S.serif, fontSize: 22, margin: '0 0 4px', color: 'var(--text-primary)' }}>{EMAIL_TRIP.city}</p>
                  <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 8px' }}>
                    {formatTripDate(EMAIL_TRIP.from)} – {formatTripDate(EMAIL_TRIP.to)} · {EMAIL_TRIP.country}
                  </p>
                  <p style={{ ...S.sans, fontSize: 12, color: 'var(--text-tertiary)', margin: 0 }}>
                    {EMAIL_TRIP.flight.number} · {EMAIL_TRIP.flight.route} · ref {EMAIL_TRIP.flight.ref}
                  </p>
                </div>
                <button
                  onClick={() => onAdd(EMAIL_TRIP)}
                  className="wt-btn-primary"
                  style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '15px 24px', borderRadius: 999 }}
                >
                  Add this trip
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'manual' && (
          <form onSubmit={submitManual} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Destination</p>
                <input required value={city} onChange={e => setCity(e.target.value)} placeholder="Kyoto" style={inputStyle} />
              </div>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Country</p>
                <input required value={country} onChange={e => setCountry(e.target.value)} placeholder="Japan" style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>From</p>
                <input required type="date" value={from} onChange={e => setFrom(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>To</p>
                <input required type="date" value={to} onChange={e => setTo(e.target.value)} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Flight No.</p>
                <input value={flightNo} onChange={e => setFlightNo(e.target.value)} placeholder="NH 842" style={inputStyle} />
              </div>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Booking Ref</p>
                <input value={flightRef} onChange={e => setFlightRef(e.target.value)} placeholder="A8X2KQ" style={inputStyle} />
              </div>
            </div>
            <div>
              <p style={{ ...S.label, marginBottom: 6 }}>Baggage Allowance</p>
              <input value={baggage} onChange={e => setBaggage(e.target.value)} placeholder="1 × 23kg checked · 1 cabin bag" style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Hotel / Stay</p>
                <input value={hotel} onChange={e => setHotel(e.target.value)} placeholder="Machiya stay, Gion" style={inputStyle} />
              </div>
              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Stay Ref</p>
                <input value={hotelRef} onChange={e => setHotelRef(e.target.value)} placeholder="WT-8K4M2" style={inputStyle} />
              </div>
            </div>
            <button
              type="submit"
              className="wt-btn-primary"
              style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '16px 24px', borderRadius: 999, marginTop: 4 }}
            >
              Save trip
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
