'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Maximize2, Navigation, Plus, Minus, Moon, Sun, Lock, MapPin, X, UserPlus, UserLock } from 'lucide-react'
import { feature } from 'topojson-client'
import type { Topology, Objects, GeometryCollection } from 'topojson-specification'
import { CITIES } from '@/lib/cities'
import { CheckInModal } from './CheckInModal'

type Mode = 'me' | 'friends' | 'network'

const MAP_W = 960
const MAP_H = 500
const MIN_ZOOM = 1
const MAX_ZOOM = 14

const sans  = 'var(--font-inter), system-ui, sans-serif'
const serif = 'var(--font-caslon), Georgia, serif'

const btnStyle: React.CSSProperties = {
  width: 40, height: 40, borderRadius: 10,
  backgroundColor: 'var(--background)',
  border: '1px solid var(--border)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: 'var(--text-primary)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
}

export type Person = {
  id: string
  name: string
  username: string
  city: string
  country: string
  lat: number
  lng: number
  avatar: string
  nextTrip?: { city: string; dates: string }
  isPrivate?: boolean
}

const FRIENDS: Person[] = [
  { id: 'sofia', name: 'Sofia Marques',  username: '@sofia.mrq', city: 'Barcelona', country: 'Spain',   lat: 41.39, lng: 2.16,  avatar: 'https://i.pravatar.cc/96?img=47', nextTrip: { city: 'Kyoto',     dates: 'Jul 14 – 20' } },
  { id: 'marco', name: 'Marco Ferretti', username: '@marco.frt', city: 'Milan',     country: 'Italy',   lat: 45.46, lng: 9.19,  avatar: 'https://i.pravatar.cc/96?img=12', nextTrip: { city: 'Osaka',     dates: 'Jul 15 – 18' } },
  { id: 'emma',  name: 'Emma Laurent',   username: '@emma.lrt',  city: 'Paris',     country: 'France',  lat: 48.86, lng: 2.35,  avatar: 'https://i.pravatar.cc/96?img=31', nextTrip: { city: 'Kyoto',     dates: 'Jul 23 – 28' } },
  { id: 'lena',  name: 'Lena Hoffmann',  username: '@lena.hff',  city: 'Berlin',    country: 'Germany', lat: 52.52, lng: 13.4,  avatar: 'https://i.pravatar.cc/96?img=25', nextTrip: { city: 'Marrakech', dates: 'Sep 5 – 12'  } },
]

const NETWORK: Person[] = [
  { id: 'jules', name: 'Jules Renard', username: '@jules.rnd', city: 'Lisbon', country: 'Portugal', lat: 38.72, lng: -9.14,  avatar: 'https://i.pravatar.cc/96?img=53', nextTrip: { city: 'Kyoto', dates: 'Jul 13 – 19' } },
  { id: 'aya',   name: 'Aya Tanaka',   username: '@aya.tnk',   city: 'Tokyo',  country: 'Japan',    lat: 35.69, lng: 139.69, avatar: 'https://i.pravatar.cc/96?img=44', isPrivate: true },
]

