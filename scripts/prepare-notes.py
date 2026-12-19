"""Build a bilingual, plain-text note reader from the offline collection (Python 3.10+).

Run after building art-media. Only the resulting index is needed on GitHub Pages.
"""

import argparse
import json
import re
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / 'public' / 'art-media'
OUTPUT = ROOT / 'public' / 'notes-data' / 'index.json'


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def public_link(url):
    parts = urlsplit(url)
    if parts.scheme != 'https' or not parts.hostname or parts.username or parts.password:
        raise ValueError(f'Invalid link: {url}')
    return url


def annotation(term, body):
    # Some translator notes end with a source URL on the same line.
    text, sep, tail = body.partition('https://')
    note = {'term': term, 'text': text.strip()}
    if sep:
        note['url'] = public_link((sep + tail).strip())
    return note


def build_article(post, ja, zh, images, media, handwriting):
    number = post['index']
    key = post['key']
    if not re.fullmatch('n[0-9a-f]{12}', key) or post['url'] != f'https://note.com/namoridane/n/{key}':
        raise ValueError(f'Unexpected note URL at #{number}')
    if ja['title'] != post['title'] or ja['index'] != number or zh['index'] != number:
        raise ValueError(f'Translation order mismatch at #{number}')

    # Match both the original file digest and its position in this particular post.
    def image(src, part):
        work, source = media.pop((key, part))
        if images[src] != work['id'] or source['url'] != post['url'] or source['date'] != post['date']:
            raise ValueError(f'Artwork source mismatch at #{number}, part {part}')
        return {field: work[field] for field in ('id', 'w', 'h')}

    article = {
        'key': key,
        'index': number,
        'date': date.fromisoformat(post['date']).isoformat(),
        'url': post['url'],
        'tag': media[key, 1][1]['tags'],
        'title': {'ja': ja['title'], 'zh': zh['title']},
        'cover': image(post['cover'], 1),
        'blocks': [],
        'notes': [annotation(*entry) for entry in zh['notes']],
    }

    # The archive contains well-formed fragments. Never copy the HTML to the public site.
    # Only nonempty paragraphs and captions consume a translation from the parallel text.
    fragment = ET.fromstring('<article>' + post['html'] + '</article>')
    japanese = []
    part = 1
    space_before = False
    for node in fragment:
        if node.tag not in ('p', 'figure') or (node.tail or '').strip():
            raise ValueError(f'Unrecognized content at #{number}')
        for br in node.iter('br'):
            br.tail = '\n' + (br.tail or '')
        text = ''.join(node.itertext()).strip('\n')
        if node.tag == 'p' and not text:
            space_before = True
            continue
        block = {'type': 'image' if node.tag == 'figure' else 'p', 'ja': text, 'zh': ''}
        if text:
            block['zh'] = zh['blocks'][len(japanese)]
            japanese.append(text)
        if space_before and article['blocks']:
            block['spaceBefore'] = True
        space_before = False
        if node.tag == 'figure':
            part += 1
            src = node.find('img').attrib['src']
            block.update(image(src, part))
            translation = handwriting.pop(Path(src).stem, None)
            if translation:
                block['handwriting'] = translation
        else:
            links = [
                {'label': ''.join(a.itertext()), 'url': public_link(a.attrib['href'])}
                for a in node.iter('a')
            ]
            if links:
                block['links'] = links
        article['blocks'].append(block)

    if japanese != ja['blocks'] or len(zh['blocks']) != len(japanese):
        raise ValueError(f'Text or caption mismatch at #{number}')
    return article


def collect(folder):
    posts = read(folder / '.work/catalog.json')
    images = {row['path']: row['sha256'][:20] for row in read(folder / '.work/images.json')}
    drafts = folder / '译稿'
    japanese = read(drafts / '日文.json')
    chinese = [item for path in sorted(drafts.glob('???-???.json')) for item in read(path)]
    handwriting = {k: v for path in drafts.glob('图注*.json') for k, v in read(path).items()}
    media = {
        (source['key'], source['part']): (work, source)
        for work in read(MEDIA / 'index.json')
        for source in work['sources']
        if source['site'] == 'note'
    }
    articles = [
        build_article(post, ja, zh, images, media, handwriting)
        for post, ja, zh in zip(posts, japanese, chinese, strict=True)
    ]
    if not articles or media or handwriting:
        raise ValueError('The post, artwork and handwritten caption indexes do not match')
    return articles


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, nargs='?', default=ROOT.parent / 'note_なもり')
    articles = collect(parser.parse_args().folder)
    # One line per article keeps future diffs local to changed posts.
    records = [json.dumps(a, ensure_ascii=False, separators=(',', ':')) for a in articles]
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text('[\n' + ',\n'.join(records) + '\n]\n', encoding='utf-8', newline='\n')
    print(f'Wrote {len(articles)} articles to {OUTPUT.relative_to(ROOT)}')
