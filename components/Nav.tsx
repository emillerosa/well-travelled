'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { fonts, colors, typography } from '@/styles/tokens'

const NAV_LINKS = [
  { href: '/profile', label: 'Profile' },
  { href: '/checkin', label: 'Check in' },
  { href: '/places', label: 'Places' },
]

export function Nav() {
  const pathname = usePathname()

  if (pathname === '/login' || pathname.startsWith('/auth')) return null

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        backgroundColor: colors.background,
        borderBottom: `1px solid ${colors.gray}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        height: 52,
      }}
    >
      <Link
        href="/profile"
        style={{
          fontFamily: fonts.ui,
          fontSize: typography.meta,
          color: colors.primary,
          textDecoration: 'none',
          opacity: 0.32,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
        }}
      >
        Well Travelled
      </Link>
      <div style={{ display: 'flex', gap: 28 }}>
        {NAV_LINKS.map(({ href, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              style={{
                fontFamily: fonts.ui,
                fontSize: typography.caption,
                color: colors.primary,
                textDecoration: 'none',
                opacity: active ? 1 : 0.38,
                letterSpacing: '0.01em',
              }}
            >
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
