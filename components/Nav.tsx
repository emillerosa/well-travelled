'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/world',    label: 'Map'      },
  { href: '/trips',    label: 'Trips'    },
  { href: '/discover', label: 'Discover' },
  { href: '/profile',  label: 'Profile'  },
]

export function Nav() {
  const pathname = usePathname()
  if (pathname === '/login' || pathname.startsWith('/auth') || pathname.startsWith('/community')) return null

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      zIndex: 50,
      backgroundColor: 'var(--background)',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'stretch',
      height: 64,
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {TABS.map(({ href, label }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            className="wt-nav-tab"
            data-active={active.toString()}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 10,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              textDecoration: 'none',
            }}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
