import {
  ArrowBackRounded,
  ChevronLeftRounded,
  ChevronRightRounded,
  SwapVertRounded,
} from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { toIsraelTimezone } from 'src/dayjs'
import {
  addDays,
  type CivilDate,
  civilDateToDayjs,
  EARLIEST_SUPPORTED_DATE,
  isCivilDate,
  todayCivilDate,
} from 'src/model/time/civilDate'
import { vehicleIDFormat } from 'src/pages/components/utils/rotueUtils'
import type { Line, LiveBus, Stop } from './queries'
import type { RideStatus } from './rideLogic'

export type Departure = { time: string; start: number; status: RideStatus; gtfsRideId?: number }

const DAY_FORMAT = 'DD.MM.YYYY'
const clock = (instant: number) => toIsraelTimezone(instant).format('HH:mm')

type LinePanelProps = {
  line: Line
  family: Line[]
  date: CivilDate
  departures: Departure[]
  /** False when the day has rides but its timetable wasn't published yet. */
  hasTimetable: boolean
  loading: boolean
  failed: boolean
  live: LiveBus[]
  selected?: Departure
  stops: Stop[]
  passes: (number | undefined)[]
  vehicles: string[]
  trackLoading: boolean
  onBack: () => void
  onLine: (lineRef: number) => void
  onDate: (date: CivilDate) => void
  onRide: (time: string | null) => void
}

export function LinePanel(props: LinePanelProps) {
  const { line, family, date, departures, hasTimetable, selected } = props
  const { t } = useTranslation()
  const today = todayCivilDate()
  const back = family.find(
    ({ direction, alternative }) =>
      direction !== line.direction && alternative === line.alternative,
  )
  const done = departures.filter(({ status }) => status === 'done').length
  const due = departures.filter(({ status }) => status !== 'pending').length

  return (
    <>
      <button type="button" className="line-back" onClick={props.onBack}>
        <ArrowBackRounded aria-hidden="true" />
        {t('linePage.back')}
      </button>

      <header className="line-head">
        <b className="line-number">{line.number}</b>
        <div>
          <strong>{line.company}</strong>
          {props.live.length > 0 && (
            <span className="line-live">
              <i aria-hidden="true" />
              {t('linePage.line_live', {
                count: props.live.length,
                time: clock(Math.max(...props.live.map(({ time }) => time))),
                interpolation: { escapeValue: false },
              })}
            </span>
          )}
        </div>
      </header>

      <div className="line-way">
        <ol>
          <li>{line.from}</li>
          <li>{line.to}</li>
        </ol>
        {back && (
          <button
            type="button"
            onClick={() => props.onLine(back.lineRef)}
            aria-label={t('linePage.swap')}
            title={t('linePage.swap')}>
            <SwapVertRounded />
          </button>
        )}
      </div>

      {family.length > 2 && (
        <select
          className="line-variants"
          value={line.lineRef}
          aria-label={t('linePage.variants')}
          onChange={(event) => props.onLine(Number(event.target.value))}>
          {family.map((variant) => (
            <option key={variant.lineRef} value={variant.lineRef}>
              {variant.from} – {variant.to}
              {variant.alternative !== '#' ? ` (${variant.alternative})` : ''}
            </option>
          ))}
        </select>
      )}

      <div className="day-picker">
        <button
          type="button"
          onClick={() => props.onDate(addDays(date, -1))}
          disabled={date <= EARLIEST_SUPPORTED_DATE}
          aria-label={t('linePage.prev_day')}>
          <ChevronRightRounded className="flip-ltr" />
        </button>
        <label>
          <strong>
            {date === today
              ? t('linePage.today')
              : date === addDays(today, -1)
                ? t('linePage.yesterday')
                : civilDateToDayjs(date).format(DAY_FORMAT)}
          </strong>
          <input
            type="date"
            value={date}
            min={EARLIEST_SUPPORTED_DATE}
            max={today}
            aria-label={t('linePage.choose_day')}
            onClick={(event) => event.currentTarget.showPicker?.()}
            onChange={(event) => {
              if (isCivilDate(event.target.value)) props.onDate(event.target.value)
            }}
          />
        </label>
        <button
          type="button"
          onClick={() => props.onDate(addDays(date, 1))}
          disabled={date >= today}
          aria-label={t('linePage.next_day')}>
          <ChevronLeftRounded className="flip-ltr" />
        </button>
      </div>

      {props.loading ? (
        <p className="line-hint">{t('linePage.loading')}</p>
      ) : props.failed ? (
        <p className="line-hint">{t('linePage.error')}</p>
      ) : departures.length === 0 ? (
        <p className="line-hint">{t('linePage.no_rides')}</p>
      ) : selected ? (
        <RideDetails {...props} selected={selected} />
      ) : (
        <>
          <div className="day-summary">
            {hasTimetable ? (
              <>
                <p>
                  <b>{done}</b> {t('linePage.out_of', { total: due })}
                </p>
                <div className="bar">
                  <i style={{ width: `${due ? (done / due) * 100 : 0}%` }} />
                </div>
              </>
            ) : (
              <>
                <p>
                  <b>{done}</b> {t('linePage.seen')}
                </p>
                <small>{t('linePage.no_timetable')}</small>
              </>
            )}
          </div>
          <h2>{t('linePage.pick_time')}</h2>
          <div className="departures">
            {departures.map((ride) => (
              <button
                type="button"
                key={ride.time}
                className={ride.status}
                title={t(`linePage.status.${ride.status}`)}
                aria-label={`${ride.time}, ${t(`linePage.status.${ride.status}`)}`}
                onClick={() => props.onRide(ride.time)}>
                {ride.time}
              </button>
            ))}
          </div>
          {due > done && <p className="departures-key">{t('linePage.key_missed')}</p>}
        </>
      )}
    </>
  )
}

