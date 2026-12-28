import { queryOptions, useQuery } from '@tanstack/react-query'
import {
  addDays,
  type CivilDate,
  civilDateToApiDate,
  toCivilDate,
  todayCivilDate,
} from 'src/model/time/civilDate'
import { AGGREGATIONS_API } from './apiConfig'

const LOOKBACK_DAYS = 21

type DailyRides = { date: CivilDate | null; planned: number; actual: number }

/** The newest day whose rides were counted. The aggregates are filled days after the fact, and
 *  until then a day holds planned rides and zero (or a few) actual ones — which, taken at face
 *  value, reads as if no bus in the country had run. Country-wide, no real day is below half. */
export const findLatestExecutionDate = (days: DailyRides[]): CivilDate | null =>
  days.reduce<CivilDate | null>(
    (latest, { date, planned, actual }) =>
      date && planned > 0 && actual >= planned / 2 && (!latest || date > latest) ? date : latest,
    null,
  )

const latestExecutionDateQueryOptions = (today: CivilDate) =>
  queryOptions({
    queryKey: ['latestExecutionDate', today],
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const days = await AGGREGATIONS_API.byGtfsRidesAggGroupByGet({
        dateFrom: civilDateToApiDate(addDays(today, -LOOKBACK_DAYS)),
        dateTo: civilDateToApiDate(today),
        groupBy: 'gtfs_route_date',
      })
      return findLatestExecutionDate(
        days.map((day) => ({
          date: toCivilDate(day.gtfsRouteDate),
          planned: day.totalPlannedRides,
          actual: day.totalActualRides,
        })),
      )
    },
  })

export const useLatestExecutionDate = () => {
  const { data, isLoading } = useQuery(latestExecutionDateQueryOptions(todayCivilDate()))
  return { latest: data ?? null, isLoading }
}
