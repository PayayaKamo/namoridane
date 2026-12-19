import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  filterNotes,
  prepareNotes,
  noteExcerpt,
  notePath,
  translatorNotes,
  type NoteArticle,
} from '../src/lib/notes'

const articles: NoteArticle[] = JSON.parse(
  readFileSync(new URL('../public/notes-data/index.json', import.meta.url), 'utf8'),
)
const index = prepareNotes(articles)
const find = (query: Record<string, string>) => filterNotes(index, new URLSearchParams(query))
const opening = articles.find((a) => a.key === 'n56ffab578a71')!

describe('随笔目录与阅读', () => {
  it('同时匹配中日文、标题、段落与不同字宽的英文', () => {
    expect(find({ q: '絵日記 绘日记 妙蛙花' }).map((a) => a.key)).toContain('nfbedebedff43')
    expect(find({ q: '  开张啦　ｉＮｓｔａＧｒａｍ  ' })).toContain(opening)
    expect(find({ q: '开张啦 impossible-match' })).toHaveLength(0)
  })
  it('搜索结果显示最先命中的正文、图注或手写字', () => {
    expect(noteExcerpt(opening, 'zh', '好きなゲーム')).toEqual({
      lang: 'ja',
      text: '好きなゲームや映画のこと',
    })
    expect(find({ q: '咩咩启示录' })).toContain(opening)
    expect(noteExcerpt(opening, 'ja', '咩咩启示录')).toEqual({
      lang: 'zh',
      text: '去年迷上的游戏，《咩咩启示录》。',
    })
    expect(noteExcerpt(opening, 'zh', '')).toEqual({ lang: 'zh', text: opening.blocks[0].zh })
  })
  it('月份、年份与主题叠加，排序不改动索引', () => {
    const matching = find({ year: '2024', month: '12', tag: '画画' })
    expect(matching.length).toBeGreaterThan(0)
    expect(matching.every((a) => a.tag === '画画' && a.date.startsWith('2024-12-'))).toBe(true)
    expect(find({ year: '1990' })).toEqual([])
    expect(find({})).toEqual([...articles].reverse())
    expect(find({ order: 'asc' })).toEqual(articles)
    expect(index.map((r) => r.article)).toEqual(articles)
  })
  it('翻页保留搜索条件，移除只对上一页有效的阅读位置', () => {
    const params = new URLSearchParams({
      q: '本 + 料理',
      year: '2024',
      month: '04',
      order: 'asc',
      tag: '吃喝',
      focus: 'old',
      resume: '1',
      search: '1',
    })
    const path = notePath(opening.key, params)
    const [pathname, query] = path.split('?')
    expect(pathname).toEqual('/notes/n56ffab578a71/')
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      q: '本 + 料理',
      year: '2024',
      month: '04',
      order: 'asc',
      tag: '吃喝',
    })
    const list = notePath('', params, { month: '', focus: opening.key })
    expect(list).toContain('focus=' + opening.key)
    expect(list).not.toContain('month=')
    expect(notePath()).toBe('/notes/')
    expect(params.get('month')).toEqual('04')
  })
  it('每条译注只出现在相关标题或正文段落的首次提及处', () => {
    for (const article of articles) {
      const groups = translatorNotes(article)
      expect(Array.from(groups.values()).flat()).toHaveLength(article.notes.length)
      for (const [index, notes] of groups) {
        const text = index === -1 ? article.title.zh : article.blocks[index].zh
        for (const n of notes) expect(text).toContain(n.term)
      }
    }
  })
})
