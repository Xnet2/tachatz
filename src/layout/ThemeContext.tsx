import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import { createTheme, ThemeProvider as MuiThemeProvider, ScopedCssBaseline } from '@mui/material'
import { arEG, enUS, heIL, ruRU } from '@mui/material/locale'
import rtlPlugin from '@mui/stylis-plugin-rtl'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { enUS as dateEnUS, heIL as dateHeIL, ruRU as dateRuRU } from '@mui/x-date-pickers/locales'
import type {} from '@mui/x-date-pickers/themeAugmentation'
import { theme as antdlgorithm, ConfigProvider, ConfigProviderProps } from 'antd'
import antdArEG from 'antd/es/locale/ar_EG'
import antdEnUS from 'antd/es/locale/en_US'
import antdHeIL from 'antd/es/locale/he_IL'
import antdRuRU from 'antd/es/locale/ru_RU'
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from 'react'
import { useTranslation } from 'react-i18next'
import { prefixer } from 'stylis'
import { useLocalStorage } from 'usehooks-ts'
import dayjs from 'src/dayjs'
import { getLang } from 'src/locale/allTranslations'

// Direction-aware emotion caches: the RTL cache runs the vendor prefixer and then
// flips physical CSS (left↔right); the LTR cache uses emotion's default (prefixer
// only). prefixer must be listed explicitly because passing stylisPlugins replaces
// emotion's default plugin chain. Selecting the cache by the active language keeps
// MUI's generated styles in sync with the layout direction, so grouped components
// (ButtonGroup/ToggleButtonGroup) round their outer corners correctly without
// per-component dir="rtl" workarounds.
const cacheRtl = createCache({ key: 'muirtl', stylisPlugins: [prefixer, rtlPlugin] })
const cacheLtr = createCache({ key: 'mui' })
/** Mirrors the custom properties in index.scss, for the two component libraries. */
const FONT = "'Rubik Variable', 'Rubik', sans-serif"
const COLORS = {
  light: {
    accent: '#0d8274',
    onAccent: '#ffffff',
    accentSoft: '#e0f4f1',
    bg: '#f8fafc',
    surface: '#ffffff',
    ink: '#0f172a',
    muted: '#5b6678',
    line: '#e6eaf0',
    shadow: '0 18px 40px -26px rgb(15 23 42 / 28%)',
  },
  dark: {
    accent: '#4fd1c0',
    onAccent: '#0e1522',
    accentSoft: '#17383a',
    bg: '#0e1522',
    surface: '#151e2e',
    ink: '#eef2f7',
    muted: '#9aa7ba',
    line: '#263246',
    shadow: '0 18px 40px -26px rgb(0 0 0 / 80%)',
  },
} as const

const RTL_LANGUAGES = ['he', 'ar']

export interface ThemeContextInterface {
  toggleTheme: () => void
  setLanguage: (language: string) => void
  currentLanguage: string
  isDarkTheme?: boolean
}

const ThemeContext = createContext<ThemeContextInterface>({} as ThemeContextInterface)

