import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { archiveFilters, archiveRows, prepareWorks, type Artwork } from '../src/lib/archive'

const works: Artwork[] = JSON.parse(
  readFileSync(new URL('../public/art-media/index.json', import.meta.url), 'utf8'),
)
const index = prepareWorks(works)
const find = (q: string) =>
  archiveRows(index, archiveFilters(new URLSearchParams({ site: 'Pixiv', q })))

describe('Pixiv 旧作与出处', () => {
  it('可按作品号、日文标题和中文标签查到同一组滑雪板照片，保留截图与页序说明', () => {
    const result = find('7962984')
    expect(find('滑雪板')).toEqual(result)
    expect(find('ゆるゆりスノボ')).toEqual(result)
    expect(result.map(({ source }) => [source.part, source.presentation])).toEqual([
      [1, 'page'],
      [2, 'sequence'],
      [3, 'sequence'],
    ])
    expect(result[0].source.small).toBe(true)
    for (const { source } of result) {
      expect(source).toMatchObject({
        date: '2010-01-02',
        postedJst: '13:21',
        count: 3,
        reference: 'https://news.gamme.com.tw/1465008',
      })
    }
  })

  it('旧个人站的同图沿用原链接，不推测 Pixiv 投稿日期或页数', () => {
    const result = find('3087174')
    expect(result).toHaveLength(1)
    const { work, source } = result[0]
    expect(work.id).toBe('9f4d5caf3755370eb95b')
    expect(work.sources).toContainEqual(expect.objectContaining({ site: 'Website', key: '572347' }))
    expect(source.reference).toBe('https://e-shuushuu.net/images/143542')
    expect(source.date).toBeUndefined()
    expect(source.count).toBeUndefined()
  })

  it('原图快照从第 1 页开始编号，投稿时间以日本时间显示', () => {
    const page = find('60703478').find(({ source }) => source.part === 17)
    expect(page?.source).toMatchObject({ count: 19, via: 'snapshot', postedJst: '19:03' })
    expect(page?.source.reference).toMatch(/\/artworks\/60703478$/)
    const second = find('60703531').find(({ source }) => source.part === 12)
    expect(second?.source).toMatchObject({ via: 'snapshot', postedJst: '19:06' })
    expect(second?.work).toMatchObject({ w: 817, h: 886 })
    expect(find('64404329')[0].source).toMatchObject({ date: '2017-08-14', postedJst: '04:28' })
  })

  it.each([
    ['60703531', 18],
    ['60703092', 16],
  ] as const)('按 Pixiv 作品号 %s 翻阅时保留完整页序', (key, count) => {
    const album = find(key)
    expect(album.map(({ source }) => source.part)).toEqual(
      Array.from({ length: count }, (_, i) => i + 1),
    )
    expect(album.every(({ source }) => source.count === count && source.key === key)).toBe(true)
    expect(album[8].source).toMatchObject({ part: 9, via: 'snapshot' })
  })

  it('2016年いろいろ 的 19 张图片顺序完整，原有末页链接和 X 对照不变', () => {
    const album = find('60703478')
    expect(album.map(({ source }) => source.part)).toEqual(
      Array.from({ length: 19 }, (_, i) => i + 1),
    )
    expect(album[18].work.id).toBe('20aed000e632996c82d8')
    expect(album[18].source).toMatchObject({ via: 'snapshot', xMatch: '704470348960395264_1' })
  })
})
