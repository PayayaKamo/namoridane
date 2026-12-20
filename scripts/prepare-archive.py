"""Collect public metadata from the author's local archives. No network access."""
import argparse
import hashlib
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

PROJECT = Path(__file__).resolve().parents[1]
CACHE = PROJECT / '.cache' / 'artwork-sources.json'

# Keep these legacy files with uncertain suitability in the private collection.
# Use digests so a second credit for the same image cannot reintroduce it.
LOCAL_ONLY = {
    'c682bf90abddec6140da943e172e3c9cee0c905a3af03bf9ac8e796a005da054',
    'ff83833d6e87269c757f9819290ea0876cc8b324f3eceb0474be5becf56121f7',
    '8dfc1da1fcf8878f40dd5b3859df2fcde1563a1652ed4b89437097b8d17e1252',
    '84a9bfeaa99b42e5490775ef9d5c63a3c9e5a4c2c9efb443179e59f7a319c4a2',
    '915f2071ca0e506bcb4bb2067bf50c9bb3ba38e25dd8d470c509b409a0178264',
}


def rows(path):
    with path.open(encoding='utf-8-sig') as source:
        for line in source:
            if line.strip():
                yield json.loads(line)


class NoteReader(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_data = False
        self.data = ''
        self.images = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'script' and attributes.get('id') == 'data':
            self.in_data = True
        if tag == 'img' and attributes.get('src'):
            self.images.append(unquote(attributes['src']))

    def handle_endtag(self, tag):
        if tag == 'script':
            self.in_data = False

    def handle_data(self, data):
        if self.in_data:
            self.data += data


def clean_title(t):
    # Keep the visible caption, never URLs containing media signatures or tracking parameters.
    text = re.sub(r'https?://\S+', '', t or '')
    # Use a wide slash in this kaomoji, keeping path separators out of the manifest.
    text = text.replace(r"*\('▽')/*", "*＼('▽')／*")
    return ' '.join(text.split())[:240]


def pixiv_details(row):
    # Retain only verified timing and public references. Some original posts are no longer live.
    meta = row['metadata']
    key = row['key']
    reference = meta.get('reference_url')
    if not reference:
        if meta.get('metadata_source') == f'https://pixiv.navirank.com/id/{key}/':
            reference = meta['metadata_source']
        elif re.fullmatch(r'https://web\.archive\.org/web/\d{14}id_/https://www\.pixiv\.net/artworks/' + re.escape(key), meta.get('metadata_source', '')):
            reference = meta['metadata_source'].replace('id_/', '/')
    posted = meta.get('created_at_jst', '')
    if posted and not re.fullmatch(re.escape(row['date']) + r'T\d\d:\d\d(?::\d\d)?\+09:00', posted):
        raise ValueError(f'Unexpected Pixiv timestamp for {key}')
    return dict(reference=reference, postedJst=posted[11:16], presentation=meta.get('presentation'),
                tags=meta.get('search_tags'))


def verified_clips(x):
    # Keep the archive's paths and signed CDN URLs out of the public manifest.
    posts = {r['id']: r['date'] for r in rows(x/'推文/tweets.jsonl')
             if r['author_id'] == '96221501' and r.get('has_video')}
    for video in rows(x/'视频补存/视频索引.jsonl'):
        if video['status'] != '已核验':
            continue
        key = video['id']
        if (not re.fullmatch(r'\d{1,21}', key) or posts.get(key) != video['date']
                or video['url'] != 'https://x.com/_namori_/status/' + key
                or video['kind'] not in ('video', 'animated_gif')):
            raise ValueError(f'Unexpected clip record for {key}')
        name = video['date'] + '_' + key
        files = {
            f'动图/{name}.mp4': f'缩略图/X动图/{key}.jpg',
            f'视频补存/{name}.mp4': f'视频补存/封面/{name}.jpg',
        }
        path = (x/video['path']).resolve()
        if (video['path'] not in files or video['poster'] != files[video['path']]
                or not path.is_relative_to(x.resolve()) or not path.is_file()
                or path.stat().st_size != video['size']
                or hashlib.sha256(path.read_bytes()).hexdigest() != video['sha256']):
            raise ValueError(f'Unexpected clip file for {key}')
        yield video, dict(path=str(path), sha=video['sha256'])


def collect(root):
    items = {}
    sites = Counter()
    x = root / 'X_なもり'
    x_by_path = {}

    def add(folder, filename, source, expected=None, movie=None):
        image = (folder / filename).resolve()
        if not image.is_relative_to(folder.resolve()) or not image.is_file():
            raise ValueError(filename)
        sha = hashlib.sha256(image.read_bytes()).hexdigest()
        if expected and sha != expected:
            raise ValueError(f'Checksum mismatch for {filename}')
        if sha in LOCAL_ONLY:
            return
        parsed = urlsplit(source['url'])
        if parsed.scheme not in ('http', 'https') or parsed.username or parsed.password or parsed.query:
            raise ValueError(f'Unexpected source URL for {filename}')
        date = source.get('date')
        if date and not re.fullmatch(r'\d{4}-\d\d-\d\d', date):
            raise ValueError(date)
        source['title'] = clean_title(source.get('title'))
        public = {k: v for k, v in source.items() if v}
        item = items.setdefault(sha, dict(path=str(image), sha=sha, sources=[]))
        if movie:
            if item.setdefault('movie', movie) != movie:
                raise ValueError(f'Conflicting media for {filename}')
        if public not in item['sources']:
            item['sources'].append(public)
            sites[source['site']] += 1

    for site, folder in [('X', x), ('Threads', root/'Threads_なもり')]:
        for r in rows(folder/'索引/images.jsonl'):
            if r.get('attribution') == '他人配图':
                continue
            source = dict(site=site, key=r.get('tweet_id') or r['code'], date=r['date'],
                          url=r['url'], title=r.get('text') or (r.get('alt') if site == 'X' else ''),
                          part=r['index'] if r['post_images'] > 1 else None,
                          count=r['post_images'] if r['post_images'] > 1 else None,
                          category=r['category'], series=r['series'], tags=r['tags'],
                          basis='estimated' if r.get('date_source') == '帖号推算' else '',
                          related=r.get('x_url') if r.get('x_match') == '与 X 同图' else '')
            add(folder, r['path'], source, r['sha256'])
            if site == 'X':
                x_by_path[r['path']] = r
                # A visual match can still reference the checked copy predating an upgrade.
                earlier = r.get('earlier_copy')
                if earlier and earlier['tweet_id'] == r['tweet_id'] and earlier['index'] == r['index']:
                    x_by_path[earlier['path']] = r

    note = root/'note_なもり'
    reader = NoteReader()
    reader.feed((note/'随笔与绘日记.html').read_text('utf8'))
    for entry in json.loads(reader.data):
        content = NoteReader()
        content.feed(entry['html'])
        paths = [entry.get('cover'), *content.images]
        for pos, file in enumerate(paths):
            if file:
                add(note, file, dict(site='note', key=entry['key'], url=entry['url'], date=entry['date'],
                                     title=entry['title'], category='文章封面' if pos == 0 else '随笔插图',
                                     part=pos+1, count=len(paths), tags=entry['tag']))

    external = list(rows(x/'外链图片/records.jsonl'))
    motion = {r['metadata']['video_info']['id']:r for r in external if r['metadata'].get('frame_archive')}
    for v, movie in verified_clips(x):
        key = v['id']
        art = motion.get(key)
        category = '动图封面' if v['kind'] == 'animated_gif' else '视频'
        clip = movie['sha'][:20]
        add(x, v['poster'], dict(site='X', key=key, date=v['date'], url=v['url'], category=category,
                                 title=(art or {}).get('title') or v['text'], clip=clip),
            v['poster_sha256'], movie)
        if art:
            add(x, v['poster'], dict(site='Pixiv', key=art['key'], date=art['date'],
                                     basis=None if art['date_basis']=='投稿时间' else 'index', url=art['url'],
                                     **pixiv_details(art), title=art['title'], category=category,
                                     clip=clip, inferred=True, related=v['url']), v['poster_sha256'])
    twitpic = {r['key']: r for r in external if r['platform'] == 'Twitpic'
               and r.get('path') and r['association'] != '他人作品'}
    for r in external:
        if not r.get('path') or r['association'] == '他人作品' or r['metadata'].get('local_only'):
            continue
        meta = r['metadata']
        site = r['platform']
        date = r['date']
        page = r['page']
        basis = None
        if site == 'Pixiv' and date and r['date_basis'] != '投稿时间':
            basis = 'index'
        if r['date_basis'] == '图床时间':
            basis = 'upload'
        tid = next(iter(r.get('ids') or r.get('same') or []), None)
        title = r['title'] if site != '个人站' else ''
        counterpart = None
        if site == 'Pixiv' and (meta.get('twitpic_similarity') or 0) >= 99 and 'twitpic_check' not in meta:
            match = twitpic.get(Path(meta['twitpic_file']).stem)
            if match and abs(match['width'] * r['height'] / (match['height'] * r['width']) - 1) <= 0.012:
                counterpart = match['key']
                label = clean_title(match['title'])
                if label and label != title:
                    title = ' · '.join(filter(None, [label[:64], title]))
        x_match = None
        if site == 'Pixiv' and (meta.get('x_similarity') or 0) >= 99 and 'x_check' not in meta:
            other = x_by_path.get(meta.get('x_file'))
            if (other and other['url'] == meta.get('x_link') and
                    abs(other['width'] * r['height'] / (other['height'] * r['width']) - 1) <= 0.012):
                x_match = f"{other['tweet_id']}_{other['index']}"
        source = dict(site='Website' if site == '个人站' else site, key=r['key'], xMatch=x_match,
                      title=title, url=r['url'], twitpic=counterpart,
                      date=date, basis=basis, category='旧站资料' if site!='Pixiv' else 'Pixiv 作品',
                      part=page+1 if page is not None and (r['page_count'] or 0)>1 else None,
                      count=r['page_count'] if (r['page_count'] or 0)>1 else None,
                      small=r['status']=='仅缩小版',
                      via='snapshot' if r['origin'].startswith('Wayback') else 'copy',
                      related=f'https://x.com/_namori_/status/{tid}' if tid else '',
                      inferred=bool(tid and not r.get('ids')))
        if site == 'Pixiv':
            source.update(pixiv_details(r))
            # A newly located original can differ only in JPEG metadata. Reuse the
            # published copy if the offline comparison verified identical pixels.
            prior = next((v for v in meta.get('alternates', []) if v.get('retain_public_image')), None)
            if prior and prior.get('recovered_page') == page:
                add(x, prior['alternate_path'], source, prior['sha256'])
                continue
        add(x,r['path'],source,r['sha256'])

    print('Public source records', dict(sites), 'unique files', len(items))
    return list(items.values())


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('root', type=Path, default=PROJECT.parent, nargs='?')
    entries = collect(parser.parse_args().root.resolve())
    CACHE.parent.mkdir(exist_ok=True)
    CACHE.write_text(json.dumps(entries, ensure_ascii=False), 'utf8')
