'use client'
import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import { feature } from 'topojson-client'
import type { Topology, Objects } from 'topojson-specification'
import { CITIES } from '@/lib/cities'
import { fonts, colors, typography } from '@/styles/tokens'

const OCEAN        = '#EDEBE3'
const LAND         = '#C8C5BB'
const LAND_VISITED = '#1A1A2E'
const STROKE       = '#EDEBE3'  // dissolve borders into ocean

type GeoFeature   = { type: string; geometry: object; properties: { name: string } }
type LocationPoint = { lat: number; lng: number }

type Props = {
  visitedCountries: string[]
  avatarUrl: string
  emailInitial: string
}

export default function GlobeView({ visitedCountries, avatarUrl, emailInitial }: Props) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined)
  const [countries, setCountries]   = useState<GeoFeature[]>([])
  const [location, setLocation]     = useState<LocationPoint | null>(null)
  const [locationDenied, setLocationDenied] = useState(false)
  const [ready, setReady]           = useState(false)  // gate for globe mount

  // Capture dimensions once — prevents re-renders that cause canvas flicker
  const [size] = useState<{ width: number; height: number }>(() =>
    typeof window === 'undefined'
      ? { width: 0, height: 0 }
      : { width: window.innerWidth, height: window.innerHeight - 64 }
  )

  const visitedSet = useMemo(() => new Set(visitedCountries), [visitedCountries])

  // Warm ocean texture via canvas — only way to reliably colour the sphere
  const globeTexture = useMemo(() => {
    if (typeof window === 'undefined') return ''
    const c = document.createElement('canvas')
    c.width = 2; c.height = 2
    const ctx = c.getContext('2d')!
    ctx.fillStyle = OCEAN
    ctx.fillRect(0, 0, 2, 2)
    return c.toDataURL('image/png')
  }, [])

  // Load GeoJSON, then flip ready flag — Globe only mounts ONCE with data
  useEffect(() => {
    fetch('/countries-110m.json')
      .then(r => r.json())
      .then(topo => {
        const topology = topo as Topology<Objects<{ name: string }>>
        const fc = feature(topology, topology.objects.countries as Parameters<typeof feature>[1])
        setCountries(((fc as unknown) as { features: GeoFeature[] }).features)
        setReady(true)
      })
  }, [])

  // Geolocation
  useEffect(() => {
    if (!navigator.geolocation) { setLocationDenied(true); return }
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      ()  => setLocationDenied(true),
      { timeout: 8000 }
    )
  }, [])

  // Avatar pin element — built once per location change
  const avatarEl = useMemo(() => {
    if (!location || typeof document === 'undefined') return null
    const size = 44
    const el = document.createElement('div')
    el.style.cssText = `
      width: ${size}px; height: ${size}px;
      border-radius: 50%;
      overflow: hidden;
      border: 2.5px solid #ffffff;
      box-shadow: 0 2px 12px rgba(0,0,0,0.22);
      background-color: #1A1A2E;
      display: flex; align-items: center; justify-content: center;
      cursor: default;
      flex-shrink: 0;
    `
    if (avatarUrl) {
      const img = document.createElement('img')
      img.src = avatarUrl
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;'
      img.onerror = () => { img.style.display = 'none'; el.appendChild(initial) }
      el.appendChild(img)
    }
    // Initials fallback (also appended as fallback above)
    const initial = document.createElement('span')
    initial.textContent = emailInitial
    initial.style.cssText = `
      color: #F5F3EE; font-family: ${fonts.ui};
      font-size: 16px; font-weight: 600; line-height: 1;
      ${avatarUrl ? 'display:none;' : ''}
    `
    el.appendChild(initial)
    return el
  }, [location, avatarUrl, emailInitial])

  // Controls on ready
  const handleGlobeReady = useCallback(() => {
    const g = globeRef.current
    if (!g) return
    const ctrl = g.controls()
    ctrl.autoRotate      = true
    ctrl.autoRotateSpeed = 0.3
    ctrl.enableDamping   = true
    ctrl.dampingFactor   = 0.07
    ctrl.minDistance     = 110
    ctrl.maxDistance     = 900
  }, [])

  // Stable accessors — new functions on every render would re-process Three.js data
  const getGeometry   = useCallback((d: object) => (d as GeoFeature).geometry as never, [])
  const getCapColor   = useCallback((d: object) =>
    visitedSet.has((d as GeoFeature).properties.name) ? LAND_VISITED : LAND,
  [visitedSet])
  const getSideColor  = useCallback((d: object) =>
    visitedSet.has((d as GeoFeature).properties.name) ? 'rgba(26,26,46,0.35)' : 'rgba(0,0,0,0)',
  [visitedSet])
  const getAltitude   = useCallback((d: object) =>
    visitedSet.has((d as GeoFeature).properties.name) ? 0.008 : 0.001,
  [visitedSet])
  const getRingColor  = useCallback(() => (t: number) => `rgba(26,26,46,${Math.max(0, 0.6 - t * 0.6)})`, [])
  const getHtmlEl     = useCallback(() => avatarEl ?? document.createElement('div'), [avatarEl])
  const getLat        = useCallback((d: object) => (d as LocationPoint).lat, [])
  const getLng        = useCallback((d: object) => (d as LocationPoint).lng, [])
  const getLabelColor = useCallback(() => '#8A8880', [])
  const getLabelSize  = useCallback((d: object) => {
    const city = d as { pop: number }
    if (city.pop >= 10) return 0.55
    if (city.pop >= 4)  return 0.42
    return 0.32
  }, [])

  if (size.width === 0) return null

  return (
    <div style={{ position: 'relative', width: '100%', height: size.height, backgroundColor: OCEAN, overflow: 'hidden' }}>

      {/* Globe — only mounted once ready (countries loaded) to prevent flicker */}
      {ready && (
        <Globe
          ref={globeRef}
          width={size.width}
          height={size.height}
          globeImageUrl={globeTexture}
          backgroundColor="rgba(0,0,0,0)"
          showAtmosphere
          atmosphereColor="#D6D3CA"
          atmosphereAltitude={0.08}
          // Country fills
          polygonsData={countries}
          polygonGeoJsonGeometry={getGeometry}
          polygonCapColor={getCapColor}
          polygonSideColor={getSideColor}
          polygonStrokeColor={() => STROKE}
          polygonAltitude={getAltitude}
          // City labels — scale with population, appear at any zoom
          labelsData={CITIES}
          labelLat={(d) => (d as { lat: number }).lat}
          labelLng={(d) => (d as { lng: number }).lng}
          labelText={(d) => (d as { name: string }).name}
          labelSize={getLabelSize}
          labelColor={getLabelColor}
          labelDotRadius={0}
          labelAltitude={0.003}
          labelResolution={2}
          // Avatar pin at current location
          htmlElementsData={location && avatarEl ? [location] : []}
          htmlLat={getLat}
          htmlLng={getLng}
          htmlAltitude={0.04}
          htmlElement={getHtmlEl}
          // Expanding ring around pin
          ringsData={location ? [location] : []}
          ringLat={getLat}
          ringLng={getLng}
          ringColor={getRingColor}
          ringMaxRadius={3}
          ringPropagationSpeed={1.2}
          ringRepeatPeriod={1400}
          onGlobeReady={handleGlobeReady}
        />
      )}

      {locationDenied && (
        <div style={{
          position: 'absolute', bottom: 28, left: '50%',
          transform: 'translateX(-50%)', whiteSpace: 'nowrap',
          fontFamily: fonts.ui, fontSize: typography.caption,
          color: colors.textTertiary,
          backgroundColor: colors.surface,
          padding: '8px 16px', borderRadius: '999px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          pointerEvents: 'none',
        }}>
          Enable location to see your position on the globe
        </div>
      )}
    </div>
  )
}
