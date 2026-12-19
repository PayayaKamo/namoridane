import { describe, it, expect } from 'vitest'
import { archiveRows, prepareWorks, type ArchiveSource, type Artwork } from '../src/lib/archive'

const sample = (id: string, sources: ArchiveSource[]): Artwork => ({ id, sources, w: 30, h: 40 })
const pix: ArchiveSource = {
  site: 'Pixiv',
  key: '20959870',
  date: '2011-08-10',
  url: 'https://www.pixiv.net/artworks/20959870',
  category: 'Pixiv 作品',
  title: '最近のtwipicまとめ',
  count: 11,
}
const tw: ArchiveSource = {
  site: 'Twitpic',
  key: '60oxlx',
  date: '2011-08-04',
  url: 'https://twitpic.com/60oxlx',
  category: '旧站资料',
  title: '渡せない',
}
const index = prepareWorks([
  sample('one', [tw, { ...pix, part: 4 }]),
  sample('two', [{ ...pix, part: 3 }]),
  sample('unknown', [{ ...pix, key: '123', date: undefined }]),
  sample('early', [{ ...tw, key: '456', date: '2009-12-20' }]),
])
const empty = { q: '', site: '', category: '', year: '', ascending: false }
describe('档案浏览', () => {
  it('同一张图保留两个出处，筛选后使用相应的日期和标题', () => {
    expect(archiveRows(index, empty)).toHaveLength(4)
    expect(archiveRows(index, { ...empty, site: 'Pixiv', q: '渡せない' })).toHaveLength(0)
    expect(
      archiveRows(index, { ...empty, site: 'Pixiv', year: '2011' }).map((x) => x.source.part),
    ).toEqual([3, 4])
    expect(archiveRows(index, { ...empty, site: 'Twitpic', year: '2011' })[0].source.date).toBe(
      '2011-08-04',
    )
  })
  it('画幅一致的两个版本可以相互切换，同一张展示图不会指向自身', () => {
    const other = { ...pix, twitpic: tw.key }
    const a = sample('a', [tw])
    const b = sample('b', [other])
    const { variants } = prepareWorks([a, b])
    expect(variants.get(a)).toEqual([{ work: b, source: other }])
    expect(variants.get(b)).toEqual([{ work: a, source: tw }])
    expect(prepareWorks([sample('one', [tw, other])]).variants.size).toBe(0)
  })
  it('多图 X 帖中的比对只指向对应的图片序号', () => {
    const source = { ...tw, site: 'X' as const, key: '12', count: 2 }
    const images = [1, 2].map((part) => sample('x' + part, [{ ...source, part }]))
    const album = sample('album', [{ ...pix, xMatch: '12_2' }])
    const { variants } = prepareWorks([...images, album])
    expect(variants.has(images[0])).toBe(false)
    expect(variants.get(album)?.[0].work.id).toBe('x2')
    expect(variants.get(images[1])?.[0].work.id).toBe('album')
  })
  it('兼容全角编号、空格、大小写与组合词，按原页序排列', () => {
    const rows = archiveRows(index, { ...empty, q: '  ２０９５９８７０  TWIPIC  ' })
    expect(rows.map((x) => x.work.id)).toEqual(['two', 'one'])
    expect(index.groups.get('Pixiv/20959870')?.map((x) => x.source.part)).toEqual([3, 4])
  })
  it('日期不明可单独检索，在正序和倒序中都放在末尾', () => {
    for (const ascending of [true, false]) {
      expect(archiveRows(index, { ...empty, ascending }).at(-1)?.work.id).toBe('unknown')
    }
    expect(archiveRows(index, { ...empty, year: 'unknown' }).map((x) => x.work.id)).toEqual([
      'unknown',
    ])
    expect(
      archiveRows(index, { ...empty, category: '旧站资料', ascending: true }).map((x) => x.work.id),
    ).toEqual(['early', 'one'])
  })
})
