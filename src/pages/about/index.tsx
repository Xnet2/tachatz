import { Stack, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { Trans, useTranslation } from 'react-i18next'
import Widget from 'src/shared/Widget'
import './About.scss'

const pageName = 'aboutPage'
const About = () => {
  const { t } = useTranslation()
  return (
    <AboutStyle>
      <Stack spacing={4} sx={{ marginBottom: 3 }}>
        <Typography variant="h4" gutterBottom className="page-title">
          {t(`${pageName}.title`)}
        </Typography>
        <WhatIsWebsite />
        <DiscoveredMistake />
        <Privacy />
        <License />
        <Funding />
      </Stack>
    </AboutStyle>
  )
}

const WhatIsWebsite = () => {
  const { t } = useTranslation()

  return (
    <Widget title={t('what_is_website')}>
      <p>{t('what_is_website_paragraph')}</p>
      <ul style={{ listStyle: 'disc', paddingInlineStart: '40px' }}>
        <li>{t('planning_information')}</li>
        <li>{t('performance_information')}</li>
      </ul>
    </Widget>
  )
}
const DiscoveredMistake = () => {
  const { t } = useTranslation()

  return (
    <Widget title={t('discovered_mistake')}>
      <p>{t('discovered_mistake_paragraph')}</p>
    </Widget>
  )
}

const Privacy = () => {
  const { t } = useTranslation()
  return (
    <Widget title={t('privacy')}>
      <p>{t('aboutPage.privacyText')}</p>
    </Widget>
  )
}

const License = () => {
  const { t } = useTranslation()
  const licenseLink = 'https://creativecommons.org/licenses/by-sa/4.0/'
  const licenseOrgLink = 'https://creativecommons.org/'
  return (
    <Widget title={t('license')}>
      <p>
        <Trans
          i18nKey="aboutPage.licenseInfo.text"
          values={{ licenseName: t('aboutPage.licenseInfo.licenseName') }}>
          <a href={licenseLink}></a>
          <a href={licenseOrgLink}></a>
        </Trans>
      </p>
    </Widget>
  )
}

const Funding = () => {
  const { t } = useTranslation()

  return (
    <Widget title={t('funding')}>
      <p>{t('funding_paragraph')}</p>
      <ul>
        <li>
          <a href="https://open-bus-map-search.hasadna.org.il">{t('credit_original_site')}</a>
        </li>
        <li>
          <a href="https://github.com/hasadna/open-bus-map-search">{t('github_link')}</a>
        </li>
        <li>
          <a href="https://open-bus-stride-api.hasadna.org.il/docs">
            {t('aboutPage.fundingApiLinkText')}
          </a>
        </li>
      </ul>
    </Widget>
  )
}

const AboutStyle = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  padding: '0 1rem',
  '& .about-center-container': {
    width: '100%',
    maxWidth: '770px',
    '& h1': {
      fontSize: '2em',
    },
  },
})

export default About
