import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { archiveSites, mediaUrl, type Artwork } from '../src/lib/archive'

const root = fileURLToPath(new URL('../public/art-media/', import.meta.url))
const sites = {
  X: 'https://x.com/_namori_/status/',
  Threads: 'https://www.threads.com/@namoridane/post/',
  note: 'https://note.com/namoridane/n/',
  Pixiv: 'https://www.pixiv.net/artworks/',
  Twitpic: 'https://twitpic.com/',
  DrawTwit: 'http://drawtwit.com/',
  Website: 'http://www.geocities.jp/elegy_syndrome/',
}
const fields = new Set([
  'site',
  'key',
  'url',
  'title',
  'category',
  'series',
  'tags',
  'date',
  'basis',
  'part',
  'count',
  'via',
  'reference',
  'postedJst',
  'presentation',
  'small',
  'related',
  'inferred',
  'twitpic',
  'xMatch',
  'clip',
])

const items: Artwork[] = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'))

describe('公开作品档案', () => {
  it('按图片 ID 去重，合并同图的不同出处', () => {
    expect(items.length).toBeGreaterThan(0)
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length)
    const platforms = new Set<string>()
    const xImages = new Set(
      items.flatMap((item) =>
        item.sources.filter((s) => s.site === 'X').map((s) => s.key + '_' + (s.part ?? 1)),
      ),
    )
    const references = new Set(
      items.flatMap((item) => item.sources.filter((s) => s.site === 'Twitpic').map((s) => s.key)),
    )
    for (const { id, sources } of items) {
      assert.match(id, /^[0-9a-f]{20}$/)
      assert.ok(Array.isArray(sources) && sources.length > 0, id)
      const seen = new Set<string>()
      for (const { site, key, part, twitpic, xMatch } of sources) {
        if (xMatch) {
          assert.equal(site, 'Pixiv')
          assert.ok(xImages.has(xMatch), id)
        }
        if (twitpic) {
          assert.equal(site, 'Pixiv')
          assert.ok(references.has(twitpic), id)
        }
        platforms.add(site)
        const ref = JSON.stringify([site, key, part])
        assert.ok(!seen.has(ref), id + ' 重复来源 ' + ref)
        seen.add(ref)
      }
    }
    expect(platforms).toEqual(new Set(archiveSites))
    expect(items.some(({ sources }) => new Set(sources.map((s) => s.site)).size > 1)).toBe(true)
  })

  it('仅包含公开字段，文案不含本地路径、缓存位置或媒体直链', () => {
    const privatePath =
      /\\|[a-z]:\/|file:|^\/|\/(?:Users|home|tmp)\/|(?:^|\s)\.\.?\/|(?:\.cache|原图|图片|维护|_なもり)\//i
    for (const item of items) {
      assert.deepEqual(Object.keys(item).sort(), ['h', 'id', 'sources', 'w'])
      for (const src of item.sources) {
        assert.ok(src.category?.trim(), item.id)
        if (src.basis !== undefined) {
          assert.ok(src.date && ['estimated', 'index', 'upload'].includes(src.basis), item.id)
        }
        if (src.via !== undefined) assert.ok(['snapshot', 'copy'].includes(src.via), item.id)
        for (const [name, value] of Object.entries(src)) {
          assert.ok(fields.has(name), item.id + ' 未公开字段 ' + name)
          if (name === 'part' || name === 'count') {
            assert.ok(Number.isInteger(value) && value > 0, item.id)
          } else if (name === 'small' || name === 'inferred') {
            assert.equal(typeof value, 'boolean', item.id)
          } else {
            assert.equal(typeof value, 'string', item.id)
            if (name !== 'url' && name !== 'related' && name !== 'reference') {
              assert.doesNotMatch(value, privatePath, item.id)
              assert.doesNotMatch(value, /https?:\/\//i, item.id)
            }
          }
        }
        if (src.postedJst !== undefined) {
          assert.ok(src.site === 'Pixiv' && src.date && !src.basis, item.id)
          assert.match(src.postedJst, /^(?:[01]\d|2[0-3]):[0-5]\d$/, item.id)
        }
        if (src.presentation !== undefined) {
          assert.ok(src.site === 'Pixiv' && src.reference && src.part, item.id)
          assert.ok(['page', 'sequence'].includes(src.presentation), item.id)
        }
        // 部分旧作只知道总页数，不能把未知页码强行设为首页。
        if (src.part !== undefined) assert.ok(src.part <= (src.count ?? 0), item.id)
        if (src.date !== undefined) {
          assert.match(src.date, /^\d{4}-\d{2}-\d{2}$/, item.id)
          assert.equal(new Date(src.date).toISOString().slice(0, 10), src.date, item.id)
        }
      }
    }
  })

  it('来源链接只指向对应站点的公开作品，关联链接只指向作者的 X 原帖', () => {
    for (const { id, sources } of items) {
      for (const src of sources) {
        assert.ok(archiveSites.includes(src.site), id)
        assert.match(src.key, /^[A-Za-z0-9_-]+$/, id)
        const base = sites[src.site]
        if (src.site === 'Website') {
          // 旧站编号来自存档，网址保留旧站原有的目录和图片文件名。
          assert.ok(src.url.startsWith(base), id)
          assert.match(src.url.slice(base.length), /^(?:[\w-]+\/)*[\w-]+\.(?:png|jpe?g)$/i, id)
        } else {
          assert.equal(src.url, base + src.key, id)
        }
        if (src.clip) {
          assert.match(src.clip, /^[a-zA-Z0-9_-]+$/)
          assert.ok(src.site === 'X' || src.site === 'Pixiv')
        }
        if (src.inferred) assert.ok(src.related, id)
        if (src.reference !== undefined) {
          assert.equal(src.site, 'Pixiv', id)
          const archive =
            /^https:\/\/web\.archive\.org\/web\/\d{14}\/(https:\/\/www\.pixiv\.net\/artworks\/\d+)$/
          assert.ok(
            src.reference === 'https://pixiv.navirank.com/id/' + src.key + '/' ||
              src.reference.match(archive)?.[1] === src.url ||
              (src.key === '7962984' && src.reference === 'https://news.gamme.com.tw/1465008') ||
              (src.key === '3087174' && src.reference === 'https://e-shuushuu.net/images/143542'),
            id,
          )
        }
        if (src.related !== undefined) {
          assert.match(src.related, /^https:\/\/x\.com\/_namori_\/status\/\d+$/, id)
        }
      }
    }
  })

  it.each([
    ['t', 360],
    ['p', 1120],
  ] as const)(
    '%s 目录只含索引对应的 WebP，尺寸与展示规格一致',
    async (level, limit) => {
      const dir = join(root, level)
      const files = readdirSync(dir, { withFileTypes: true })
      const byName = new Map(items.map((item) => [item.id + '.webp', item]))
      expect(files.map((file) => file.name).sort()).toEqual([...byName.keys()].sort())
      // 对照 WebP 容器长度和元数据，无需解码像素，也不读取原始归档。
      for (const file of files) {
        assert.ok(file.isFile(), file.name)
        const item = byName.get(file.name)!
        const path = 'art-media/' + level + '/' + file.name
        assert.equal(mediaUrl(item, level === 'p'), import.meta.env.BASE_URL + path)
        const data = readFileSync(join(dir, file.name))
        assert.equal(data.readUInt32LE(4) + 8, data.length, path)
        const { format, width, height } = await sharp(data).metadata()
        assert.equal(format, 'webp', file.name)
        assert.ok(width > 0 && height > 0 && Math.max(width, height) <= limit, file.name)
        if (level === 'p') {
          assert.equal(width, item.w, file.name)
          assert.equal(height, item.h, file.name)
        }
      }
    },
    30000,
  )
})
