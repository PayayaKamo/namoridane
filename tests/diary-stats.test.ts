import { describe, expect, it } from 'vitest'
import { diaryDateStats } from '../src/lib/diaryStats'

const recorded = (...days: string[]) => days.map((iso) => ({ iso, confirmed: true }))

describe('绘日记日期统计', () => {
  it('分月统计保留年份，同日多张计入总张数，天数只算一次', () => {
    const result = diaryDateStats(
      recorded(
        '2021-08-01',
        '2022-08-02',
        '2022-08-02',
        '2021-08-03',
        '2022-07-02',
        '2022-07-03',
        '2022-07-04',
      ),
    )
    expect(result.topMonth).toEqual({ year: 2022, month: 7, count: 3, days: 3 })
    expect(result.topYear).toMatchObject({ year: 2022, count: 5, days: 4 })
    expect(result.years[1].months[7]).toEqual({ month: 8, count: 2, days: 1 })
    expect(result.years[1].months[8]).toEqual({ month: 9, count: 0, days: 0 })
    expect(result.drawingDays).toBe(6)
    expect(result.average).toBeCloseTo(7 / 6)
  })

  it('连续记录按日历日比较，跨夏令时、闰日和年界保持连续', () => {
    const result = diaryDateStats(recorded('2024-03-09', '2024-03-11', '2024-03-10'))
    expect(result.longest).toBe(3)
    expect(result.weekday).toEqual([1, 1, 0, 0, 0, 0, 1])
    expect(result.gapDays).toBe(0)
    expect(diaryDateStats(recorded('2024-02-28', '2024-02-29', '2024-03-01')).longest).toBe(3)
    expect(diaryDateStats(recorded('2023-12-31', '2024-01-01')).longest).toBe(2)
  })

  it('无记录区间只显示缺失的日期，排除前后有图的两天', () => {
    expect(diaryDateStats(recorded('2023-05-30', '2024-02-29'))).toMatchObject({
      gapDays: 274,
      gapFrom: '2023-05-31',
      gapTo: '2024-02-28',
    })
    expect(diaryDateStats(recorded('2024-01-01', '2024-01-03'))).toMatchObject({
      gapDays: 1,
      gapFrom: '2024-01-02',
      gapTo: '2024-01-02',
    })
  })

  it('使用校对后的日期与实际发布日期比较，同年跨月和跨年互不重复', () => {
    const stats = diaryDateStats([
      { iso: '2021-12-31', publishedAt: '2022-01-01', confirmed: true },
      { iso: '2022-06-30', publishedAt: '2022-08-02', confirmed: true },
      { iso: '2022-07-01', publishedAt: '2022-07-11', confirmed: true },
      { iso: '', publishedAt: '2022-06-30', confirmed: false },
      { iso: '2022-06-20', confirmed: false },
    ])
    expect(stats).toMatchObject({ rolloverMonth: 1, rolloverYear: 1 })
  })

  it('缺失和无效日期不计入日数、连续天数、日均或最活跃月份', () => {
    const result = diaryDateStats([
      ...recorded('', '2023-02-29', 'bad'),
      { iso: '2024-03-01', confirmed: false },
    ])
    expect(result).toMatchObject({
      confirmed: 0,
      missing: 3,
      inferredItems: 1,
      average: 1,
      longest: 1,
      drawingDays: 1,
    })
    expect(diaryDateStats(recorded(''))).toMatchObject({
      topMonth: null,
      topYear: null,
      average: null,
      drawingDays: 0,
      longest: 0,
      years: [],
      gapDays: 0,
    })
    expect(diaryDateStats([]).missing).toBe(0)
  })
})
