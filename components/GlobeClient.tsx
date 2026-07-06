'use client'
import dynamic from 'next/dynamic'

const GlobeView = dynamic(() => import('./GlobeView'), {
  ssr: false,
  loading: () => (
    <div style={{ width: '100%', height: 'calc(100vh - 64px)', backgroundColor: '#EDEBE3' }} />
  ),
})

type Props = {
  visitedCountries: string[]
  avatarUrl: string
  emailInitial: string
}

export function GlobeClient({ visitedCountries, avatarUrl, emailInitial }: Props) {
  return <GlobeView visitedCountries={visitedCountries} avatarUrl={avatarUrl} emailInitial={emailInitial} />
}