export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const [isDarkTheme, setIsDarkTheme] = useLocalStorage<boolean>(
    'isDarkTheme',
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  )

  const initialLang = getLang()
  // Store the language as a raw string (e.g. `he`, not `"he"`) so it matches the value
  // written by getLang()/i18n in allTranslations.ts. Without identity (de)serializers,
  // useLocalStorage would JSON.parse the raw value and throw "is not valid JSON".
  const [language, setLanguage] = useLocalStorage<string>('language', () => initialLang, {
    serializer: (value) => value,
    deserializer: (value) => value,
  })

  const { i18n } = useTranslation()

  const toggleTheme = useCallback(() => setIsDarkTheme((prev) => !prev), [setIsDarkTheme])

  const emotionCache = RTL_LANGUAGES.includes(language) ? cacheRtl : cacheLtr

  // The URL no longer encodes the language, so switching is just a state update:
  // the effect below syncs i18n, document direction/title and dayjs.
  const changeLanguage = useCallback(
    (newLanguage: string) => {
      setLanguage(newLanguage)
    },
    [setLanguage],
  )

  const contextValue = useMemo(
    () => ({
      isDarkTheme,
      toggleTheme,
      setLanguage: changeLanguage,
      currentLanguage: language,
    }),
    [isDarkTheme, toggleTheme, changeLanguage, language],
  )

  useEffect(() => {
    if (!language) return
    void i18n.changeLanguage(language)
    document.title = i18n.t('website_name')
    document.documentElement.dir = i18n.dir()
    document.documentElement.lang = language
    dayjs.locale(language)
  }, [language, i18n])

  // Expose the active theme as a body-level class so plain CSS can target dark
  // mode via `.dark .foo` selectors.
  useEffect(() => {
    document.body.classList.toggle('dark', !!isDarkTheme)
  }, [isDarkTheme])

  const muiTheme = useMemo(() => {
    const langConfig = {
      he: { direction: 'rtl', muiLocale: heIL, dateLocale: dateHeIL },
      en: { direction: 'ltr', muiLocale: enUS, dateLocale: dateEnUS },
      ru: { direction: 'ltr', muiLocale: ruRU, dateLocale: dateRuRU },
      // MUI X ships no Arabic date-picker locale, so the pickers fall back to English
      ar: { direction: 'rtl', muiLocale: arEG, dateLocale: dateEnUS },
    } as const

    const { direction, muiLocale, dateLocale } =
      langConfig[language as keyof typeof langConfig] || langConfig.he
    const c = COLORS[isDarkTheme ? 'dark' : 'light']
    return createTheme(
      {
        components: {
          MuiInputAdornment: {
            styleOverrides: {
              root: {
                marginRight: 8,
                marginLeft: 0,
              },
            },
          },
          MuiScopedCssBaseline: { styleOverrides: { root: { backgroundColor: 'transparent' } } },
          MuiOutlinedInput: {
            styleOverrides: {
              root: { backgroundColor: c.surface },
              notchedOutline: { borderColor: c.line },
            },
          },
          MuiPickersOutlinedInput: {
            styleOverrides: {
              root: { backgroundColor: c.surface },
              notchedOutline: { borderColor: c.line },
            },
          },
          MuiAlert: {
            styleOverrides: {
              root: {
                border: 'none',
                borderRadius: 16,
                backgroundColor: c.accentSoft,
                color: c.ink,
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: { borderRadius: 999, fontWeight: 600, textTransform: 'none' },
            },
          },
          MuiToggleButton: {
            styleOverrides: { root: { backgroundColor: c.surface, textTransform: 'none' } },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 20,
                boxShadow: c.shadow,
                backgroundImage: 'none',
                border: `1px solid ${c.line}`,
              },
            },
          },
        },
        direction,
        shape: { borderRadius: 12 },
        typography: { fontFamily: FONT },
        palette: {
          mode: isDarkTheme ? 'dark' : 'light',
          primary: { main: c.accent, contrastText: c.onAccent },
          background: { default: c.bg, paper: c.surface },
          text: { primary: c.ink, secondary: c.muted },
          divider: c.line,
        },
      },
      muiLocale,
      dateLocale,
    )
  }, [isDarkTheme, language])

  const antdTheme = useMemo<ConfigProviderProps>(() => {
    const langConfig = {
      he: { direction: 'rtl', locale: antdHeIL },
      en: { direction: 'ltr', locale: antdEnUS },
      ru: { direction: 'ltr', locale: antdRuRU },
      ar: { direction: 'rtl', locale: antdArEG },
    } as const

    const { direction, locale } = langConfig[language as keyof typeof langConfig] || langConfig.he

    const c = COLORS[isDarkTheme ? 'dark' : 'light']
    return {
      direction,
      locale,
      theme: {
        algorithm: isDarkTheme ? antdlgorithm.darkAlgorithm : antdlgorithm.defaultAlgorithm,
        token: {
          colorPrimary: c.accent,
          colorLink: c.accent,
          colorBgBase: c.surface,
          colorTextBase: c.ink,
          borderRadius: 12,
          fontFamily: FONT,
        },
      },
    }
  }, [isDarkTheme, language])

  return (
    <CacheProvider value={emotionCache}>
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={language}>
        <ConfigProvider {...antdTheme}>
          <MuiThemeProvider theme={muiTheme}>
            <ScopedCssBaseline enableColorScheme>
              <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>
            </ScopedCssBaseline>
          </MuiThemeProvider>
        </ConfigProvider>
      </LocalizationProvider>
    </CacheProvider>
  )
}

export const useTheme = () => useContext(ThemeContext)
