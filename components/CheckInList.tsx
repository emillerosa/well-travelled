import { fonts, colors, typography, space } from '@/styles/tokens'

type CheckIn = {
  id: string
  city: string
  country: string
  created_at: string
}

function timeAgo(dateString: string): string {
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400 / 7)}w ago`
  if (diff < 86400 * 365) return `${Math.floor(diff / 86400 / 30)}mo ago`
  return `${Math.floor(diff / 86400 / 365)}y ago`
}

export function CheckInList({ checkIns }: { checkIns: CheckIn[] }) {
  if (checkIns.length === 0) {
    return (
      <p
        style={{
          fontFamily: fonts.ui,
          fontSize: typography.body,
          opacity: 0.38,
          lineHeight: 1.6,
          margin: 0,
        }}
      >
        Nowhere yet.
      </p>
    )
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {checkIns.map((c, i) => (
        <li
          key={c.id}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            padding: `${space.md} 0`,
            borderBottom: i < checkIns.length - 1 ? `1px solid ${colors.gray}` : 'none',
          }}
        >
          <span
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.body,
              fontWeight: 500,
              color: colors.primary,
            }}
          >
            {c.city} — {c.country}
          </span>
          <span
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.meta,
              opacity: 0.38,
              letterSpacing: '0.03em',
              flexShrink: 0,
              marginLeft: 16,
            }}
          >
            {timeAgo(c.created_at)}
          </span>
        </li>
      ))}
    </ul>
  )
}
