'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Maximize2, Navigation, Plus, Minus, Moon, Sun, Lock, MapPin, X } from 'lucide-react'
import { CheckInModal } from './CheckInModal'

type Mode = 'me' | 'friends' | 'network'

const sans  = 'var(--font-inter), system-ui, sans-serif'
const serif = 'var(--font-playfair), Georgia, serif'

const btnStyle: React.CSSProperties = {
  width: 40, height: 40, borderRadius: 10,
  backgroundColor: 'var(--background)',
  border: '1px solid var(--border)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', color: 'var(--text-primary)',
  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
}

export function MapOverlays() {
  const [mode, setMode] = useState<Mode>('me')
  const [dark, setDark] = useState(false)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [networkOpen, setNetworkOpen] = useState(false)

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

  function pickMode(m: Mode) {
    if (m === 'network') { setNetworkOpen(true); return }
    setMode(m)
  }

  return (
    <>
      {/* ── Mode switcher — top center ── */}
      <div style={{
        position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', backgroundColor: 'var(--background)', borderRadius: 999,
        padding: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', border: '1px solid var(--border)',
      }}>
        {([
          { key: 'me',      label: 'Me'      },
          { key: 'friends', label: 'Friends' },
          { key: 'network', label: 'Network' },
        ] as { key: Mode; label: string }[]).map(({ key, label }) => {
          const active = mode === key
          const locked = key === 'network'
          return (
            <button
              key={key}
              onClick={() => pickMode(key)}
              style={{
                fontFamily: sans, fontSize: 12,
                fontWeight: active ? 600 : 400,
                padding: '6px 14px', borderRadius: 999, border: 'none', cursor: 'pointer',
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

      {/* ── Top-right controls: expand / locate / theme ── */}
      <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button style={btnStyle} aria-label="Fullscreen"><Maximize2 size={16} /></button>
        <button style={btnStyle} aria-label="My location"><Navigation size={16} /></button>
        <button style={btnStyle} onClick={toggleTheme} aria-label="Toggle dark mode">
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* ── Bottom-right zoom ── */}
      <div style={{ position: 'absolute', bottom: 32, right: 16, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <button style={{ ...btnStyle, borderRadius: '10px 10px 0 0', borderBottom: 'none' }} aria-label="Zoom in"><Plus size={18} /></button>
        <button style={{ ...btnStyle, borderRadius: '0 0 10px 10px' }} aria-label="Zoom out"><Minus size={18} /></button>
      </div>

      {/* ── Check in — floating bottom center ── */}
      <button
        onClick={() => setCheckInOpen(true)}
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

      {/* ── Network popup ── */}
      {networkOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            backgroundColor: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 20px', backdropFilter: 'blur(4px)',
          }}
          onClick={() => setNetworkOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: 'var(--background)',
              borderRadius: 24, width: '100%', maxWidth: 380,
              padding: '36px 28px 28px', textAlign: 'center',
              boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
              animation: 'wt-fade-in 200ms ease both',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setNetworkOpen(false)}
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
                <button
                  className="wt-btn-primary"
                  style={{ fontFamily: sans, width: '100%', fontSize: 14, fontWeight: 600, padding: '14px 24px', borderRadius: 999 }}
                >
                  Join community
                </button>
              </Link>
              <Link href="/community?step=code">
                <button
                  className="wt-btn-pill"
                  style={{ fontFamily: sans, width: '100%', fontSize: 14, fontWeight: 500, padding: '14px 24px', borderRadius: 999 }}
                >
                  Enter a code
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
