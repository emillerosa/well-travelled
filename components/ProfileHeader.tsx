'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MoreHorizontal, X } from 'lucide-react'

function InstagramIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

const S: Record<string, React.CSSProperties> = {
  sans:  { fontFamily: 'var(--font-inter), system-ui, sans-serif' },
  serif: { fontFamily: 'var(--font-caslon), Georgia, serif' },
  label: { fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--text-tertiary)', fontFamily: 'var(--font-inter), system-ui, sans-serif' },
}

function AvatarImage({ src, initial }: { src: string; initial: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return <span style={{ fontFamily: 'var(--font-caslon), Georgia, serif', fontSize: 32, color: 'var(--text-secondary)' }}>{initial}</span>
  }
  return (
    <img
      src={src}
      alt="Avatar"
      onError={() => setFailed(true)}
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  )
}

export type ProfileSettings = {
  firstName: string
  lastName: string
  bio: string
  instagram: string
}

const EMPTY: ProfileSettings = { firstName: '', lastName: '', bio: '', instagram: '' }

function loadSettings(): ProfileSettings {
  try {
    const raw = JSON.parse(localStorage.getItem('wt-profile') ?? '{}')
    return { ...EMPTY, ...raw }
  } catch {
    return EMPTY
  }
}

type Props = {
  fallbackName: string | null
  handle: string
  avatarUrl: string
  emailInitial: string
  currentCity: string | null
  currentCountry: string | null
  memberSince: string
}