function RideDetails({
  selected,
  stops,
  passes,
  vehicles,
  trackLoading,
  hasTimetable,
  onRide,
}: LinePanelProps & { selected: Departure }) {
  const { t } = useTranslation()
  const vehicle = vehicles.map((id) => vehicleIDFormat(id) ?? id).join(', ')

  return (
    <section className="ride">
      <div className="ride-head">
        <b>{selected.time}</b>
        <span className={`ride-status ${selected.status}`}>
          {t(`linePage.status.${selected.status}`)}
        </span>
        <button type="button" onClick={() => onRide(null)}>
          {t('linePage.all_times')}
        </button>
      </div>
      {vehicle && (
        <p className="line-hint">
          {t('linePage.vehicle')} <bdi>{vehicle}</bdi>
        </p>
      )}
      {trackLoading ? (
        <p className="line-hint">{t('linePage.loading')}</p>
      ) : selected.status === 'done' && !vehicle ? (
        <p className="line-hint">{t('linePage.no_track')}</p>
      ) : null}
      <ol className="stops">
        <li className="stops-titles" aria-hidden="true">
          <span>{t('linePage.stop')}</span>
          <span>{t('linePage.planned')}</span>
          <span>{t('linePage.passed')}</span>
        </li>
        {stops.map((stop, index) => {
          const planned = selected.start + stop.offset
          const passed = passes[index]
          const late = passed !== undefined && passed - planned > 5 * 60 * 1000
          return (
            <li key={`${index}-${stop.code}`} className={passed === undefined ? '' : 'passed'}>
              <span>{stop.name}</span>
              <time>{clock(planned)}</time>
              <time className={late ? 'late' : ''}>
                {passed === undefined ? '–' : clock(passed)}
              </time>
            </li>
          )
        })}
      </ol>
      {stops.length > 0 && (
        <small className="ride-note">
          {t(hasTimetable ? 'linePage.times_note' : 'linePage.times_note_estimate')}
        </small>
      )}
    </section>
  )
}
