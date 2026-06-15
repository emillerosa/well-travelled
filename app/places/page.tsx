import { fonts, colors, typography, space } from '@/styles/tokens'

export default function PlacesPage() {
  return (
    <main
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: `${space.xl} ${space.md}`,
        color: colors.primary,
      }}
    >
      <h1
        style={{
          fontFamily: fonts.heading,
          fontSize: typography.h1,
          fontWeight: 400,
          margin: `0 0 ${space.md}`,
          lineHeight: 1.1,
        }}
      >
        Places
      </h1>
      <p
        style={{
          fontFamily: fonts.ui,
          fontSize: typography.body,
          opacity: 0.38,
          lineHeight: 1.6,
          margin: 0,
        }}
      >
        Your travels will appear here.
      </p>
    </main>
  )
}
