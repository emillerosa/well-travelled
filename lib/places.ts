export type Place = { city: string; country: string; lat: number; lng: number }

export const PLACES: Place[] = [
  { city: 'London', country: 'United Kingdom', lat: 51.51, lng: -0.13 },
  { city: 'Paris', country: 'France', lat: 48.86, lng: 2.35 },
  { city: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.4 },
  { city: 'Madrid', country: 'Spain', lat: 40.42, lng: -3.7 },
  { city: 'Rome', country: 'Italy', lat: 41.9, lng: 12.5 },
  { city: 'Amsterdam', country: 'Netherlands', lat: 52.37, lng: 4.9 },
  { city: 'Brussels', country: 'Belgium', lat: 50.85, lng: 4.35 },
  { city: 'Vienna', country: 'Austria', lat: 48.21, lng: 16.37 },
  { city: 'Stockholm', country: 'Sweden', lat: 59.33, lng: 18.07 },
  { city: 'Oslo', country: 'Norway', lat: 59.91, lng: 10.75 },
  { city: 'Copenhagen', country: 'Denmark', lat: 55.68, lng: 12.57 },
  { city: 'Helsinki', country: 'Finland', lat: 60.17, lng: 24.94 },
  { city: 'Zurich', country: 'Switzerland', lat: 47.38, lng: 8.54 },
  { city: 'Geneva', country: 'Switzerland', lat: 46.2, lng: 6.14 },
  { city: 'Lisbon', country: 'Portugal', lat: 38.72, lng: -9.14 },
  { city: 'Porto', country: 'Portugal', lat: 41.15, lng: -8.61 },
  { city: 'Sintra', country: 'Portugal', lat: 38.8, lng: -9.38 },
  { city: 'Athens', country: 'Greece', lat: 37.98, lng: 23.73 },
  { city: 'Santorini', country: 'Greece', lat: 36.39, lng: 25.46 },
  { city: 'Prague', country: 'Czechia', lat: 50.08, lng: 14.44 },
  { city: 'Warsaw', country: 'Poland', lat: 52.23, lng: 21.01 },
  { city: 'Budapest', country: 'Hungary', lat: 47.5, lng: 19.04 },
  { city: 'Bucharest', country: 'Romania', lat: 44.43, lng: 26.1 },
  { city: 'Hamburg', country: 'Germany', lat: 53.55, lng: 10.0 },
  { city: 'Munich', country: 'Germany', lat: 48.14, lng: 11.58 },
  { city: 'Frankfurt', country: 'Germany', lat: 50.11, lng: 8.68 },
  { city: 'Milan', country: 'Italy', lat: 45.46, lng: 9.19 },
  { city: 'Florence', country: 'Italy', lat: 43.77, lng: 11.26 },
  { city: 'Venice', country: 'Italy', lat: 45.44, lng: 12.32 },
  { city: 'Naples', country: 'Italy', lat: 40.85, lng: 14.27 },
  { city: 'Barcelona', country: 'Spain', lat: 41.39, lng: 2.16 },
  { city: 'Valencia', country: 'Spain', lat: 39.47, lng: -0.38 },
  { city: 'Granada', country: 'Spain', lat: 37.18, lng: -3.6 },
  { city: 'Seville', country: 'Spain', lat: 37.39, lng: -5.99 },
  { city: 'Bilbao', country: 'Spain', lat: 43.26, lng: -2.93 },
  { city: 'Dublin', country: 'Ireland', lat: 53.33, lng: -6.25 },
  { city: 'Edinburgh', country: 'United Kingdom', lat: 55.95, lng: -3.19 },
  { city: 'Manchester', country: 'United Kingdom', lat: 53.48, lng: -2.24 },
  { city: 'Nice', country: 'France', lat: 43.7, lng: 7.27 },
  { city: 'Marseille', country: 'France', lat: 43.3, lng: 5.37 },
  { city: 'Lyon', country: 'France', lat: 45.75, lng: 4.85 },
  { city: 'Biarritz', country: 'France', lat: 43.48, lng: -1.56 },
  { city: 'Kyiv', country: 'Ukraine', lat: 50.45, lng: 30.52 },
  { city: 'Sofia', country: 'Bulgaria', lat: 42.7, lng: 23.32 },
  { city: 'Zagreb', country: 'Croatia', lat: 45.81, lng: 15.98 },
  { city: 'Dubrovnik', country: 'Croatia', lat: 42.65, lng: 18.09 },
  { city: 'Belgrade', country: 'Serbia', lat: 44.82, lng: 20.46 },
  { city: 'Reykjavik', country: 'Iceland', lat: 64.15, lng: -21.94 },
  { city: 'New York', country: 'United States', lat: 40.71, lng: -74.01 },
  { city: 'Los Angeles', country: 'United States', lat: 34.05, lng: -118.24 },
  { city: 'Chicago', country: 'United States', lat: 41.88, lng: -87.63 },
  { city: 'Houston', country: 'United States', lat: 29.76, lng: -95.37 },
  { city: 'Miami', country: 'United States', lat: 25.77, lng: -80.19 },
  { city: 'San Francisco', country: 'United States', lat: 37.77, lng: -122.42 },
  { city: 'Seattle', country: 'United States', lat: 47.61, lng: -122.33 },
  { city: 'Boston', country: 'United States', lat: 42.36, lng: -71.06 },
  { city: 'Washington', country: 'United States', lat: 38.91, lng: -77.04 },
  { city: 'New Orleans', country: 'United States', lat: 29.95, lng: -90.07 },
  { city: 'Toronto', country: 'Canada', lat: 43.65, lng: -79.38 },
  { city: 'Montreal', country: 'Canada', lat: 45.5, lng: -73.57 },
  { city: 'Vancouver', country: 'Canada', lat: 49.25, lng: -123.12 },
  { city: 'Mexico City', country: 'Mexico', lat: 19.43, lng: -99.13 },
  { city: 'Oaxaca', country: 'Mexico', lat: 17.07, lng: -96.72 },
  { city: 'Tulum', country: 'Mexico', lat: 20.21, lng: -87.46 },
  { city: 'Lima', country: 'Peru', lat: -12.05, lng: -77.04 },
  { city: 'Cusco', country: 'Peru', lat: -13.53, lng: -71.97 },
  { city: 'Bogotá', country: 'Colombia', lat: 4.71, lng: -74.07 },
  { city: 'Cartagena', country: 'Colombia', lat: 10.39, lng: -75.51 },
  { city: 'Santiago', country: 'Chile', lat: -33.45, lng: -70.67 },
  { city: 'Buenos Aires', country: 'Argentina', lat: -34.6, lng: -58.38 },
  { city: 'São Paulo', country: 'Brazil', lat: -23.55, lng: -46.63 },
  { city: 'Rio de Janeiro', country: 'Brazil', lat: -22.91, lng: -43.17 },
  { city: 'Havana', country: 'Cuba', lat: 23.13, lng: -82.38 },
  { city: 'Tokyo', country: 'Japan', lat: 35.69, lng: 139.69 },
  { city: 'Kyoto', country: 'Japan', lat: 35.01, lng: 135.77 },
  { city: 'Osaka', country: 'Japan', lat: 34.69, lng: 135.5 },
  { city: 'Seoul', country: 'South Korea', lat: 37.57, lng: 126.98 },
  { city: 'Beijing', country: 'China', lat: 39.9, lng: 116.41 },
  { city: 'Shanghai', country: 'China', lat: 31.23, lng: 121.47 },
  { city: 'Hong Kong', country: 'China', lat: 22.32, lng: 114.17 },
  { city: 'Singapore', country: 'Singapore', lat: 1.35, lng: 103.82 },
  { city: 'Bangkok', country: 'Thailand', lat: 13.75, lng: 100.52 },
  { city: 'Chiang Mai', country: 'Thailand', lat: 18.79, lng: 98.98 },
  { city: 'Jakarta', country: 'Indonesia', lat: -6.21, lng: 106.85 },
  { city: 'Bali', country: 'Indonesia', lat: -8.41, lng: 115.19 },
  { city: 'Manila', country: 'Philippines', lat: 14.6, lng: 120.98 },
  { city: 'Taipei', country: 'Taiwan', lat: 25.05, lng: 121.53 },
  { city: 'Kuala Lumpur', country: 'Malaysia', lat: 3.15, lng: 101.69 },
  { city: 'Ho Chi Minh City', country: 'Vietnam', lat: 10.82, lng: 106.63 },
  { city: 'Hanoi', country: 'Vietnam', lat: 21.03, lng: 105.84 },
  { city: 'Mumbai', country: 'India', lat: 19.08, lng: 72.88 },
  { city: 'Delhi', country: 'India', lat: 28.67, lng: 77.22 },
  { city: 'Jaipur', country: 'India', lat: 26.92, lng: 75.79 },
  { city: 'Colombo', country: 'Sri Lanka', lat: 6.93, lng: 79.85 },
  { city: 'Kathmandu', country: 'Nepal', lat: 27.71, lng: 85.31 },
  { city: 'Istanbul', country: 'Turkey', lat: 41.01, lng: 28.95 },
  { city: 'Cappadocia', country: 'Turkey', lat: 38.64, lng: 34.83 },
  { city: 'Dubai', country: 'United Arab Emirates', lat: 25.2, lng: 55.27 },
  { city: 'Abu Dhabi', country: 'United Arab Emirates', lat: 24.47, lng: 54.37 },
  { city: 'Doha', country: 'Qatar', lat: 25.29, lng: 51.53 },
  { city: 'Tel Aviv', country: 'Israel', lat: 32.08, lng: 34.78 },
  { city: 'Amman', country: 'Jordan', lat: 31.95, lng: 35.93 },
  { city: 'Beirut', country: 'Lebanon', lat: 33.89, lng: 35.5 },
  { city: 'Cairo', country: 'Egypt', lat: 30.06, lng: 31.25 },
  { city: 'Marrakech', country: 'Morocco', lat: 31.63, lng: -8.0 },
  { city: 'Casablanca', country: 'Morocco', lat: 33.59, lng: -7.62 },
  { city: 'Fes', country: 'Morocco', lat: 34.03, lng: -5.0 },
  { city: 'Tunis', country: 'Tunisia', lat: 36.82, lng: 10.17 },
  { city: 'Lagos', country: 'Nigeria', lat: 6.46, lng: 3.38 },
  { city: 'Nairobi', country: 'Kenya', lat: -1.29, lng: 36.82 },
  { city: 'Cape Town', country: 'South Africa', lat: -33.93, lng: 18.42 },
  { city: 'Johannesburg', country: 'South Africa', lat: -26.2, lng: 28.04 },
  { city: 'Zanzibar', country: 'Tanzania', lat: -6.16, lng: 39.2 },
  { city: 'Sydney', country: 'Australia', lat: -33.87, lng: 151.21 },
  { city: 'Melbourne', country: 'Australia', lat: -37.81, lng: 144.96 },
  { city: 'Brisbane', country: 'Australia', lat: -27.47, lng: 153.02 },
  { city: 'Perth', country: 'Australia', lat: -31.95, lng: 115.86 },
  { city: 'Auckland', country: 'New Zealand', lat: -36.87, lng: 174.77 },
  { city: 'Queenstown', country: 'New Zealand', lat: -45.03, lng: 168.66 },
  { city: 'Moscow', country: 'Russia', lat: 55.75, lng: 37.62 },
  { city: 'Saint Petersburg', country: 'Russia', lat: 59.95, lng: 30.32 },
  { city: 'Tbilisi', country: 'Georgia', lat: 41.69, lng: 44.83 },
  { city: 'Yerevan', country: 'Armenia', lat: 40.18, lng: 44.51 },
  { city: 'Baku', country: 'Azerbaijan', lat: 40.41, lng: 49.87 },
  { city: 'Almaty', country: 'Kazakhstan', lat: 43.26, lng: 76.95 },
  { city: 'Tashkent', country: 'Uzbekistan', lat: 41.3, lng: 69.27 },
]

