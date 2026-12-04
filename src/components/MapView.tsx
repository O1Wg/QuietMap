import { isCalm } from '../utils/calm'
import L from 'leaflet'
import { Locate, Minus, Plus, TriangleAlert } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { DISTRICT_CENTER, GREEN_AREAS } from '../data/places'
import { tr } from '../i18n'
import type { Place } from '../types'
import { placeIconSvg } from './pinIcons'
import { IconButton } from './Button'

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

export interface MapRoute {
  id: string
  /** [lat, lng] pairs */
  points: [number, number][]
  color: string
  label?: string
  /** where to place the name tag; defaults to the middle of the line */
  labelAt?: [number, number]
}

interface MapViewProps {
  places?: Place[]
  originId?: string | null
  destinationId?: string | null
  onPlaceClick?: (id: string) => void
  routes?: MapRoute[]
  selectedRouteId?: string | null
  onRouteClick?: (id: string) => void
  /** simulated user position [lat, lng] */
  position?: [number, number] | null
  /** part of the selected route already travelled */
  trail?: [number, number][]
  /** points to frame; omit to frame the whole district */
  fitPoints?: [number, number][]
  fitKey: string
  insets: Insets
  /** keep the simulated position in view as it moves */
  follow?: boolean
  followZoom?: number
  showLabels?: boolean
  /** distance from the top edge to the zoom buttons (px) */
  controlsTop?: number
}

// Add ?tiles=off to the page URL to preview the schematic fallback (used when tiles cannot load).
const FORCE_SCHEMATIC =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('tiles') === 'off'
const TILE_URL = FORCE_SCHEMATIC ? 'about:blank#{z}/{x}/{y}' : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'

