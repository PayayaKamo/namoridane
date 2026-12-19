import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Artwork } from '../src/lib/archive'
import { noteTags, type NoteArticle } from '../src/lib/notes'

const raw = readFileSync(new URL('../public/notes-data/index.json', import.meta.url), 'utf8')
const articles: NoteArticle[] = JSON.parse(raw)
const archive: Artwork[] = JSON.parse(
  readFileSync(new URL('../public/art-media/index.json', import.meta.url), 'utf8'),
)

describe('随笔双语索引', () => {
  it('文章编号连续、日期有序，原帖地址与作品档案中的 note 编号一一对应', () => {
    const keys = new Set(
      archive.flatMap((work) => work.sources.filter((s) => s.site === 'note').map((s) => s.key)),
    )
    assert.ok(articles.length > 0)
    articles.forEach((a, index) => {
      assert.equal(a.index, index + 1)
      assert.match(a.key, /^n[0-9a-f]{12}$/)
      assert.ok(keys.delete(a.key), a.key)
      assert.equal(a.url, 'https://note.com/namoridane/n/' + a.key)
      assert.equal(new Date(a.date).toISOString().slice(0, 10), a.date)
      if (index) assert.ok(a.date >= articles[index - 1].date)
      assert.ok(a.title.ja.trim() && a.title.zh.trim())
      assert.ok(noteTags.includes(a.tag), a.tag)
    })
    expect(keys.size).toBe(0)
  })

  it('每张封面、正文插图和图序均与同一篇文章的档案来源相符', () => {
    const ledger = new Map(
      archive.flatMap((work) =>
        work.sources
          .filter((s) => s.site === 'note')
          .map((s) => [s.key + '/' + s.part, { work, s }] as const),
      ),
    )
    for (const a of articles) {
      const images = [a.cover, ...a.blocks.filter((block) => block.type === 'image')]
      images.forEach(({ id, w, h }, index) => {
        const ref = a.key + '/' + (index + 1)
        const row = ledger.get(ref)
        assert.ok(row, ref)
        assert.equal(row.s.count, images.length)
        assert.equal(row.s.date, a.date)
        assert.equal(row.s.title, a.title.ja)
        assert.equal(row.s.tags, a.tag)
        assert.equal(row.s.category, index === 0 ? '文章封面' : '随笔插图')
        assert.equal(row.work.id, id)
        assert.equal(row.work.w, w)
        assert.equal(row.work.h, h)
        ledger.delete(ref)
      })
    }
    expect(ledger.size).toBe(0)
  })

  it('中文和日文段落、图注逐块对齐，译注可定位到正文或标题', () => {
    for (const a of articles) {
      const chinese = [a.title.zh, ...a.blocks.map((b) => b.zh)].join('\n')
      assert.ok(a.blocks.some((b) => b.type === 'p'))
      for (const block of a.blocks) {
        assert.equal(!!block.zh.trim(), !!block.ja.trim())
        if (block.type === 'p') {
          assert.ok(block.zh.trim())
          for (const link of block.links ?? []) {
            assert.ok(block.ja.includes(link.label))
            assert.equal(new URL(link.url).protocol, 'https:')
          }
        } else {
          assert.equal(block.type, 'image')
          if ('handwriting' in block) assert.ok(block.handwriting?.trim())
        }
      }
      for (const note of a.notes) {
        assert.ok(note.text.trim() && note.term.trim() && chinese.includes(note.term), a.key)
        if (note.url) assert.equal(new URL(note.url).protocol, 'https:')
      }
    }
  })

  it('纯图片不占译文序号，保留图注、手写字翻译和带来源的译注', () => {
    const opening = articles.find((a) => a.key === 'n56ffab578a71')
    expect(opening?.blocks[3]).toMatchObject({
      type: 'image',
      ja: '好きなゲームや映画のこと',
      zh: '聊聊喜欢的游戏和电影啦，',
      handwriting: '去年迷上的游戏，《咩咩启示录》。',
    })
    const last = articles.find((a) => a.key === 'nb2b6f48262f1')
    expect(last?.blocks[0]).toMatchObject({
      type: 'image',
      ja: '',
      zh: '',
      handwriting: '吸溜溜～',
    })
    expect(last?.blocks[1].zh).toContain('2025')
    expect(last?.notes[0].url).toMatch(/^https:\/\/ouchidewashoku\.maff\.go\.jp\//)
  })

  it('发布索引不含本地路径、编辑辅助数据、图床直链或原始 HTML', () => {
    const privateField =
      /\b[A-Z]:[\\/]|file:|\.work[\\/]|译稿[\\/]|原图[\\/]|assets\.st-note\.com|<[^>]+>|"(?:html|gist|plain|practice|page|sha256|path)":/i
    expect(raw.match(privateField)?.[0]).toBeUndefined()
  })
})
