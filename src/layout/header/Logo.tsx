import { DirectionsBusRounded } from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PAGES } from 'src/routes'
import './Logo.scss'

export function Logo() {
  const { t } = useTranslation()
  const title = t('website_name')

  return (
    <Link to={PAGES[0].path} replace className="header-logo" title={title}>
      <DirectionsBusRounded aria-hidden="true" />
      <span>{title}</span>
    </Link>
  )
}