function pinIcon(place: Place, state: 'origin' | 'dest' | 'default'): L.DivIcon {
  const cls = state === 'origin' ? 'qm-pin qm-pin--origin' : state === 'dest' ? 'qm-pin qm-pin--dest' : 'qm-pin'
  return L.divIcon({
    className: 'qm-pin-wrap',
    html: `<div class="${cls}">${placeIconSvg(place.kind)}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  })
}

function midpoint(points: [number, number][]): [number, number] {
  return points[Math.floor(points.length / 2)]
}

export function MapView({
  places = [],
  originId,
  destinationId,
  onPlaceClick,
  routes = [],
  selectedRouteId,
  onRouteClick,
  position,
  trail,
  fitPoints,
  fitKey,
  insets,
  follow = false,
  followZoom = 17,
  showLabels = true,
  controlsTop = 76,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const placeLayer = useRef<L.LayerGroup | null>(null)
  const routeLayer = useRef<L.LayerGroup | null>(null)
  const schematicLayer = useRef<L.LayerGroup | null>(null)
  const meMarker = useRef<L.Marker | null>(null)
  const trailLine = useRef<L.Polyline | null>(null)
  const insetsRef = useRef(insets)
  const clickRef = useRef({ onPlaceClick, onRouteClick })
  const [tilesFailed, setTilesFailed] = useState(false)

  insetsRef.current = insets
  clickRef.current = { onPlaceClick, onRouteClick }

  // --- create the map once -------------------------------------------------------------
  useEffect(() => {
    const el = containerRef.current
    if (!el || mapRef.current) return
    const map = L.map(el, {
      zoomControl: false,
      attributionControl: true,
      minZoom: 12,
      maxZoom: 19,
      zoomSnap: 0.5,
      center: DISTRICT_CENTER,
      zoom: 14.5,
    })
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noreferrer">Leaflet</a>')

    const tiles = L.tileLayer(TILE_URL, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map)
    let loaded = 0
    let errors = 0
    tiles.on('tileload', () => {
      loaded++
      setTilesFailed(false)
    })
    tiles.on('tileerror', () => {
      errors++
      if (loaded === 0 && errors >= 3) setTilesFailed(true)
    })
    // If nothing has loaded after a while (offline / blocked), switch to the schematic view.
    const timer = window.setTimeout(() => {
      if (loaded === 0) setTilesFailed(true)
    }, 7000)

    schematicLayer.current = L.layerGroup()
    routeLayer.current = L.layerGroup().addTo(map)
    placeLayer.current = L.layerGroup().addTo(map)
    mapRef.current = map

    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(el)

    return () => {
      window.clearTimeout(timer)
      ro.disconnect()
      map.remove()
      mapRef.current = null
      // layers belonged to the removed map (matters under React StrictMode remounts)
      meMarker.current = null
      trailLine.current = null
    }
  }, [])

  // --- schematic fallback: draw green areas when tiles are unavailable ----------------
  useEffect(() => {
    const map = mapRef.current
    const layer = schematicLayer.current
    if (!map || !layer) return
    layer.clearLayers()
    if (tilesFailed) {
      for (const g of GREEN_AREAS) {
        L.circle([g.lat, g.lng], {
          radius: g.r,
          color: '#87A98C',
          weight: 1,
          fillColor: '#87A98C',
          fillOpacity: 0.45,
          interactive: false,
        }).addTo(layer)
      }
      layer.addTo(map)
      layer.eachLayer((l) => (l as L.Path).bringToBack())
    } else {
      layer.remove()
    }
  }, [tilesFailed])

  // --- place markers -------------------------------------------------------------------
  useEffect(() => {
    const layer = placeLayer.current
    if (!layer) return
    layer.clearLayers()
    for (const p of places) {
      const state = p.id === originId ? 'origin' : p.id === destinationId ? 'dest' : 'default'
      const marker = L.marker([p.lat, p.lng], {
        icon: pinIcon(p, state),
        title: p.name,
        alt: p.name,
        keyboard: true,
        zIndexOffset: state === 'default' ? 0 : 500,
      })
      if (showLabels) {
        const dir = p.labelDir ?? 'bottom'
        const offset: [number, number] = dir === 'bottom' ? [0, 14] : dir === 'top' ? [0, -14] : dir === 'left' ? [-16, 0] : [16, 0]
        marker.bindTooltip(p.name, {
          permanent: true,
          direction: dir,
          offset,
          className: 'qm-label',
          opacity: 1,
        })
      }
      marker.on('click', () => clickRef.current.onPlaceClick?.(p.id))
      marker.addTo(layer)
    }
  }, [places, originId, destinationId, showLabels])

  // --- route polylines -----------------------------------------------------------------
  useEffect(() => {
    const layer = routeLayer.current
    if (!layer) return
    layer.clearLayers()
    const ordered = [...routes].sort((a, b) => (a.id === selectedRouteId ? 1 : 0) - (b.id === selectedRouteId ? 1 : 0))
    for (const r of ordered) {
      const selected = r.id === selectedRouteId || routes.length === 1
      const casing = L.polyline(r.points, {
        color: '#ffffff',
        weight: selected ? 12 : 8,
        opacity: selected ? 0.95 : 0.75,
        lineCap: 'round',
        lineJoin: 'round',
      })
      const line = L.polyline(r.points, {
        color: r.color,
        weight: selected ? 7 : 4,
        opacity: selected ? 1 : 0.9,
        lineCap: selected ? 'round' : 'butt',
        lineJoin: 'round',
        dashArray: selected ? undefined : '9 7',
      })
      for (const p of [casing, line]) {
        p.on('click', () => clickRef.current.onRouteClick?.(r.id))
        p.addTo(layer)
      }
      if (r.label && routes.length > 1) {
        const tag = L.marker(r.labelAt ?? midpoint(r.points), {
          interactive: !!onRouteClick,
          keyboard: false,
          zIndexOffset: selected ? 300 : 100,
          icon: L.divIcon({
            className: 'qm-routetag-wrap',
            html: `<span style="background:${r.color};opacity:${selected ? 1 : 0.8}" class="qm-routetag">${r.label}</span>`,
            iconSize: [0, 0],
          }),
        })
        tag.on('click', () => clickRef.current.onRouteClick?.(r.id))
        tag.addTo(layer)
      }
    }
  }, [routes, selectedRouteId, onRouteClick])

  // --- simulated position + trail --------------------------------------------------------
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (position) {
      if (!meMarker.current) {
        meMarker.current = L.marker(position, {
          icon: L.divIcon({ className: 'qm-me-wrap', html: '<div class="qm-me"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }),
          interactive: false,
          keyboard: false,
          zIndexOffset: 1000,
        }).addTo(map)
      } else {
        meMarker.current.setLatLng(position)
      }
    } else if (meMarker.current) {
      meMarker.current.remove()
      meMarker.current = null
    }
    if (trail && trail.length > 1) {
      if (!trailLine.current) {
        trailLine.current = L.polyline(trail, { color: '#243D31', weight: 6, opacity: 0.35, lineCap: 'round', interactive: false }).addTo(map)
      } else {
        trailLine.current.setLatLngs(trail)
      }
    } else if (trailLine.current) {
      trailLine.current.remove()
      trailLine.current = null
    }
  }, [position, trail])

  /** Centre `pos` in the part of the map not covered by overlays (insets). */
  const centerOn = useCallback((pos: [number, number], zoom: number, animate: boolean) => {
    const map = mapRef.current
    if (!map) return
    const ins = insetsRef.current
    const target = map.project(pos, zoom)
    const shift = L.point((ins.left - ins.right) / 2, (ins.top - ins.bottom) / 2)
    map.setView(map.unproject(target.subtract(shift), zoom), zoom, { animate: animate && !isCalm(), duration: 0.6 })
  }, [])

  // keep the walker visible without constantly re-centring the map
  useEffect(() => {
    const map = mapRef.current
    if (!map || !follow || !position) return
    const size = map.getSize()
    const pt = map.latLngToContainerPoint(position)
    const ins = insetsRef.current
    const margin = 70
    const outside =
      pt.x < ins.left + margin ||
      pt.x > size.x - ins.right - margin ||
      pt.y < ins.top + margin ||
      pt.y > size.y - ins.bottom - margin
    if (outside) centerOn(position, map.getZoom(), true)
  }, [position, follow, centerOn])

  // --- framing -------------------------------------------------------------------------------
  const fit = useCallback(() => {
    const map = mapRef.current
    if (!map) return
    const ins = insetsRef.current
    const pts = fitPoints && fitPoints.length ? fitPoints : places.map((p) => [p.lat, p.lng] as [number, number])
    if (!pts.length) return
    map.invalidateSize()
    map.fitBounds(L.latLngBounds(pts), {
      paddingTopLeft: [ins.left + 28, ins.top + 24],
      paddingBottomRight: [ins.right + 28, ins.bottom + 24],
      maxZoom: 17,
      animate: !isCalm(),
      duration: 0.5,
    })
  }, [fitPoints, places])

  useEffect(() => {
    if (follow) {
      if (position) centerOn(position, followZoom, false)
      return
    }
    fit()
    // Re-frame only when the framing key or the overlay insets change, not on every render.
    // eslint-disable-next-line
  }, [fitKey, insets.top, insets.bottom, insets.left, insets.right])

  const containerStyle = { '--qm-bottom-inset': `${Math.max(0, insets.bottom - 20)}px` } as CSSProperties

  return (
    <div className="relative isolate h-full w-full" style={containerStyle}>
      <div ref={containerRef} className="qm-schematic h-full w-full" role="application" dir="ltr" aria-label={tr('map.label')} />

      {tilesFailed && (
        <div
          role="status"
          className="pointer-events-none absolute left-1/2 top-20 z-[450] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-paper px-4 py-2 text-xs font-medium text-forest shadow-soft"
        >
          <TriangleAlert className="size-4 shrink-0 text-sand-ink" aria-hidden="true" />
          {tr('map.tilesFailed')}
        </div>
      )}

      <div className="absolute end-4 z-[450] flex flex-col gap-2" style={{ top: controlsTop }}>
        <IconButton label={tr('map.zoomIn')} onClick={() => mapRef.current?.zoomIn()}>
          <Plus className="size-5" aria-hidden="true" />
        </IconButton>
        <IconButton label={tr('map.zoomOut')} onClick={() => mapRef.current?.zoomOut()}>
          <Minus className="size-5" aria-hidden="true" />
        </IconButton>
        <IconButton
          label={follow ? tr('map.recentreMe') : tr('map.recentre')}
          onClick={() => {
            const map = mapRef.current
            if (follow && position && map) centerOn(position, followZoom, true)
            else fit()
          }}
        >
          <Locate className="size-5" aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  )
}