export function ProfileHeader({ fallbackName, handle, avatarUrl, emailInitial, currentCity, currentCountry, memberSince }: Props) {
  const [settings, setSettings] = useState<ProfileSettings>(EMPTY)
  const [loaded, setLoaded] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [draft, setDraft] = useState<ProfileSettings>(EMPTY)
  const [langDraft, setLangDraft] = useState('')

  useEffect(() => {
    setSettings(loadSettings())
    setLoaded(true)
  }, [])

  function openSheet() {
    const s = loadSettings()
    setDraft(s)
    try {
      const langs = JSON.parse(localStorage.getItem('wt-languages') ?? '[]')
      setLangDraft(Array.isArray(langs) ? langs.join(', ') : '')
    } catch { setLangDraft('') }
    setSheetOpen(true)
  }

  function saveSheet() {
    localStorage.setItem('wt-profile', JSON.stringify(draft))
    const langs = langDraft.split(',').map(l => l.trim()).filter(Boolean)
    localStorage.setItem('wt-languages', JSON.stringify(langs))
    setSettings(draft)
    window.dispatchEvent(new Event('wt-profile-updated'))
    setSheetOpen(false)
  }

  const displayName = [settings.firstName, settings.lastName].filter(Boolean).join(' ') || fallbackName || 'Emille Rosa'
  const igHandle = settings.instagram.trim().replace(/^@/, '')

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--surface)',
    border: 'none', borderRadius: 8, width: '100%',
    padding: '13px 16px', fontSize: 15, color: 'var(--text-primary)',
    fontFamily: 'var(--font-inter), system-ui, sans-serif', outline: 'none',
  }

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

      {/* Settings — 3 dots, top right */}
      <button
        onClick={openSheet}
        aria-label="Settings"
        style={{
          position: 'absolute', top: -14, right: 0,
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--text-secondary)', padding: 8,
        }}
      >
        <MoreHorizontal size={20} />
      </button>

      {/* Avatar */}
      <div style={{
        width: 88, height: 88, borderRadius: '50%', overflow: 'hidden',
        backgroundColor: 'var(--pill)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 16, flexShrink: 0,
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
      }}>
        <AvatarImage src={avatarUrl || '/avatars/me.jpg'} initial={emailInitial} />
      </div>

      {/* Handle */}
      <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 6px' }}>{handle}</p>

      {/* Name — first & last */}
      {loaded && displayName && (
        <h1 style={{ ...S.serif, fontSize: 28, fontWeight: 400, margin: '0 0 8px', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
          {displayName}
        </h1>
      )}

      {/* Bio */}
      {loaded && (settings.bio ? (
        <p style={{ ...S.sans, fontSize: 14, color: 'var(--text-primary)', margin: '0 0 10px', lineHeight: 1.6, maxWidth: 340 }}>
          {settings.bio}
        </p>
      ) : (
        <button
          onClick={openSheet}
          style={{ ...S.sans, fontSize: 13, color: 'var(--text-tertiary)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, margin: '0 0 10px' }}
        >
          + Add a short bio
        </button>
      ))}

      {/* Instagram */}
      {loaded && (igHandle ? (
        <a
          href={`https://instagram.com/${igHandle}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...S.sans, fontSize: 14, color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'center', gap: 7, margin: '0 0 12px' }}
        >
          <InstagramIcon size={15} />
          @{igHandle}
        </a>
      ) : (
        <button
          onClick={openSheet}
          style={{ ...S.sans, fontSize: 13, color: 'var(--text-tertiary)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, margin: '0 0 12px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <InstagramIcon size={13} /> Add Instagram
        </button>
      ))}

      {/* Currently in */}
      {currentCity && (
        <p style={{ ...S.label, margin: '0 0 4px' }}>
          Currently in · {currentCity.toUpperCase()}, {currentCountry?.toUpperCase()}
        </p>
      )}
      <p style={{ ...S.sans, fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 24px' }}>
        Member since {memberSince}
      </p>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 36 }}>
        <Link href="/community">
          <button
            className="wt-btn-primary"
            style={{ ...S.sans, fontSize: 13, fontWeight: 600, padding: '10px 20px', borderRadius: 999 }}
          >
            Join Community
          </button>
        </Link>
        <button
          className="wt-btn-pill"
          style={{ ...S.sans, fontSize: 13, fontWeight: 500, padding: '10px 20px', borderRadius: 999 }}
        >
          Share profile
        </button>
      </div>

      {/* ── Settings sheet ── */}
      {sheetOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            backgroundColor: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
            backdropFilter: 'blur(4px)',
          }}
          onClick={() => setSheetOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--background)',
              borderRadius: '16px 16px 0 0',
              width: '100%', maxWidth: 520,
              maxHeight: '88svh', overflowY: 'auto',
              padding: '24px 20px 32px',
              boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
              animation: 'wt-fade-in 220ms ease both',
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ ...S.serif, fontSize: 26, fontWeight: 400, color: 'var(--text-primary)', margin: 0 }}>Settings</h2>
              <button onClick={() => setSheetOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <p style={{ ...S.label, marginBottom: 6 }}>First Name</p>
                  <input value={draft.firstName} onChange={e => setDraft({ ...draft, firstName: e.target.value })} placeholder="Emille" style={inputStyle} />
                </div>
                <div>
                  <p style={{ ...S.label, marginBottom: 6 }}>Last Name</p>
                  <input value={draft.lastName} onChange={e => setDraft({ ...draft, lastName: e.target.value })} placeholder="Rosa" style={inputStyle} />
                </div>
              </div>

              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Bio</p>
                <textarea
                  value={draft.bio}
                  onChange={e => setDraft({ ...draft, bio: e.target.value })}
                  rows={3}
                  maxLength={200}
                  placeholder="I'm usually up early at the gym, or by the water if it's nice out…"
                  style={{ ...inputStyle, lineHeight: 1.6 }}
                />
              </div>

              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Instagram</p>
                <input value={draft.instagram} onChange={e => setDraft({ ...draft, instagram: e.target.value })} placeholder="@yourhandle" style={inputStyle} />
              </div>

              <div>
                <p style={{ ...S.label, marginBottom: 6 }}>Languages</p>
                <input value={langDraft} onChange={e => setLangDraft(e.target.value)} placeholder="English, Portuguese, Spanish" style={inputStyle} />
              </div>

              <button
                onClick={saveSheet}
                className="wt-btn-primary"
                style={{ ...S.sans, width: '100%', fontSize: 15, fontWeight: 600, padding: '16px 24px', borderRadius: 999, marginTop: 4 }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
