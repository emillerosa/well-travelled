'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Camera, UserPlus, Search, LocateFixed, MapPin, Globe, Users } from 'lucide-react'
import { createCheckInAction } from '@/app/actions'
import { searchPlaces, nearestPlace, type Place } from '@/lib/places'

const S: Record<string, React.CSSProperties> = {
  sans:  { fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  serif: { fontFamily: 'var(--font-playfair), Georgia, serif' },
  label: { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--text-tertiary)', fontFamily: 'var(--font-inter), system-ui, sans-serif' },
}

type Props = { onClose: () => void }
type Audience = 'public' | 'close'

export function CheckInModal({ onClose }: Props) {
  const router = useRouter()
  const [query, setQuery]         = useState('')
  const [results, setResults]     = useState<Place[]>([])
  const [selected, setSelected]   = useState<Place | null>(null)
  const [locating, setLocating]   = useState(false)
  const [audience, setAudience]   = useState<Audience>('public')
  const [photo, setPhoto]         = useState<string | null>(null)
  const [friends, setFriends]     = useState<string[]>([])
  const [friendInput, setFriendInput] = useState('')
  const [pending, setPending]     = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [done, setDone]           = useState<Place | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleQuery(v: string) {
    setQuery(v)
    setSelected(null)
    setResults(searchPlaces(v))
  }

  function pick(p: Place) {
    setSelected(p)
    setQuery(`${p.city}, ${p.country}`)
    setResults([])
  }

  function useGps() {
    if (!navigator.geolocation) { setError('Location is not available on this device.'); return }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      pos => {
        pick(nearestPlace(pos.coords.latitude, pos.coords.longitude))
        setLocating(false)
      },
      () => {
        setError('Could not get your location — search instead.')
        setLocating(false)
      },
      { timeout: 8000 }
    )
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPhoto(reader.result as string)
    reader.readAsDataURL(file)
  }

  function addFriend() {
    const f = friendInput.trim().replace(/^@/, '')
    if (f && !friends.includes(f)) setFriends([...friends, f])
    setFriendInput('')
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selected) { setError('Search for a place or use your location.'); return }
    setPending(true)
    setError(null)
    const formData = new FormData()
    formData.set('city', selected.city)
    formData.set('country', selected.country)
    const res = await createCheckInAction(formData)
    setPending(false)
    if (!res.ok) { setError(res.error ?? 'Something went wrong.'); return }
    setDone(selected)
    router.refresh()
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--surface)',
    border: 'none', borderRadius: 12, width: '100%',
    padding: '14px 16px', fontSize: 15, color: 'var(--text-primary)',
    fontFamily: 'var(--font-inter), system-ui, sans-serif', outline: 'none',
  }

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ ...S.serif, fontSize: 26, fontWeight: 400, color: 'var(--text-primary)', margin: 0 }}>
            Check in
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }}>
            <X size={20} />
          </button>
        </div>

        {done ? (
          <div style={{ textAlign: 'center', padding: '28px 0 12px' }}>
            <p style={{ ...S.label, marginBottom: 12 }}>Added to your journey</p>
            <p style={{ ...S.serif, fontSize: 36, color: 'var(--text-primary)', margin: '0 0 4px', letterSpacing: '-0.01em' }}>
              {done.city}.
            </p>
            <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 28px' }}>{done.country}</p>
            <button
              onClick={onClose}
              className="wt-btn-primary"
              style={{ ...S.sans, padding: '14px 32px', borderRadius: 999, fontSize: 15, fontWeight: 600 }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* ── Location search — first thing ── */}
            <div style={{ position: 'relative' }}>
              <p style={{ ...S.label, marginBottom: 6 }}>Where are you?</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input
                    value={query}
                    onChange={e => handleQuery(e.target.value)}
                    placeholder="Search a place"
                    autoComplete="off"
                    style={{ ...inputStyle, paddingLeft: 38 }}
                  />
                  {selected && (
                    <MapPin size={15} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-primary)' }} />
                  )}
                </div>
                <button
                  type="button"
                  onClick={useGps}
                  aria-label="Use my location"
                  style={{
                    width: 47, flexShrink: 0, borderRadius: 12, border: 'none', cursor: 'pointer',
                    backgroundColor: 'var(--primary)', color: 'var(--primary-text)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: locating ? 0.5 : 1,
                  }}
                >
                  <LocateFixed size={17} />
                </button>
              </div>

              {/* Suggestions dropdown */}
              {results.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 55, zIndex: 10,
                  marginTop: 6, backgroundColor: 'var(--background)',
                  borderRadius: 14, border: '1px solid var(--border)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)', overflow: 'hidden',
                }}>
                  {results.map(p => (
                    <button
                      key={`${p.city}-${p.country}`}
                      type="button"
                      onClick={() => pick(p)}
                      className="wt-row"
                      style={{
                        display: 'block', width: '100%', textAlign: 'left',
                        padding: '11px 16px', border: 'none', background: 'none', cursor: 'pointer',
                      }}
                    >
                      <span style={{ ...S.sans, fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{p.city}</span>
                      <span style={{ ...S.sans, fontSize: 13, color: 'var(--text-tertiary)' }}> · {p.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── What's happening? + corner photo button ── */}
            <div style={{ position: 'relative' }}>
              <textarea
                name="note"
                rows={4}
                placeholder="What's happening?"
                style={{ ...inputStyle, lineHeight: 1.6, paddingBottom: 48 }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Add a photo"
                style={{
                  position: 'absolute', bottom: 10, right: 10,
                  width: 34, height: 34, borderRadius: 10,
                  border: 'none', cursor: 'pointer',
                  backgroundColor: photo ? 'var(--primary)' : 'var(--pill)',
                  color: photo ? 'var(--primary-text)' : 'var(--text-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {photo
                  ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <Camera size={15} />
                }
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
            </div>

            {/* ── Audience: public / close friends ── */}
            <div style={{ display: 'flex', backgroundColor: 'var(--pill)', borderRadius: 999, padding: 3 }}>
              {([
                { key: 'public', label: 'Public',        icon: <Globe size={12} /> },
                { key: 'close',  label: 'Close friends', icon: <Users size={12} /> },
              ] as { key: Audience; label: string; icon: React.ReactNode }[]).map(({ key, label, icon }) => {
                const active = audience === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAudience(key)}
                    style={{
                      ...S.sans, flex: 1, fontSize: 12, fontWeight: active ? 600 : 400,
                      padding: '8px 0', borderRadius: 999, border: 'none', cursor: 'pointer',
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

            {/* ── Friends ── */}
            <div>
              {friends.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  {friends.map(f => (
                    <span
                      key={f}
                      onClick={() => setFriends(friends.filter(x => x !== f))}
                      style={{
                        ...S.sans, fontSize: 12, fontWeight: 500,
                        padding: '5px 12px', borderRadius: 999,
                        backgroundColor: 'var(--pill)', color: 'var(--text-primary)',
                        cursor: 'pointer',
                      }}
                      title="Remove"
                    >
                      @{f} ×
                    </span>
                  ))}
                </div>
              )}
              <div style={{ position: 'relative' }}>
                <input
                  value={friendInput}
                  onChange={e => setFriendInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addFriend() } }}
                  placeholder="With friends — @handle, press enter"
                  style={{ ...inputStyle, paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={addFriend}
                  style={{
                    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-tertiary)', padding: 6,
                  }}
                  aria-label="Add friend"
                >
                  <UserPlus size={16} />
                </button>
              </div>
            </div>

            {error && (
              <p style={{ ...S.sans, fontSize: 13, color: '#C84E3D', margin: 0 }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={pending || locating}
              className="wt-btn-primary"
              style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '16px 24px', borderRadius: 999, marginTop: 4 }}
            >
              {pending ? 'Checking in…' : locating ? 'Locating…' : 'Check in'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
