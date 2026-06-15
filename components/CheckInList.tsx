import { fonts, colors } from '@/styles/tokens'

type CheckIn = {
  id: string
  city: string
  country: string
  created_at: string
}

export function CheckInList({ checkIns }: { checkIns: CheckIn[] }) {
  if (checkIns.length === 0) {
    return (
      <p style={{ fontFamily: fonts.ui, opacity: 0.5 }}>
        No check-ins yet. Add your first destination above.
      </p>
    )
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {checkIns.map((c) => (
        <li
          key={c.id}
          style={{
            borderBottom: `1px solid color-mix(in srgb, ${colors.primary} 10%, transparent)`,
            paddingBottom: 16,
          }}
        >
          <p style={{ fontFamily: fonts.ui, fontWeight: 500, margin: '0 0 4px', color: colors.primary }}>
            {c.city}, {c.country}
          </p>
          <p style={{ fontFamily: fonts.ui, fontSize: '0.8rem', margin: 0, opacity: 0.5 }}>
            {new Date(c.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </li>
      ))}
    </ul>
  )
}
