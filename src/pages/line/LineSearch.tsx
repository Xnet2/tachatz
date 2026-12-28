import { SearchRounded } from '@mui/icons-material'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useDebounceValue } from 'usehooks-ts'
import { type Line, linesByNumberQuery } from './queries'
import { type RecentLine, useRecentLines } from './useRecentLines'
import './line.scss'

/** Type a number, pick the company, land on the line's page. */
export function LineSearch() {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const typed = text.trim()
  const [number] = useDebounceValue(typed, 350)
  const { data, isError } = useQuery(linesByNumberQuery(number))
  const recent = useRecentLines()

  // Directions and variants of one line are a single result; the first is its main variant.
  const lines = useMemo(() => {
    const byLine = new Map<string, Line>()
    for (const line of data ?? []) {
      const key = `${line.operatorId}-${line.mkt}`
      if (!byLine.has(key)) byLine.set(key, line)
    }
    return [...byLine.values()]
  }, [data])
  const settled = typed === number

  return (
    <div className="line-search">
      <label className="line-search-box">
        <SearchRounded aria-hidden="true" />
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t('linePage.placeholder')}
          aria-label={t('linePage.placeholder')}
          autoComplete="off"
          enterKeyHint="search"
        />
      </label>

      {typed !== '' ? (
        <div className="line-results">
          {settled && isError ? (
            <p className="line-hint">{t('linePage.error')}</p>
          ) : !settled || !data ? (
            <p className="line-hint">{t('linePage.searching')}</p>
          ) : lines.length ? (
            <ul>
              {lines.map((line) => (
                <li key={line.lineRef}>
                  <LineLink line={line} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="line-hint">{t('linePage.none', { number })}</p>
          )}
        </div>
      ) : recent.length > 0 ? (
        <div className="line-recent">
          <span>{t('linePage.recent')}</span>
          {recent.map((line) => (
            <Link key={line.lineRef} to={`/line?line=${line.lineRef}`}>
              <b>{line.number}</b> {line.company}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function LineLink({ line }: { line: RecentLine }) {
  return (
    <Link to={`/line?line=${line.lineRef}`}>
      <b className="line-number">{line.number}</b>
      <span>
        <strong>{line.company}</strong>
        <small>
          {line.from} – {line.to}
        </small>
      </span>
    </Link>
  )
}
