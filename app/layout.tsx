import type { Metadata } from 'next'
import { Inter, Libre_Caslon_Text } from 'next/font/google'
import './globals.css'
import { fonts, colors } from '@/styles/tokens'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const caslon = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-caslon',
})

export const metadata: Metadata = {
  title: 'Well Travelled',
  description: 'Track the places you have been.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${caslon.variable}`}>
      <body
        style={{
          fontFamily: fonts.ui,
          color: colors.primary,
          backgroundColor: '#ffffff',
          minHeight: '100vh',
          margin: 0,
        }}
      >
        {children}
      </body>
    </html>
  )
}
