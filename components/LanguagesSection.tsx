'use client'
import { useEffect, useState } from 'react'

const sans = 'var(--font-inter), system-ui, sans-serif'

function load(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem('wt-languages') ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function LanguagesSection() {
  const [languages, setLanguages] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLanguages(load())
    setLoaded(true)
    const refresh = () => setLanguages(load())
    window.addEventListener('wt-profile-updated', refresh)
    return () => window.removeEventListener('wt-profile-updated', refresh)
  }, [])

  if (!loaded) return null

  return (
    <div>
      <p style={{
        fontFamily: sans, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase',
        color: 'var(--text-tertiary)', margin: '0 0 12px',
      }}>
        Languages
      </p>

      {languages.length === 0 ? (
        <p style={{ fontFamily: sans, fontSize: 13, color: 'var(--text-tertiary)', margin: 0 }}>
          Add languages in settings.
        </p>
      ) : (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {languages.map(lang => (
            <span
              key={lang}
              style={{
                fontFamily: sans, fontSize: 14, fontWeight: 500,
                padding: '8px 18px', borderRadius: 999,
                backgroundColor: 'var(--pill)', color: 'var(--text-primary)',
              }}
            >
              {lang}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
