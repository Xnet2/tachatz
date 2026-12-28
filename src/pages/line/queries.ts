import type { SiriVehicleLocationWithRelatedPydanticModel } from '@hasadna/open-bus-api-client'
import { queryOptions } from '@tanstack/react-query'
import { GTFS_API, LIVE_SIRI_API, SIRI_API } from 'src/api/apiConfig'
import { getGapsAsync, serializeGap } from 'src/api/gapsService'
import {
  addDays,
  type CivilDate,
  civilDateToApiDate,
  civilDateToDayjs,
  todayCivilDate,
} from 'src/model/time/civilDate'
import { routeStartEnd } from 'src/pages/components/utils/rotueUtils'

const MINUTE = 60 * 1000
/** The timetable of the last few days is often not published yet, so lines are looked up across
 *  a range and each keeps its newest row. */
const LOOKBACK_DAYS = 14

export type Line = {
  lineRef: number
  routeId: number
  operatorId: number
  number: string
  company: string
  from: string
  to: string
  direction: string
  alternative: string
  /** Shared by every direction and variant of the line. */
  mkt: string
}

async function fetchLines(filter: {
  routeShortName?: string
  lineRefs?: string
  operatorRefs?: string
}): Promise<Line[]> {
  const today = todayCivilDate()
  const rows = await GTFS_API.gtfsRoutesListGet({
    ...filter,
    dateFrom: civilDateToApiDate(addDays(today, -LOOKBACK_DAYS)),
    dateTo: civilDateToApiDate(today),
    limit: 15000,
  })
  const newest = new Map<number, (typeof rows)[number]>()
  for (const row of rows) {
    const known = newest.get(row.lineRef)
    if (!known || known.date < row.date) newest.set(row.lineRef, row)
  }
  return [...newest.values()]
    .map((row) => {
      const [from, to] = routeStartEnd(row.routeLongName)
      return {
        lineRef: row.lineRef,
        routeId: row.id,
        operatorId: row.operatorRef,
        number: row.routeShortName ?? '',
        company: row.agencyName ?? '',
        from,
        to,
        direction: row.routeDirection ?? '',
        alternative: row.routeAlternative ?? '',
        mkt: row.routeMkt ?? '',
      }
    })
    .sort(
      (a, b) =>
        a.company.localeCompare(b.company) ||
        a.mkt.localeCompare(b.mkt) ||
        // '#' marks the main variant, and sorts before the lettered and numbered ones.
        a.alternative.localeCompare(b.alternative) ||
        a.direction.localeCompare(b.direction),
    )
}

export const linesByNumberQuery = (number: string) =>
  queryOptions({
    queryKey: ['line-page', 'lines', number, todayCivilDate()],
    queryFn: () => fetchLines({ routeShortName: number }),
    enabled: number !== '',
  })

/** The line itself, together with its other directions and variants. */
export const lineFamilyQuery = (lineRef: number | null) =>
  queryOptions({
    queryKey: ['line-page', 'line', lineRef, todayCivilDate()],
    queryFn: async () => {
      const [line] = await fetchLines({ lineRefs: String(lineRef) })
      if (!line) return []
      const all = await fetchLines({
        routeShortName: line.number,
        operatorRefs: String(line.operatorId),
      })
      return all.filter(({ mkt }) => mkt === line.mkt)
    },
    enabled: lineRef !== null,
  })

export const ridesQuery = (line: Line | undefined, date: CivilDate) =>
  queryOptions({
    queryKey: ['line-page', 'rides', line?.lineRef, date],
    queryFn: async () => {
      const day = civilDateToDayjs(date)
      const rides = await getGapsAsync(day, day, String(line!.operatorId), line!.lineRef)
      return rides.map(serializeGap)
    },
    enabled: !!line,
    // Recent days keep filling up.
    staleTime: date >= addDays(todayCivilDate(), -4) ? MINUTE : undefined,
    refetchOnMount: true,
  })

export type Stop = { code: number; name: string; lat: number; lon: number; offset: number }

