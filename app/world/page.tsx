import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getVisitedCountries } from '@/lib/countryUtils'
import { getCountryPaths, MAP_WIDTH, MAP_HEIGHT } from '@/lib/worldMapPaths'
import { CITIES } from '@/lib/cities'
import { MapOverlays } from '@/components/MapOverlays'

export default async function WorldPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: checkIns } = await supabase
    .from('checkins')
    .select('city, country')

  const list = checkIns ?? []
  const visitedCountries = getVisitedCountries(list)
  const checkInCities = new Set(list.map(c => c.city.toLowerCase()))

  const countryPaths = getCountryPaths()

  const markers = CITIES
    .filter(c => checkInCities.has(c.name.toLowerCase()))
    .map(c => ({
      name: c.name,
      cx: (c.lng + 180) / 360 * MAP_WIDTH,
      cy: (90 - c.lat) / 180 * MAP_HEIGHT,
    }))

  return (
    <div style={{ position: 'relative', width: '100%', height: 'calc(100svh - 64px)', backgroundColor: 'var(--background)', overflow: 'hidden' }}>

      {/* Full-screen SVG map */}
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

        {markers.map((m, i) => (
          <g key={i}>
            <circle cx={m.cx} cy={m.cy} r={10} fill="var(--pill)" stroke="var(--background)" strokeWidth={1.5} />
            <text
              x={m.cx} y={m.cy + 3.5}
              textAnchor="middle"
              fontSize={7}
              fontWeight={700}
              fill="var(--text-primary)"
              fontFamily="system-ui, sans-serif"
              letterSpacing="0.04em"
            >
              {m.name.slice(0, 2).toUpperCase()}
            </text>
          </g>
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

      <MapOverlays />
    </div>
  )
}