// ── Projection + topojson → path (client-side twin of lib/worldMapPaths) ────
function project(lon: number, lat: number): [number, number] {
  return [(lon + 180) / 360 * MAP_W, (90 - lat) / 180 * MAP_H]
}
function ringToPath(ring: number[][]): string {
  return ring.map(([lon, lat], i) => {
    const [x, y] = project(lon, lat)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ') + ' Z'
}
function geometryToPath(geometry: { type: string; coordinates: unknown }): string {
  if (geometry.type === 'Polygon') return (geometry.coordinates as number[][][]).map(ringToPath).join(' ')
  if (geometry.type === 'MultiPolygon') return (geometry.coordinates as number[][][][]).flatMap(p => p.map(ringToPath)).join(' ')
  return ''
}

type CountryPath = { name: string; path: string }

type Props = {
  visitedCountries: string[]
  myLocation: { lat: number; lng: number; city: string } | null
  avatarUrl: string
  emailInitial: string
}

export function MapOverlays({ visitedCountries, myLocation, avatarUrl, emailInitial }: Props) {
  const [countries, setCountries] = useState<CountryPath[]>([])
  const [mode, setMode] = useState<Mode>('me')
  const [dark, setDark] = useState(false)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [networkPopup, setNetworkPopup] = useState(false)
  const [selected, setSelected] = useState<{ person: Person; variant: 'friend' | 'network' } | null>(null)
  const [followState, setFollowState] = useState<Record<string, 'follow' | 'requested' | 'following'>>({})
  const [networkUnlockedView, setNetworkUnlockedView] = useState(false)

  // ── Viewport: center + zoom ──
  const [view, setView] = useState({ cx: MAP_W / 2, cy: MAP_H / 2, zoom: 1 })
  const [size, setSize] = useState({ w: 0, h: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null)

  const visitedSet = useMemo(() => new Set(visitedCountries), [visitedCountries])

  // Load country shapes (same file the globe used)
  useEffect(() => {
    fetch('/countries-110m.json')
      .then(r => r.json())
      .then(topo => {
        const topology = topo as Topology<Objects<{ name: string }>>
        const fc = feature(topology, topology.objects.countries as GeometryCollection<{ name: string }>)
        setCountries(
          fc.features
            .filter(f => f.properties?.name !== 'Antarctica')
            .map(f => ({ name: f.properties?.name ?? '', path: geometryToPath(f.geometry as { type: string; coordinates: unknown }) }))
            .filter(c => c.path.length > 0)
        )
      })
  }, [])

  // Track container size
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Theme
  useEffect(() => {
    const saved = localStorage.getItem('wt-theme')
    if (saved === 'dark') {
      setDark(true)
      document.documentElement.dataset.theme = 'dark'
    }
  }, [])

  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : ''
    localStorage.setItem('wt-theme', next ? 'dark' : 'light')
  }

  // ── Viewport math (preserveAspectRatio slice) ──
  const vbW = MAP_W / view.zoom
  const vbH = MAP_H / view.zoom
  // pixels per viewBox unit under "slice"
  const pxPerUnit = size.w > 0 ? Math.max(size.w / vbW, size.h / vbH) : 2

  const clampCenter = useCallback((cx: number, cy: number, zoom: number) => {
    const halfW = MAP_W / zoom / 2
    const halfH = MAP_H / zoom / 2
    return {
      cx: Math.min(MAP_W - halfW, Math.max(halfW, cx)),
      cy: Math.min(MAP_H - halfH, Math.max(halfH, cy)),
    }
  }, [])

  const zoomAt = useCallback((factor: number, px?: number, py?: number) => {
    setView(v => {
      const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.zoom * factor))
      if (zoom === v.zoom) return v
      let { cx, cy } = v
      if (px !== undefined && py !== undefined && size.w > 0) {
        // Keep the map point under the cursor fixed
        const scaleOld = Math.max(size.w / (MAP_W / v.zoom), size.h / (MAP_H / v.zoom))
        const mapX = v.cx + (px - size.w / 2) / scaleOld
        const mapY = v.cy + (py - size.h / 2) / scaleOld
        const scaleNew = Math.max(size.w / (MAP_W / zoom), size.h / (MAP_H / zoom))
        cx = mapX - (px - size.w / 2) / scaleNew
        cy = mapY - (py - size.h / 2) / scaleNew
      }
      return { zoom, ...clampCenter(cx, cy, zoom) }
    })
  }, [size, clampCenter])

  function onWheel(e: React.WheelEvent) {
    const rect = containerRef.current?.getBoundingClientRect()
    zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - (rect?.left ?? 0), e.clientY - (rect?.top ?? 0))
  }

  function onPointerDown(e: React.PointerEvent) {
    dragRef.current = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy, moved: false }
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = dragRef.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true
    setView(v => ({ ...v, ...clampCenter(d.cx - dx / pxPerUnit, d.cy - dy / pxPerUnit, v.zoom) }))
  }
  function onPointerUp() { dragRef.current = null }

  function recenterOnMe() {
    if (!myLocation) return
    const [x, y] = project(myLocation.lng, myLocation.lat)
    setView(v => {
      const zoom = Math.max(v.zoom, 4)
      return { zoom, ...clampCenter(x, y, zoom) }
    })
  }

  function pickMode(m: Mode) {
    if (m === 'network' && !networkUnlockedView) { setNetworkPopup(true); return }
    setMode(m)
  }

  function follow(p: Person) {
    setFollowState(s => ({ ...s, [p.id]: p.isPrivate ? 'requested' : 'following' }))
  }

  const myAvatarSrc = avatarUrl || '/avatars/me.jpg'
  const pinPeople: Person[] =
    mode === 'friends' ? FRIENDS :
    mode === 'network' ? [...FRIENDS, ...NETWORK] : []

  // Progressive labels — more cities appear as you zoom in
  const visibleCities = useMemo(() => {
    if (view.zoom < 2)   return CITIES.filter(c => c.pop >= 15)
    if (view.zoom < 3.5) return CITIES.filter(c => c.pop >= 7)
    if (view.zoom < 5.5) return CITIES.filter(c => c.pop >= 3)
    return CITIES
  }, [view.zoom])

  const pinR = 15 / pxPerUnit   // constant on-screen size
  const labelSize = 11.5 / pxPerUnit

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', touchAction: 'none', cursor: dragRef.current ? 'grabbing' : 'grab' }}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      {/* ── Map ── */}
      <svg
        viewBox={`${view.cx - vbW / 2} ${view.cy - vbH / 2} ${vbW} ${vbH}`}
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <clipPath id="pin-clip"><circle cx="0" cy="0" r="13" /></clipPath>
        </defs>

        {/* Countries */}
        {countries.map(c => (
          <path
            key={c.name}
            d={c.path}
            fill={visitedSet.has(c.name) ? 'var(--map-visited)' : 'var(--map-land)'}
            stroke="var(--map-stroke)"
            strokeWidth={0.7 / view.zoom}
            strokeLinejoin="round"
          />
        ))}

        {/* City labels — minimalist lowercase, appear with zoom */}
        {view.zoom >= 1.6 && visibleCities.map(c => {
          const [x, y] = project(c.lng, c.lat)
          return (
            <text
              key={`${c.name}-${c.lat}`}
              x={x} y={y}
              textAnchor="middle"
              fontSize={labelSize}
              fontFamily={sans}
              fill="var(--text-tertiary)"
              letterSpacing={labelSize * 0.12}
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {c.name}
            </text>
          )
        })}

        {/* Friend / network pins */}
        {pinPeople.map(p => {
          const [x, y] = project(p.lng, p.lat)
          const variant = FRIENDS.some(f => f.id === p.id) ? 'friend' as const : 'network' as const
          return (
            <g
              key={p.id}
              transform={`translate(${x}, ${y}) scale(${pinR / 15})`}
              onClick={() => { if (!dragRef.current?.moved) setSelected({ person: p, variant }) }}
              style={{ cursor: 'pointer' }}
            >
              <circle r="15" fill="var(--background)" />
              <image href={p.avatar} x="-13" y="-13" width="26" height="26" clipPath="url(#pin-clip)" preserveAspectRatio="xMidYMid slice" />
              <circle r="14" fill="none" stroke="var(--background)" strokeWidth="2" />
            </g>
          )
        })}

        {/* My pin */}
        {myLocation && (() => {
          const [x, y] = project(myLocation.lng, myLocation.lat)
          return (
            <g transform={`translate(${x}, ${y}) scale(${pinR / 15})`}>
              <circle r="17" fill="var(--primary)" opacity="0.15" />
              <circle r="15" fill="var(--background)" />
              <MyPinImage src={myAvatarSrc} initial={emailInitial} />
              <circle r="14" fill="none" stroke="var(--primary)" strokeWidth="2" />
            </g>
          )
        })()}
      </svg>

      {/* ── Branding ── */}
      <div style={{
        position: 'absolute', top: 22, left: 20,
        fontFamily: serif, fontSize: 18, fontWeight: 400,
        color: 'var(--text-primary)', letterSpacing: '-0.01em',
        pointerEvents: 'none',
      }}>
        well travelled
      </div>

      {/* ── Mode switcher ── */}
      <div
        style={{
          position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', backgroundColor: 'var(--background)', borderRadius: 999,
          padding: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', border: '1px solid var(--border)',
        }}
        onPointerDown={e => e.stopPropagation()}
      >
        {([
          { key: 'me',      label: 'Me'      },
          { key: 'friends', label: 'Friends' },
          { key: 'network', label: 'Network' },
        ] as { key: Mode; label: string }[]).map(({ key, label }) => {
          const active = mode === key
          const locked = key === 'network' && !networkUnlockedView
          return (
            <button
              key={key}
              onClick={() => pickMode(key)}
              style={{
                fontFamily: sans, fontSize: 12,
                fontWeight: active ? 600 : 400,
                padding: '6px 14px', borderRadius: 6, border: 'none', cursor: 'pointer',
                backgroundColor: active ? 'var(--primary)' : 'transparent',
                color: active ? 'var(--primary-text)' : locked ? 'var(--text-tertiary)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: 5,
                transition: 'background-color 160ms ease, color 160ms ease',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
              {locked && <Lock size={10} />}
            </button>
          )
        })}
      </div>

      {mode === 'network' && (
        <div style={{
          position: 'absolute', top: 64, left: '50%', transform: 'translateX(-50%)',
          backgroundColor: 'var(--background)', border: '1px solid var(--border)',
          fontFamily: sans, fontSize: 12, color: 'var(--text-secondary)',
          padding: '7px 14px', borderRadius: 999, whiteSpace: 'nowrap',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          Network preview
          <Link href="/community" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Apply to join</Link>
        </div>
      )}

      {/* ── Top-right controls ── */}
      <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 8 }} onPointerDown={e => e.stopPropagation()}>
        <button style={btnStyle} aria-label="Reset view" onClick={() => setView({ cx: MAP_W / 2, cy: MAP_H / 2, zoom: 1 })}><Maximize2 size={16} /></button>
        <button style={btnStyle} aria-label="My location" onClick={recenterOnMe}><Navigation size={16} /></button>
        <button style={btnStyle} onClick={toggleTheme} aria-label="Toggle dark mode">
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* ── Zoom ── */}
      <div style={{ position: 'absolute', bottom: 32, right: 16, display: 'flex', flexDirection: 'column', gap: 2 }} onPointerDown={e => e.stopPropagation()}>
        <button style={{ ...btnStyle, borderRadius: '10px 10px 0 0', borderBottom: 'none' }} aria-label="Zoom in" onClick={() => zoomAt(1.5)}><Plus size={18} /></button>
        <button style={{ ...btnStyle, borderRadius: '0 0 10px 10px' }} aria-label="Zoom out" onClick={() => zoomAt(1 / 1.5)}><Minus size={18} /></button>
      </div>

      {/* ── Check in ── */}
      <button
        onClick={() => setCheckInOpen(true)}
        onPointerDown={e => e.stopPropagation()}
        className="wt-btn-primary"
        style={{
          position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          fontFamily: sans, fontSize: 14, fontWeight: 600,
          padding: '14px 28px', borderRadius: 999,
          display: 'flex', alignItems: 'center', gap: 8,
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
          whiteSpace: 'nowrap',
        }}
      >
        <MapPin size={15} />
        Check in
      </button>

      {checkInOpen && <CheckInModal onClose={() => setCheckInOpen(false)} />}

      {/* ── Mini profile ── */}
      {selected && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            backgroundColor: 'rgba(0,0,0,0.4)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            backdropFilter: 'blur(3px)',
          }}
          onClick={() => setSelected(null)}
          onPointerDown={e => e.stopPropagation()}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--background)',
              borderRadius: '16px 16px 0 0',
              width: '100%', maxWidth: 420,
              padding: '28px 24px 32px',
              boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
              animation: 'wt-fade-in 200ms ease both',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setSelected(null)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <img
              src={selected.person.avatar}
              alt={selected.person.name}
              style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', marginBottom: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.12)' }}
            />
            <p style={{ fontFamily: serif, fontSize: 22, color: 'var(--text-primary)', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
              {selected.person.name}
            </p>
            <p style={{ fontFamily: sans, fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 14px' }}>
              {selected.person.username}
              {selected.person.isPrivate && (
                <span style={{ marginLeft: 6, verticalAlign: 'middle', display: 'inline-flex' }}><UserLock size={12} /></span>
              )}
            </p>
            <p style={{ fontFamily: sans, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-tertiary)', margin: '0 0 6px' }}>
              Currently in · {selected.person.city.toUpperCase()}, {selected.person.country.toUpperCase()}
            </p>
            {selected.person.nextTrip && !selected.person.isPrivate && (
              <p style={{ fontFamily: sans, fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 20px' }}>
                Next trip to {selected.person.nextTrip.city} · {selected.person.nextTrip.dates}
              </p>
            )}
            {selected.person.isPrivate && (
              <p style={{ fontFamily: sans, fontSize: 13, color: 'var(--text-tertiary)', margin: '0 0 20px' }}>
                Trips visible to approved followers
              </p>
            )}

            {selected.variant === 'friend' ? (
              <button
                className="wt-btn-primary"
                style={{ fontFamily: sans, width: '100%', fontSize: 14, fontWeight: 600, padding: '14px 24px', borderRadius: 999 }}
              >
                Full profile
              </button>
            ) : (
              <button
                onClick={() => follow(selected.person)}
                className={followState[selected.person.id] ? 'wt-btn-pill' : 'wt-btn-primary'}
                disabled={followState[selected.person.id] === 'requested'}
                style={{
                  fontFamily: sans, width: '100%', fontSize: 14, fontWeight: 600,
                  padding: '14px 24px', borderRadius: 999,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  opacity: followState[selected.person.id] === 'requested' ? 0.6 : 1,
                }}
              >
                <UserPlus size={14} />
                {followState[selected.person.id] === 'following' ? 'Following'
                  : followState[selected.person.id] === 'requested' ? 'Requested'
                  : selected.person.isPrivate ? 'Request' : 'Follow'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Network popup ── */}
      {networkPopup && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            backgroundColor: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 20px', backdropFilter: 'blur(4px)',
          }}
          onClick={() => setNetworkPopup(false)}
          onPointerDown={e => e.stopPropagation()}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--background)',
              borderRadius: 16, width: '100%', maxWidth: 380,
              padding: '36px 28px 28px', textAlign: 'center',
              boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
              animation: 'wt-fade-in 200ms ease both',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setNetworkPopup(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <Lock size={20} style={{ color: 'var(--text-tertiary)', marginBottom: 14 }} />
            <p style={{ fontFamily: serif, fontSize: 24, color: 'var(--text-primary)', margin: '0 0 8px', lineHeight: 1.25, letterSpacing: '-0.01em' }}>
              A curated circle<br />of travellers
            </p>
            <p style={{ fontFamily: sans, fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 28px' }}>
              Apply to join.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link href="/community">
                <button className="wt-btn-primary" style={{ fontFamily: sans, width: '100%', fontSize: 14, fontWeight: 600, padding: '14px 24px', borderRadius: 999 }}>
                  Join community
                </button>
              </Link>
              <Link href="/community?step=code">
                <button className="wt-btn-pill" style={{ fontFamily: sans, width: '100%', fontSize: 14, fontWeight: 500, padding: '14px 24px', borderRadius: 999 }}>
                  Enter a code
                </button>
              </Link>
              <button
                onClick={() => { setNetworkPopup(false); setNetworkUnlockedView(true); setMode('network') }}
                style={{ fontFamily: sans, fontSize: 12, color: 'var(--text-tertiary)', background: 'none', border: 'none', cursor: 'pointer', padding: '8px 0 0' }}
              >
                Preview the network map
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function MyPinImage({ src, initial }: { src: string; initial: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <>
        <circle r="13" fill="var(--primary)" />
        <text y="4.5" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--primary-text)" fontFamily="system-ui, sans-serif">
          {initial}
        </text>
      </>
    )
  }
  return (
    <image
      href={src}
      x="-13" y="-13" width="26" height="26"
      clipPath="url(#pin-clip)"
      preserveAspectRatio="xMidYMid slice"
      onError={() => setFailed(true)}
    />
  )
}
