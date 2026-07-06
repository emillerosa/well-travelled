import { getCountryPaths, MAP_WIDTH, MAP_HEIGHT } from '@/lib/worldMapPaths'

type Props = {
  visitedCountries: Set<string>
  visitedColor?: string
  unvisitedColor?: string
  bgColor?: string
}

export function WorldMap({
  visitedCountries,
  visitedColor   = '#1C1C1D',
  unvisitedColor = '#E5E1D5',
  bgColor        = '#F3F1EA',
}: Props) {
  const countryPaths = getCountryPaths()

  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', height: 'auto', display: 'block', backgroundColor: bgColor }}
      aria-label="World map showing visited countries"
      role="img"
    >
      {countryPaths.map((country) => (
        <path
          key={country.name}
          d={country.path}
          fill={visitedCountries.has(country.name) ? visitedColor : unvisitedColor}
          stroke={bgColor}
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}
