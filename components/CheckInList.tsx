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
  if (diff < 3600) {
    const n = Math.floor(diff / 60)
    return `${n} ${n === 1 ? 'minute' : 'minutes'} ago`
  }
  if (diff < 86400) {
    const n = Math.floor(diff / 3600)
    return `${n} ${n === 1 ? 'hour' : 'hours'} ago`
  }
  if (diff < 86400 * 7) {
    const n = Math.floor(diff / 86400)
    return `${n} ${n === 1 ? 'day' : 'days'} ago`
  }
  if (diff < 86400 * 30) {
    const n = Math.floor(diff / 86400 / 7)
    return `${n} ${n === 1 ? 'week' : 'weeks'} ago`
  }
  if (diff < 86400 * 365) {
    const n = Math.floor(diff / 86400 / 30)
    return `${n} ${n === 1 ? 'month' : 'months'} ago`
  }
  const n = Math.floor(diff / 86400 / 365)
  return `${n} ${n === 1 ? 'year' : 'years'} ago`
}

export function CheckInList({ checkIns }: { checkIns: CheckIn[] }) {
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: space['2'] }}>
      {checkIns.map((c) => (
        <li
          key={c.id}
          className="wt-entry"
          style={{ padding: `${space.md} ${space.md}` }}
        >
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.cardTitle,
              fontWeight: 500,
              color: colors.textPrimary,
              margin: `0 0 ${space['1']}`,
              letterSpacing: '-0.01em',
            }}
          >
            {c.city}
          </p>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.caption,
              color: colors.textSecondary,
              margin: `0 0 ${space['2']}`,
            }}
          >
            {c.country}
          </p>
          <p
            style={{
              fontFamily: fonts.ui,
              fontSize: typography.meta,
              color: colors.textTertiary,
              margin: 0,
              letterSpacing: '0.02em',
            }}
          >
            {timeAgo(c.created_at)}
          </p>
        </li>
      ))}
    </ul>
  )
}