/** The stops of one planned ride, or of any recent ride of the line when none is given. */
export const stopsQuery = (line: Line | undefined, gtfsRideId: number | undefined) =>
  queryOptions({
    queryKey: ['line-page', 'stops', gtfsRideId ?? `line-${line?.routeId}`],
    queryFn: async (): Promise<Stop[]> => {
      let rideId = gtfsRideId
      if (!rideId) {
        const today = todayCivilDate()
        const [ride] = await GTFS_API.gtfsRidesListGet({
          gtfsRouteId: line!.routeId,
          startTimeFrom: civilDateToApiDate(addDays(today, -LOOKBACK_DAYS - 1)),
          startTimeTo: civilDateToApiDate(addDays(today, 1)),
          limit: 1,
        })
        rideId = ride?.id
      }
      if (!rideId) return []
      const stops = await GTFS_API.gtfsRideStopsListGet({
        gtfsRideIds: String(rideId),
        orderBy: 'stop_sequence',
        limit: 500,
      })
      return stops
        .filter((stop) => stop.gtfsStopLat && stop.gtfsStopLon)
        .map((stop) => ({
          code: stop.gtfsStopCode ?? 0,
          name: stop.gtfsStopName ?? '',
          lat: stop.gtfsStopLat!,
          lon: stop.gtfsStopLon!,
          offset:
            stop.arrivalTime && stop.gtfsRideStartTime
              ? new Date(stop.arrivalTime).getTime() - new Date(stop.gtfsRideStartTime).getTime()
              : 0,
        }))
    },
    enabled: !!line,
  })

/** Where the bus of one departure drove: one track per vehicle that reported on it. */
export const trackQuery = (line: Line | undefined, start: number | undefined) =>
  queryOptions({
    queryKey: ['line-page', 'track', line?.lineRef, start],
    queryFn: async () => {
      const rides = await SIRI_API.siriRidesListGet({
        siriRouteLineRefs: String(line!.lineRef),
        siriRouteOperatorRefs: String(line!.operatorId),
        scheduledStartTimeFrom: new Date(start!),
        scheduledStartTimeTo: new Date(start! + MINUTE - 1),
        limit: 5,
      })
      const tracks = await Promise.all(
        rides.map(async (ride) => {
          const rows = await SIRI_API.siriVehicleLocationsListGet({
            siriRidesIds: String(ride.id),
            recordedAtTimeFrom: new Date(start! - 60 * MINUTE),
            recordedAtTimeTo: new Date(start! + 8 * 60 * MINUTE),
            latGreaterOrEqual: 29,
            latLowerOrEqual: 33.5,
            lonGreaterOrEqual: 34,
            lonLowerOrEqual: 36.3,
            orderBy: 'recorded_at_time asc',
            limit: 10000,
            getCount: false,
          })
          return {
            vehicle: ride.vehicleRef ?? '',
            pings: rows.map((row) => ({
              lat: row.lat!,
              lon: row.lon!,
              time: new Date(row.recordedAtTime!).getTime(),
            })),
          }
        }),
      )
      return tracks.filter(({ pings }) => pings.length > 1)
    },
    enabled: !!line && start !== undefined,
    staleTime: start && Date.now() - start < 8 * 60 * MINUTE ? MINUTE : undefined,
    refetchOnMount: true,
  })

export type LiveBus = { vehicle: string; lat: number; lon: number; time: number }

export function newestPerVehicle(rows: SiriVehicleLocationWithRelatedPydanticModel[]): LiveBus[] {
  const buses = new Map<string, LiveBus>()
  for (const row of rows) {
    if (!row.lat || !row.lon || !row.siriRideVehicleRef) continue
    const time = new Date(row.recordedAtTime ?? 0).getTime()
    const known = buses.get(row.siriRideVehicleRef)
    if (known && known.time >= time) continue
    buses.set(row.siriRideVehicleRef, {
      vehicle: row.siriRideVehicleRef,
      lat: row.lat,
      lon: row.lon,
      time,
    })
  }
  return [...buses.values()]
}

/** Positions reach the server in batches, up to about twenty minutes late. */
const LIVE_WINDOW = 30 * MINUTE
/** Buses not heard from for this long before the newest position have finished their ride. */
const LIVE_SPREAD = 4 * MINUTE

/** The line's buses at the newest moment the server knows about. */
export const liveBusesQuery = (lineRef: number | null) =>
  queryOptions({
    queryKey: ['line-page', 'live', lineRef],
    queryFn: async () => {
      const now = Date.now()
      const rows = await LIVE_SIRI_API.siriVehicleLocationsListGet({
        recordedAtTimeFrom: new Date(now - LIVE_WINDOW),
        recordedAtTimeTo: new Date(now),
        siriRoutesLineRef: String(lineRef),
        orderBy: 'recorded_at_time desc',
        limit: 10000,
        getCount: false,
      })
      const buses = newestPerVehicle(rows)
      const newest = Math.max(...buses.map(({ time }) => time))
      return buses.filter(({ time }) => time >= newest - LIVE_SPREAD)
    },
    enabled: lineRef !== null,
    staleTime: MINUTE / 2,
    gcTime: 5 * MINUTE,
    refetchOnMount: true,
    refetchInterval: MINUTE,
    // Positions are worthless on the next visit.
    meta: { persist: false },
  })
