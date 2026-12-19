"""Build both Japanese downloads with the offline book's ReportLab layout.

Run python scripts/prepare-note-pdfs.py ../note_なもり on the Windows book
workstation. Requires the book's fonts and dependencies plus pypdf. Pages
serves the checked-in PDFs directly, without Python or the private archive.
"""

import argparse
import json
import re
import shutil
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from pypdf import PdfReader
from reportlab import rl_config
from reportlab.graphics.barcode import qrencoder
from reportlab.lib.colors import black

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public' / 'notes-data'
SITE = json.loads((ROOT / 'package.json').read_bytes())['homepage'].rstrip('/') + '/notes/'
TITLE = 'なもり　随筆と絵日記'
# These print proofs with the default pattern were hard for OpenCV to
# locate at some raster sizes. Use the best-scoring alternate mask that
# decoded at all six test scales/crops. Data and error correction stay intact.
PRINT_MASK = {
    'n08a61f44d1ae': 6, 'n1d139a476c3f': 2, 'n75ec5a01ff86': 6, 'n91e91981b41d': 2,
    'ncf158a6f298a': 2, 'nffa2feb1293c': 6, 'n6154030ce9aa': 6, 'ndae546d11733': 6,
}

GUIDE = [
    (114, '絵日記の一コマができるまで',
     '描きたい人を決めたら、その日の出来事を少し借りる。布団でスマホを見る結衣の絵は、どんな朝に生まれたのでしょう。'),
    (15, '二枚の絵を見比べて',
     'お菓子の話から、ハンバーガーの話へ。二枚の絵を見比べてから、二枚目の下に添えられたひと言を読んでみてください。'),
    (110, '改行ひとつで、気が変わる',
     '買う前から、服が掛かったエアロバイクが目に浮かぶ。買ったら報告します、と書いたそのすぐあとに、もう報告が届きます。'),
    (89, 'ホテルが遠くなるまで',
     'いつもにこにこしている友達が、ふいに黙り込んだ夜。翌日、車窓の向こうにホテルが小さくなってから、ようやくその理由がわかります。'),
]


def check_posts(posts, index):
    if len(posts) != 120 or len(index) != len(posts):
        raise ValueError('This edition requires the 120 essays in the printed collection.')
    by_key = {article['key']: article for article in index}
    if len(by_key) != len(posts):
        raise ValueError('Duplicate essay keys')
    for number, post in enumerate(posts, 1):
        key = post['key']
        article = by_key[key]
        original = f'https://note.com/namoridane/n/{key}'
        if (not re.fullmatch(r'n[0-9a-f]{12}', key) or post['url'] != original
                or post['index'] != number or article['index'] != number
                or article['url'] != original or article['title']['ja'] != post['title']
                or article['date'] != post['date']):
            raise ValueError(f'Book and website disagree at essay {number}')
        post['web'] = f'{SITE}{key}/'


def check_pdf(path, posts, target):
    pdf = PdfReader(path)
    if len(pdf.pages) != 144:
        raise ValueError(f'Unexpected page count for {path}')
    for post, following in zip(posts, posts[1:] + [{'page': 145}]):
        for number in range(post['page'], following['page']):
            page = pdf.pages[number - 1]
            external = [(obj['/Rect'], str(obj['/A']['/URI']))
                        for ref in page.get('/Annots', [])
                        if (obj := ref.get_object()).get('/A', {}).get('/URI')]
            header = [url for rect, url in external if rect[1] > 770]
            foot = [url for rect, url in external if rect[3] < 94]
            if header != [post['url']] or foot != [post[target]] * (2 if number + 1 == following['page'] else 0):
                raise ValueError(f'Unexpected links on page {number} in {path}')


