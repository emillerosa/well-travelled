import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getVisitedCountries } from '@/lib/countryUtils'
import { PLACES } from '@/lib/places'
import { MapOverlays } from '@/components/MapOverlays'

export default async function WorldPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: checkIns } = await supabase
    .from('checkins')
    .select('city, country, created_at')
    .order('created_at', { ascending: false })

  const list = checkIns ?? []
  const visitedCountries = Array.from(getVisitedCountries(list))

  // My pin: latest check-in city, resolved to coordinates
  const lastCity = list[0]?.city ?? null
  const lastPlace = lastCity
    ? PLACES.find(p => p.city.toLowerCase() === lastCity.toLowerCase()) ?? null
    : null
  const myLocation = lastPlace
    ? { lat: lastPlace.lat, lng: lastPlace.lng, city: lastPlace.city }
    : null

  const avatarUrl: string = user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? ''
  const emailInitial = (user.email ?? 'W')[0].toUpperCase()

  return (
    <div style={{ position: 'relative', width: '100%', height: 'calc(100svh - 64px)', backgroundColor: 'var(--background)', overflow: 'hidden' }}>
      <MapOverlays
        visitedCountries={visitedCountries}
        myLocation={myLocation}
        avatarUrl={avatarUrl}
        emailInitial={emailInitial}
      />
    </div>
  )
}
