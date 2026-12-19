import type { EffectiveDate } from '../types'

const DAY_MS = 86_400_000
const isoFromDay = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10)

interface MonthSummary {
  month: number
  count: number
  days: number
}

interface YearSummary {
  year: number
  count: number
  days: number
  months: MonthSummary[]
}

/** Calendar dates have no timezone. Count images separately from distinct recorded days. */
export function diaryDateStats(
  dates: (Pick<EffectiveDate, 'iso' | 'confirmed'> & { publishedAt?: string })[],
) {
  const dayCounts = new Map<number, number>()
  let confirmed = 0
  let inferredItems = 0
  let rolloverMonth = 0
  let rolloverYear = 0
  for (const { iso, confirmed: verified, publishedAt } of dates) {
    if (!iso) continue
    const day = Date.parse(iso + 'T00:00:00Z') / DAY_MS
    if (!Number.isInteger(day) || isoFromDay(day) !== iso) continue
    dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1)
    // The importer's rollover hint predates manual corrections. Use the displayed diary date.
    if (publishedAt) {
      if (iso.slice(0, 4) !== publishedAt.slice(0, 4)) rolloverYear++
      else if (iso.slice(5, 7) !== publishedAt.slice(5, 7)) rolloverMonth++
    }
    if (verified) confirmed++
    else inferredItems++
  }

  const byYear = new Map<number, YearSummary>()
  const weekday = Array<number>(7).fill(0)
  const days = [...dayCounts.keys()].sort((a, b) => a - b)
  let longest = 0
  let run = 0
  let gapDays = 0
  let gapFrom = ''
  let gapTo = ''
  for (const [index, day] of days.entries()) {
    const previous = days[index - 1]
    const missing = index === 0 ? 0 : day - previous - 1
    run = missing ? 1 : run + 1
    longest = Math.max(longest, run)
    if (missing > gapDays) {
      gapDays = missing
      gapFrom = isoFromDay(previous + 1)
      gapTo = isoFromDay(day - 1)
    }
    const date = new Date(day * DAY_MS)
    const count = dayCounts.get(day)!
    weekday[date.getUTCDay()] += count
    const year = date.getUTCFullYear()
    let annual = byYear.get(year)
    if (!annual) {
      annual = {
        year,
        count: 0,
        days: 0,
        months: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: 0, days: 0 })),
      }
      byYear.set(year, annual)
    }
    annual.count += count
    annual.days++
    const month = annual.months[date.getUTCMonth()]
    month.count += count
    month.days++
  }

  const years = [...byYear.values()]
  let topMonth: (MonthSummary & { year: number }) | null = null
  let topYear: YearSummary | null = null
  for (const annual of years) {
    if (!topYear || annual.count >= topYear.count) topYear = annual
    for (const month of annual.months) {
      if (!topMonth || month.count >= topMonth.count) topMonth = { ...month, year: annual.year }
    }
  }
  const dated = confirmed + inferredItems
  return {
    years,
    weekday,
    topYear,
    topMonth,
    confirmed,
    rolloverMonth,
    rolloverYear,
    inferredItems,
    missing: dates.length - dated,
    drawingDays: days.length,
    average: days.length ? dated / days.length : null,
    minDate: days.length ? isoFromDay(days[0]) : '',
    maxDate: days.length ? isoFromDay(days[days.length - 1]) : '',
    longest,
    gapDays,
    gapFrom,
    gapTo,
  }
}
