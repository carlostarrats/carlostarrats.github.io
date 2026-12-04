#!/usr/bin/env python3
"""Write llms-full.txt: the full text of every project page, in homepage order,
as plain Markdown for language models and agents. Run after build-project-pages.py.

Usage: python3 build-llms-full.py
"""
import html
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://tarrats.xyz'
ORDER = ['adaptiveshop', 'dds', 'surface-camera', 'lineform', 'control', 'rankbee',
         'eloquii', 'loca', 'american-apparel', 'frank', 'kikoff']


def text(fragment):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', fragment))).strip()


def page_md(name):
    src = open(os.path.join(ROOT, 'projects', name + '.html'), encoding='utf-8').read()
    art = src[src.index('<article'):src.index('<a class="pp-next"')]
    out = []
    label = None
    pat = r'<(h1|h2|p|figcaption|a)\b[^>]*class="(pp-[\w-]+)[^"]*"[^>]*>(.*?)</\1>|<img\b[^>]*alt="([^"]*)"'
    last_img = None
    for m in re.finditer(pat, art, re.S):
        if m.group(4) is not None:
            last_img = html.unescape(m.group(4))
            out.append('- Image: ' + last_img)
            continue
        tag, cls, body = m.group(1), m.group(2), text(m.group(3))
        if not body:
            continue
        if cls == 'pp-title':
            out += ['## ' + body, '', 'URL: %s/projects/%s.html' % (SITE, name), '']
        elif cls == 'pp-label':
            label = body
        elif cls == 'pp-value':
            href = re.search(r'href="([^"]+)"', m.group(0)) if tag == 'a' else None
            val = body.replace('\ufe0e', '').replace(' ↗', '') + (' (%s)' % href.group(1) if href else '')
            out.append('- %s: %s' % (label.capitalize() if label else '', val))
            label = None
        elif tag == 'h2':
            out += ['', '### ' + body, '']
        elif cls == 'pp-h2' and label:
            out += ['**%s:** %s' % (label.capitalize(), body), '']
            label = None
        elif cls == 'pp-cap':
            if body != last_img:
                out.append('- Caption: ' + body)
        else:
            if label:
                out += ['**%s**' % label.capitalize(), '']
                label = None
            out += [body, '']
    return '\n'.join(out).strip() + '\n'


def main():
    head = open(os.path.join(ROOT, 'llms.txt'), encoding='utf-8').read().split('\n## Projects')[0].strip()
    parts = [head, '', '# Project pages, full text', '']
    for name in ORDER:
        parts += [page_md(name), '']
    open(os.path.join(ROOT, 'llms-full.txt'), 'w', encoding='utf-8').write('\n'.join(parts).strip() + '\n')
    print('wrote llms-full.txt')


if __name__ == '__main__':
    main()
