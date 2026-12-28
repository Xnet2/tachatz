import { useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { reviveGap } from 'src/api/gapsService'
import { type CivilDate, isCivilDate, todayCivilDate } from 'src/model/time/civilDate'
import { LineMap } from './LineMap'
import { type Departure, LinePanel } from './LinePanel'
import { LineSearch } from './LineSearch'
import {
  lineFamilyQuery,
  liveBusesQuery,
  ridesQuery,
  type Stop,
  stopsQuery,
  trackQuery,
} from './queries'
import { passTimes, rideStatus } from './rideLogic'
import { useRecentLines } from './useRecentLines'
import './line.scss'

const NO_STOPS: Stop[] = []
const NONE: never[] = []

/** One line on one page: its day, and any single ride of it. What is open lives in
 *  the address, so the browser's back button and copied links just work. */
export default function LinePage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const lineRef = Number(params.get('line')) || null
  const dateParam = params.get('date')
  const date = isCivilDate(dateParam) ? dateParam : todayCivilDate()
  const rideTime = params.get('ride')

  const open = useCallback(
    (next: { line?: number; date?: CivilDate; ride?: string | null }) => {
      const query = new URLSearchParams()
      if (next.line) query.set('line', String(next.line))
      if (next.line && next.date && next.date !== todayCivilDate()) query.set('date', next.date)
      if (next.line && next.ride) query.set('ride', next.ride)
      setParams(query)
    },
    [setParams],
  )

  const familyQuery = useQuery(lineFamilyQuery(lineRef))
  const family = familyQuery.data ?? NONE
  const line = family.find((variant) => variant.lineRef === lineRef)
  useRecentLines(line)

  const rides = useQuery(ridesQuery(line, date))
  const { departures, hasTimetable } = useMemo(() => {
    const gaps = (rides.data ?? []).map(reviveGap)
    const byTime = new Map<string, Departure>()
    for (const gap of gaps) {
      const start = gap.plannedStartTime ?? gap.actualStartTime
      if (!start) continue
      const time = start.format('HH:mm')
      const known = byTime.get(time)
      if (known?.status === 'done') continue
      byTime.set(time, {
        time,
        start: start.valueOf(),
        status: rideStatus(gap.plannedStartTime?.valueOf(), gap.actualStartTime?.valueOf()),
        gtfsRideId: gap.gtfsRideId ?? known?.gtfsRideId,
      })
    }
    return {
      departures: [...byTime.values()].sort((a, b) => a.start - b.start),
      hasTimetable: gaps.some((gap) => gap.plannedStartTime),
    }
  }, [rides.data])

  const selected = departures.find(({ time }) => time === rideTime)
  const { data: stops = NO_STOPS } = useQuery(stopsQuery(line, selected?.gtfsRideId))
  const track = useQuery(trackQuery(line, selected?.start))
  const tracks = selected ? (track.data ?? NONE) : NONE

  const passes = useMemo(
    () =>
      selected && tracks.length
        ? passTimes(
            stops.map(({ lat, lon, offset }) => ({ lat, lon, planned: selected.start + offset })),
            tracks[0].pings,
          )
        : NONE,
    [selected, stops, tracks],
  )

  const isToday = date === todayCivilDate()
  const live = useQuery({ ...liveBusesQuery(lineRef), enabled: isToday && lineRef !== null })
  // A chosen ride is about the past, so the buses that are out now would only confuse it.
  const buses = isToday && !selected ? (live.data ?? NONE) : NONE

  if (!line)
    return (
      <div className="line-start">
        <h1 className="page-title">{t('linePage.title')}</h1>
        {lineRef && (
          <p className="line-hint">
            {t(familyQuery.isLoading ? 'linePage.loading' : 'linePage.unknown_line')}
          </p>
        )}
        {!familyQuery.isLoading && <LineSearch />}
      </div>
    )

  return (
    <div className="line-page">
      <section className="line-panel">
        <LinePanel
          line={line}
          family={family}
          date={date}
          departures={departures}
          hasTimetable={hasTimetable}
          loading={rides.isLoading}
          failed={rides.isError}
          live={isToday ? (live.data ?? NONE) : NONE}
          selected={selected}
          stops={stops}
          passes={passes}
          vehicles={tracks.map(({ vehicle }) => vehicle)}
          trackLoading={!!selected && track.isLoading}
          onBack={() => open({})}
          onLine={(next) => open({ line: next, date })}
          onDate={(next) => open({ line: line.lineRef, date: next })}
          onRide={(ride) => open({ line: line.lineRef, date, ride })}
        />
      </section>
      <LineMap
        buses={buses}
        stops={stops}
        tracks={tracks}
        viewKey={`${line.lineRef}/${selected && tracks.length ? selected.start : ''}`}
      />
    </div>
  )
}
