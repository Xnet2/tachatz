import { civilDate } from 'src/model/time/civilDate'
import { findLatestExecutionDate } from './latestExecutionDate'

const day = (date: string, planned: number, actual: number) => ({
  date: civilDate(date),
  planned,
  actual,
})

describe('findLatestExecutionDate', () => {
  it('skips the newest days, whose rides are planned but not counted yet', () => {
    const days = [
      day('2026-12-23', 122939, 0),
      day('2026-12-21', 125825, 119767),
      day('2026-12-22', 125567, 118057),
    ]
    expect(findLatestExecutionDate(days)).toBe('2026-12-22')
  })

  it('skips a day that is only partly counted', () => {
    expect(findLatestExecutionDate([day('2026-12-22', 100, 95), day('2026-12-23', 100, 12)])).toBe(
      '2026-12-22',
    )
  })

  it('knows nothing when no day was counted', () => {
    expect(findLatestExecutionDate([day('2026-12-23', 100, 0)])).toBeNull()
  })
})
