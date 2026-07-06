import { feature } from 'topojson-client'
import type { Topology, Objects, GeometryCollection } from 'topojson-specification'
import topoData from './countries-110m.json'

export const MAP_WIDTH = 960
export const MAP_HEIGHT = 500

function project(lon: number, lat: number): [number, number] {
  const x = (lon + 180) / 360 * MAP_WIDTH
  const y = (90 - lat) / 180 * MAP_HEIGHT
  return [x, y]
}

function ringToPath(ring: number[][]): string {
  return ring
    .map(([lon, lat], i) => {
      const [x, y] = project(lon, lat)
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ') + ' Z'
}

function geometryToPath(geometry: { type: string; coordinates: unknown }): string {
  if (geometry.type === 'Polygon') {
    return (geometry.coordinates as number[][][]).map(ringToPath).join(' ')
  }
  if (geometry.type === 'MultiPolygon') {
    return (geometry.coordinates as number[][][][])
      .flatMap((poly) => poly.map(ringToPath))
      .join(' ')
  }
  return ''
}

export type CountryPath = {
  name: string
  path: string
}

let _cache: CountryPath[] | null = null

export function getCountryPaths(): CountryPath[] {
  if (_cache) return _cache

  const topology = topoData as unknown as Topology<Objects<{ name: string }>>
  const countries = feature(
    topology,
    topology.objects.countries as GeometryCollection<{ name: string }>,
  )

  _cache = countries.features
    .filter((f) => f.properties?.name !== 'Antarctica')
    .map((f) => ({
      name: f.properties?.name ?? '',
      path: geometryToPath(f.geometry as { type: string; coordinates: unknown }),
    }))
    .filter((c) => c.path.length > 0)

  return _cache
}
