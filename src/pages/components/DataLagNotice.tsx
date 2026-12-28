import { Alert } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { useLatestExecutionDate } from 'src/api/latestExecutionDate'
import { type CivilDate, civilDateToDayjs } from 'src/model/time/civilDate'

/** Says why the chosen range ends earlier than asked: see `findLatestExecutionDate`. */
export const DataLagNotice = ({ endDate }: { endDate: CivilDate }) => {
  const { t } = useTranslation()
  const { latest } = useLatestExecutionDate()
  if (!latest || endDate <= latest) return null

  return (
    <Alert severity="warning" icon={false}>
      {t('data_lag_notice', {
        date: civilDateToDayjs(latest).format('DD/MM/YYYY'),
        interpolation: { escapeValue: false },
      })}
    </Alert>
  )
}
