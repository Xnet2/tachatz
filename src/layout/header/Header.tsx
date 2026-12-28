import { Layout } from 'antd'
import { useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { LayoutContextInterface, LayoutCtx } from '../LayoutContext'
import { useTheme } from '../ThemeContext'
import { HeaderIcon } from './HeaderIcon'
import HeaderLinks from './HeaderLinks/HeaderLinks'
import { LanguageToggleButton } from './LanguageToggleButton'
import { Logo } from './Logo'
import { ShareButton } from './ShareButton'
import ToggleThemeButton from './ToggleThemeButton'
import { XnetLink } from './XnetLink'
import './Header.css'

const { Header } = Layout

const MainHeader = () => {
  const { isDarkTheme, toggleTheme } = useTheme()
  const { setDrawerOpen } = useContext<LayoutContextInterface>(LayoutCtx)
  const { t } = useTranslation()
  return (
    <Header className="main-header">
      <div className="header-brand">
        <button
          className="header-link hamburger"
          onClick={() => setDrawerOpen(true)}
          aria-label={t('open_menu_description')}
          title={t('open_menu_description')}>
          <HeaderIcon name="menu" />
        </button>
        <Logo />
      </div>
      <HeaderLinks>
        <ShareButton />
        <LanguageToggleButton />
        <ToggleThemeButton toggleTheme={toggleTheme} isDarkTheme={isDarkTheme} />
        <XnetLink />
      </HeaderLinks>
    </Header>
  )
}

export default MainHeader
