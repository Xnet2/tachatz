import { useTranslation } from 'react-i18next'

const NAME = 'Xnet'

/** The logo of whoever runs this site, leading to their own site. */
export function XnetLink() {
  const { t } = useTranslation()
  const label = t('xnet_link')

  return (
    <a
      className="xnet-link"
      href="https://xnet2.co.il/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}>
      <img src={`${import.meta.env.BASE_URL}xnet-logo.svg`} alt="" />
      <span>{NAME}</span>
    </a>
  )
}
