import { Drawer, Layout } from 'antd'
import { useContext, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LayoutContextInterface, LayoutCtx } from '../LayoutContext'
import Menu from './menu/Menu'
import './sidebar.scss'

const { Sider } = Layout

export default function SideBar() {
  const { i18n } = useTranslation()
  const { drawerOpen, setDrawerOpen } = useContext<LayoutContextInterface>(LayoutCtx)
  const [collapsed, setCollapsed] = useState(false)

  return (
    <>
      <Drawer
        placement={i18n.dir() === 'rtl' ? 'right' : 'left'}
        mask
        size={280}
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        rootClassName="hideOnDesktop"
        styles={{ body: { padding: '0' } }}>
        <Menu />
      </Drawer>
      <Sider
        theme="light"
        breakpoint="lg"
        collapsedWidth={68}
        width={250}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        className="hideOnMobile">
        <Menu collapsed={collapsed} compact />
      </Sider>
    </>
  )
}
