import { styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'

const Centered = styled('div')({
  textAlign: 'center',
})

export const ErrorPage = () => {
  const { t } = useTranslation()
  return (
    <Centered>
      <h1>{t('errorPage.title')}</h1>
      <section>
        <p>{t('errorPage.text')}</p>
        <a href={import.meta.env.BASE_URL}>{t('errorPage.button')}</a>
      </section>
    </Centered>
  )
}
