import { fonts, colors, typography, space } from '@/styles/tokens'

export default function PlacesPage() {
  return (
    <main
      className="wt-page"
      style={{
        maxWidth: 520,
        margin: '0 auto',
        padding: `${space.lg} ${space.md} ${space.xl}`,
        color: colors.textPrimary,
      }}
    >
      <h1
        style={{
          fontFamily: fonts.heading,
          fontSize: typography.h1,
          fontWeight: 400,
          margin: `0 0 ${space.md}`,
          lineHeight: 1.1,
          color: colors.textPrimary,
        }}
      >
        Places
      </h1>
      <p
        style={{
          fontFamily: fonts.ui,
          fontSize: typography.body,
          color: colors.textSecondary,
          lineHeight: 1.6,
          margin: `0 0 ${space['2']}`,
        }}
      >
        Every place you visit becomes a chapter.
      </p>
      <p
        style={{
          fontFamily: fonts.ui,
          fontSize: typography.caption,
          color: colors.textTertiary,
          lineHeight: 1.6,
          margin: 0,
        }}
      >
        Start your journey on the check-in page.
      </p>
    </main>
  )
}