def web_edition(book, destination, posts, plans):
    left, right, body, height = book.MARGIN, book.RIGHT, book.BODY_WIDTH, book.HEIGHT
    # Only interface labels use the source book's Chinese fonts. Never
    # translate or replace text inside an essay, a caption or a title.
    labels = {
        '图文目录': ('目次', 'jh'),
        '点击题图或篇名跳转，右上方的数字是正文页码。': ('絵や題名から各記事へ移動できます。右上の数字は掲載ページです。', 's'),
        '返回目录': ('目次へ戻る', 's'),
        '查看原帖': ('note で読む', 's'),
    }

    class WebBook(book.PDFBook):
        def text(self, x, y, content, font='c', size=11, color=book.INK, align='left'):
            if font in ('c', 'cb'):
                content, font = labels[content]
            super().text(x, y, content, font, size, color, align)

        def mark(self, name, label, *args, **kwargs):
            if name.startswith('toc'):
                label = label.replace('图文目录', '目次')
            super().mark(name, label, *args, **kwargs)

        def cover(self):
            self.mark('top', TITLE)
            self.rect(0, 0, book.WIDTH, height, book.PAPER)
            self.text(left, 65, 'NAMORI', 'en', 13, book.TEA)
            self.text(right, 65, '2024.04 — 2025.12', 'en', 11, book.TEA, 'end')
            self.rule(left, right, 82)
            self.text(left, 155, 'なもり', 'jh', 39)
            self.text(left, 202, '随筆と絵日記', 'jh', 28)
            self.text(right, 202, '全 120 編', 's', 12, book.TEA, 'end')
            self.picture('原图/001_01.png', left, 253, body, 401)
            self.text(left, 716, '日本語版', 'jh', 14)
            self.text(left, 739, '各編の末尾から日本語・中国語の対訳ページへ', 's', 10, book.FOG)
            name = SITE.removeprefix('https://')
            self.text(right, 738, name, 'it', 11, book.SAGE, 'end')
            self.jump(right - book.width(name, 'it', 11), 719, book.width(name, 'it', 11), 26, SITE)
            self.rule(left, right, 760)
            self.text(left, 790, 'はじめに', 's', 11, book.TEA)
            self.jump(left, 770, 92, 33, 'intro')
            self.text(right, 790, '目次', 's', 11, book.TEA, 'end')
            self.jump(right - 86, 770, 86, 33, 'toc0')
            self.canvas.showPage()

        def introduction(self):
            self.mark('intro', 'はじめに')
            self.text(left, 59, 'READING NOTES', 'en', 10, book.TEA)
            self.text(left, 107, '日々のひとこまを、絵と言葉で', 'jh', 23)
            self.text(left, 141, '題名を押すと本文へ、各編の末尾にある URL と QR コードからは対訳ページへ移動できます。', 's', 10, book.FOG)
            for pos, (index, title, desc) in enumerate(GUIDE):
                post = posts[index - 1]
                y, x = 184 + pos * 133, left + 135
                self.rule(left, right, y)
                self.picture(post['cover'], left, y + 23, 113, 60, thumbnail=True)
                date = post['date'].replace('-', '.')
                self.text(left, y + 105, f'{index:03}    /    {date}', 'en', 9.5, book.FOG)
                self.text(x, y + 29, title, 'jh', 13.8)
                self.text(x, y + 53, post['title'], 's', 11.2, book.TEA)
                self.text(right, y + 53, f"p. {post['page']}", 'it', 10, book.TEA, 'end')
                lines = book.wrap(desc, 'j', 10.7, body - 135)
                if len(lines) > 3:
                    raise ValueError(f'Guide text too long for {index}')
                for row, line in enumerate(lines):
                    self.text(x, y + 76 + row * 17, line, 'j', 10.7)
                self.jump(left, y + 1, body, 128, f'a{index}')
            self.rule(left, right, 716)
            self.text(left, 744, 'なもりさんが note に公開した 120 編を、掲載日順に収録しました。右上の「note で読む」から原文へ。', 's', 9.4, book.FOG)
            self.text(left, 763, '文章・イラストはなもりさんによるものです。本ページの紹介文とウェブ版の中国語訳は非公式です。', 's', 9.4, book.FOG)
            self.jump(left, 727, body, 43, book.PROFILE)
            self.footer()

        def article_header(self, post, page, count):
            super().article_header(dict(post, url=post['original']), page, count)

        def qr_symbol(self, index, url, x, y, side):
            # A 60-byte site link needs a larger QR than the note.com URL.
            # Draw vector runs with a full four-module quiet zone for print.
            x, side = right - 116, 78
            if left + book.width(url, 'en', 11.5) + 10 > x:
                raise ValueError(f'URL overlaps QR code at essay {index}')
            self.text(left, height - 79, 'ウェブ版で読む　日本語・中国語対訳', 's', 9, book.FOG)
            code = qrencoder.QRCode(None, qrencoder.QRErrorCorrectLevel.Q)
            code.addData(url)
            mask = PRINT_MASK.get(posts[index - 1]['key'])
            if mask is None:
                code.make()
            else:
                code.version = code.calculate_version()
                code.makeImpl(False, mask)
            unit = side / (code.getModuleCount() + 8)
            path = self.canvas.beginPath()
            for row, modules in enumerate(code.modules):
                start = 0
                for col, active in enumerate(modules + [False]):
                    if not active:
                        if col > start:
                            path.rect(x + (4 + start) * unit, height - y - (row + 5) * unit,
                                      (col - start) * unit, unit)
                        start = col + 1
            self.canvas.setFillColor(black)
            self.canvas.drawPath(path, stroke=0, fill=1, fillMode=1)
            self.jump(x, y, side, side, url)

    rl_config.documentLang = 'ja-JP'
    pdf = WebBook(destination)
    pdf.canvas.setTitle(TITLE + '　2024–2025')
    pdf.canvas.setSubject('日本語版　各編に日本語・中国語対訳サイトへのリンクを収録')
    pdf.canvas.setCreator('Namori Diary Archive')
    pdf.cover()
    pdf.introduction()
    pdf.contents(posts)
    pdf.articles([dict(post, original=post['url'], url=post['web']) for post in posts], plans)
    pdf.canvas.save()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    args = parser.parse_args()
    archive = args.archive.resolve()
    sys.path.insert(0, str(archive / '工具'))
    import pdf_book as book

    output = archive / 'output' / 'pdf'
    source = output / 'note.com+namoridane.pdf'
    posts = json.loads(book.CATALOG.read_bytes())
    check_posts(posts, json.loads((PUBLIC / 'index.json').read_bytes()))
    book.register_fonts()
    plans = book.plan_book(posts)
    check_pdf(source, posts, 'url')
    with TemporaryDirectory(dir=output) as work:
        book.JPEG_DIR = Path(work)
        candidate = Path(work) / 'namori-web.pdf'
        web_edition(book, candidate, posts, plans)
        check_pdf(candidate, posts, 'web')
        candidate.replace(output / candidate.name)
    shutil.copyfile(source, PUBLIC / 'namori-note.pdf')
    shutil.copyfile(output / 'namori-web.pdf', PUBLIC / 'namori-web.pdf')


if __name__ == '__main__':
    main()
