import { useEffect } from 'react'
import { useLocalStorage } from 'usehooks-ts'
import type { Line } from './queries'

export type RecentLine = Pick<Line, 'lineRef' | 'number' | 'company' | 'from' | 'to'>

const KEEP = 5

/** The lines last opened on this device, newest first. */
export function useRecentLines(opened?: Line): RecentLine[] {
  const [recent, setRecent] = useLocalStorage<RecentLine[]>('recentLines', [])

  useEffect(() => {
    if (!opened) return
    const { lineRef, number, company, from, to } = opened
    setRecent((lines) =>
      [
        { lineRef, number, company, from, to },
        // The way back is the same line, not another one worth remembering.
        ...lines.filter((line) => line.number !== number || line.company !== company),
      ].slice(0, KEEP),
    )
  }, [opened, setRecent])

  return recent
}
