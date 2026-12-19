/**
 * One-time offline importer. Only the WebP renditions and public manifest are versioned.
 * The Pages build does not depend on Python, sibling folders or a network connection.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = path.join(root, 'public', 'art-media')
const source = JSON.parse(await fs.readFile(path.join(root, '.cache/artwork-sources.json'), 'utf8'))
const ids = new Set()
const records = []
const hosts = new Set([
  'x.com',
  'www.threads.com',
  'note.com',
  'www.pixiv.net',
  'twitpic.com',
  'drawtwit.com',
  'www.geocities.jp',
])
for (const { sha, sources } of source) {
  const id = sha.slice(0, 20)
  if (!/^[0-9a-f]{20}$/.test(id) || ids.has(id) || !sources.length)
    throw new Error('Unexpected artwork ID ' + id)
  ids.add(id)
  for (const src of sources) {
    if (src.reference) {
      const { hostname, pathname, protocol, port, username, password, search, hash } = new URL(
        src.reference,
      )
      const valid =
        (hostname === 'pixiv.navirank.com' && pathname === '/id/' + src.key + '/') ||
        (hostname === 'web.archive.org' &&
          /^\/web\/\d{14}\/https:\/\/www\.pixiv\.net\/artworks\/\d+$/.test(pathname) &&
          pathname.endsWith('/' + src.key)) ||
        (hostname === 'news.gamme.com.tw' && /^\/\d+$/.test(pathname)) ||
        (hostname === 'e-shuushuu.net' && /^\/images\/\d+$/.test(pathname))
      if (
        src.site !== 'Pixiv' ||
        !valid ||
        protocol !== 'https:' ||
        port ||
        username ||
        password ||
        search ||
        hash
      )
        throw new Error('Unexpected reference for ' + id)
    }
    for (const url of [src.url, src.related].filter(Boolean)) {
      const loc = new URL(url)
      if (
        !hosts.has(loc.hostname) ||
        loc.username ||
        loc.password ||
        loc.search ||
        !/^https?:$/.test(loc.protocol)
      )
        throw new Error('Unexpected link for ' + id)
    }
  }
  records.push({ id, sources })
}
for (const folder of ['t', 'p']) await fs.mkdir(path.join(out, folder), { recursive: true })
const steps = [
  ['t', 360, 76],
  ['p', 1120, 82],
]
const pending = Array.from(source.keys())
const previous = JSON.parse(
  await fs.readFile(path.join(out, 'index.json'), 'utf8').catch((e) => {
    if (e.code === 'ENOENT') return '[]'
    throw e
  }),
)
const existing = new Map(previous.map((x) => [x.id, x]))
let generated = 0
async function worker() {
  let n
  while ((n = pending.shift()) !== undefined) {
    const { id } = records[n]
    const old = existing.get(id)
    if (
      old &&
      !process.argv.includes('--force') &&
      (
        await Promise.all(
          steps.map(([level]) =>
            fs.stat(path.join(out, level, id + '.webp')).then(
              (s) => s.size > 0,
              () => false,
            ),
          ),
        )
      ).every(Boolean)
    ) {
      Object.assign(records[n], { w: old.w, h: old.h })
      continue
    }
    const input = await fs.readFile(source[n].path)
    if (createHash('sha256').update(input).digest('hex') !== source[n].sha)
      throw new Error('Archive input changed for ' + id)
    for (const [level, size, quality] of steps) {
      const file = path.join(out, level, id + '.webp')
      const data = await sharp(input)
        .rotate()
        .resize(size, size, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality, effort: 4 })
        .toFile(file)
      if (level === 'p') Object.assign(records[n], { w: data.width, h: data.height })
    }
    if (++generated % 200 === 0) console.log('Encoded', generated)
  }
}
sharp.concurrency(2)
await Promise.all(Array.from({ length: 4 }, worker))
// Some files differ only in source metadata. Collapse byte-identical previews while keeping
// every source and page association. Never touch files outside this importer's output tree.
const unique = new Map()
for (const record of records) {
  const preview = await fs.readFile(path.join(out, 'p', record.id + '.webp'))
  const digest = createHash('sha256').update(preview).digest('hex')
  const present = unique.get(digest)
  if (present) {
    present.sources.push(...record.sources)
    ids.delete(record.id)
  } else unique.set(digest, record)
}
const archive = [...unique.values()]
await fs.writeFile(path.join(out, 'index.json'), JSON.stringify(archive) + '\n')
console.log(
  'Published assets',
  archive.length,
  'combined',
  records.length - archive.length,
  'generated',
  generated,
)
// Only remove generated files identified in the current or previous manifest.
for (const old of [...previous, ...records]) {
  if (!ids.has(old.id) && /^[a-f0-9]{20}$/.test(old.id)) {
    for (const [level] of steps)
      await fs.rm(path.join(out, level, old.id + '.webp'), { force: true })
  }
}
