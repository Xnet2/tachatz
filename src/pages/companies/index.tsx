import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useGroupBy } from 'src/api/groupByService'
import { useLatestExecutionDate } from 'src/api/latestExecutionDate'
import { useGlobalSearch } from 'src/hooks/useGlobalSearch'
import { addDays, civilDateToDayjs, todayCivilDate } from 'src/model/time/civilDate'
import './companies.scss'

const DAYS = 7

/** One plain list: which company runs what it promised, over the last week that was counted. */
export default function CompaniesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { updateSearch } = useGlobalSearch()
  const { latest } = useLatestExecutionDate()
  const to = latest ?? addDays(todayCivilDate(), -1)
  const from = addDays(to, 1 - DAYS)
  const [rows, loading, error] = useGroupBy({
    dateFrom: from,
    dateTo: to,
    groupBy: 'operator_ref',
  })

  const companies = useMemo(
    () =>
      rows
        .filter((row) => row.totalPlannedRides > 0)
        .map((row) => ({
          id: row.operatorRef!.operatorRef,
          name: row.operatorRef!.agencyName,
          planned: row.totalPlannedRides,
          percent: Math.min(100, (row.totalActualRides / row.totalPlannedRides) * 100),
        }))
        .sort((a, b) => b.percent - a.percent),
    [rows],
  )

  return (
    <div className="companies">
      <h1 className="page-title">{t('companies.title')}</h1>
      <p>
        {t('companies.intro', {
          from: civilDateToDayjs(from).format('DD.MM'),
          to: civilDateToDayjs(to).format('DD.MM'),
        })}
      </p>
      {loading ? (
        <p>{t('linePage.loading')}</p>
      ) : error ? (
        <p>{t('linePage.error')}</p>
      ) : (
        <ol>
          {companies.map(({ id, name, planned, percent }, index) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  updateSearch({ operatorId: String(id), date: to })
                  void navigate('/operator')
                }}>
                <span className="rank">{index + 1}</span>
                <strong>{name}</strong>
                <small>{t('companies.rides', { formatted: planned.toLocaleString() })}</small>
                <b>{percent.toFixed(1)}%</b>
                <span className="track">
                  <i style={{ width: `${percent}%` }} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <p className="companies-note">{t('companies.note')}</p>
    </div>
  )
}
