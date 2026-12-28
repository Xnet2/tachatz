import type { PropsWithChildren } from 'react'
import './HeaderLinks.scss'

const HeaderLinks = ({ children }: PropsWithChildren) => (
  <div className="header-links">{children}</div>
)

export default HeaderLinks
