import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getVisitedCountries } from '@/lib/countryUtils'
import { getCountryPaths, MAP_WIDTH, MAP_HEIGHT } from '@/lib/worldMapPaths'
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
  const visitedCountries = getVisitedCountries(list)
  const countryPaths = getCountryPaths()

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

      {/* Base map — countries only; pins live in the client overlay */}
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      >
        {countryPaths.map((country) => (
          <path
            key={country.name}
            d={country.path}
            fill={visitedCountries.has(country.name) ? 'var(--map-visited)' : 'var(--map-land)'}
            stroke="var(--map-stroke)"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
        ))}
      </svg>

      {/* Top-left branding */}
      <div style={{
        position: 'absolute', top: 22, left: 20,
        fontFamily: 'var(--font-playfair), Georgia, serif',
        fontSize: 18, fontWeight: 400,
        color: 'var(--text-primary)',
        letterSpacing: '-0.01em',
      }}>
        well travelled
      </div>

      <MapOverlays myLocation={myLocation} avatarUrl={avatarUrl} emailInitial={emailInitial} />
    </div>
  )
}
