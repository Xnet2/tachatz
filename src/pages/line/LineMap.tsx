import { latLngBounds } from 'leaflet'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AttributionControl,
  CircleMarker,
  MapContainer,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
  ZoomControl,
} from 'react-leaflet'
import { useTheme } from 'src/layout/ThemeContext'
import { MapAutoResize } from 'src/pages/components/map-related/MapAutoResize'
import type { LiveBus, Stop } from './queries'
import type { Ping } from './rideLogic'

const START: [number, number] = [31.95, 34.95]
const COLORS = {
  light: { accent: '#0d8274', edge: '#ffffff', route: '#0f172a' },
  dark: { accent: '#4fd1c0', edge: '#0e1522', route: '#eef2f7' },
}

type LineMapProps = {
  buses: LiveBus[]
  stops: Stop[]
  tracks: { vehicle: string; pings: Ping[] }[]
  /** Changes whenever something else should be brought into view. */
  viewKey: string
}

export function LineMap(props: LineMapProps) {
  const { stops, tracks } = props
  const { isDarkTheme } = useTheme()
  const { t, i18n } = useTranslation()
  const colors = COLORS[isDarkTheme ? 'dark' : 'light']
  const rtl = i18n.dir() === 'rtl'
  const path = stops.map(({ lat, lon }): [number, number] => [lat, lon])

  return (
    <MapContainer
      center={START}
      zoom={9}
      zoomControl={false}
      attributionControl={false}
      className="line-map">
      <MapAutoResize />
      <ZoomControl position={rtl ? 'topleft' : 'topright'} />
      <AttributionControl
        position={rtl ? 'bottomleft' : 'bottomright'}
        prefix={`<a href="https://open-bus-map-search.hasadna.org.il" target="_blank" rel="noopener noreferrer">${t('linePage.credit')}</a>`}
      />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile-a.openstreetmap.fr/hot/{z}/{x}/{y}.png"
      />
      <Polyline
        positions={path}
        pathOptions={{ color: colors.route, weight: 3, opacity: 0.45, dashArray: '2 8' }}
      />
      {tracks.map(({ vehicle, pings }) => (
        <Polyline
          key={vehicle}
          positions={pings.map(({ lat, lon }): [number, number] => [lat, lon])}
          pathOptions={{ color: colors.accent, weight: 5, opacity: 0.9 }}
        />
      ))}
      {stops.map((stop, index) => (
        <CircleMarker
          key={`${index}-${stop.code}`}
          center={[stop.lat, stop.lon]}
          radius={index === 0 || index === stops.length - 1 ? 7 : 4}
          pathOptions={{
            color: colors.route,
            weight: 2,
            fillColor: colors.edge,
            fillOpacity: 1,
          }}>
          <Tooltip>{stop.name}</Tooltip>
        </CircleMarker>
      ))}
      {props.buses.map((bus) => (
        <CircleMarker
          key={bus.vehicle}
          center={[bus.lat, bus.lon]}
          radius={9}
          pathOptions={{ color: colors.edge, weight: 3, fillColor: colors.accent, fillOpacity: 1 }}
        />
      ))}
      <FitView {...props} />
    </MapContainer>
  )
}

/** Moves the map only when the viewed line or ride changes, never on a refresh of its buses. */
function FitView({ stops, tracks, viewKey }: LineMapProps) {
  const map = useMap()
  const fitted = useRef('')

  useEffect(() => {
    const points = [...stops, ...tracks.flatMap(({ pings }) => pings)]
    if (!points.length || fitted.current === viewKey) return
    fitted.current = viewKey

    map.fitBounds(latLngBounds(points.map(({ lat, lon }) => [lat, lon])), { padding: [36, 36] })
  }, [map, stops, tracks, viewKey])

  return null
}
