import {
  DirectionsBusTwoTone,
  HailRounded,
  LeaderboardTwoTone,
  MapTwoTone,
  NoTransferTwoTone,
  QueryStatsTwoTone,
} from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { LineSearch } from 'src/pages/line/LineSearch'
import './HomePage.scss'

const CARDS = [
  { key: 'map', label: 'time_based_map_page_title', to: '/map', Icon: MapTwoTone },
  { key: 'companies', label: 'companies.menu', to: '/companies', Icon: LeaderboardTwoTone },
  { key: 'stops', label: 'station_stops_page_title', to: '/station-stops', Icon: HailRounded },
  { key: 'gaps', label: 'gaps_page_title', to: '/gaps', Icon: NoTransferTwoTone },
  {
    key: 'patterns',
    label: 'gaps_patterns_page_title',
    to: '/gaps_patterns',
    Icon: QueryStatsTwoTone,
  },
  { key: 'vehicle', label: 'vehicle_page_title', to: '/vehicle', Icon: DirectionsBusTwoTone },
] as const

export const HomePage = () => {
  const { t } = useTranslation()

  return (
    <div className="home">
      <section className="home-hero">
        <h1>
          {t('homepage.welcome')} <em>{t('homepage.welcome_accent')}</em>
        </h1>
        <p>{t('homepage.website_goal')}</p>
        <LineSearch />
      </section>

      <nav className="links" aria-label={t('homepage.links_label')}>
        {CARDS.map(({ key, label, to, Icon }) => (
          <Link key={key} to={to} className="page-link">
            <Icon aria-hidden="true" />
            <strong>{t(label)}</strong>
            <span>{t(`homepage.cards.${key}`)}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}

export default HomePage