export function searchPlaces(query: string, limit = 6): Place[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const starts = PLACES.filter(p => p.city.toLowerCase().startsWith(q))
  const contains = PLACES.filter(p =>
    !p.city.toLowerCase().startsWith(q) &&
    (p.city.toLowerCase().includes(q) || p.country.toLowerCase().includes(q))
  )
  return [...starts, ...contains].slice(0, limit)
}

function haversineMiles(a: Place, b: Place): number {
  const R = 3958.8
  const dLat = (b.lat - a.lat) * Math.PI / 180
  const dLng = (b.lng - a.lng) * Math.PI / 180
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

// Total miles across a chronological list of visited city names (unknown cities skipped)
export function totalMiles(cityNames: string[]): number {
  const stops = cityNames
    .map(n => PLACES.find(p => p.city.toLowerCase() === n.toLowerCase()))
    .filter((p): p is Place => Boolean(p))
  let sum = 0
  for (let i = 1; i < stops.length; i++) sum += haversineMiles(stops[i - 1], stops[i])
  return Math.round(sum)
}

export function nearestPlace(lat: number, lng: number): Place {
  let best = PLACES[0]
  let bestD = Infinity
  for (const p of PLACES) {
    const dLat = (p.lat - lat) * Math.PI / 180
    const dLng = (p.lng - lng) * Math.PI / 180
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat * Math.PI / 180) * Math.cos(p.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2
    const d = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    if (d < bestD) { bestD = d; best = p }
  }
  return best
}
