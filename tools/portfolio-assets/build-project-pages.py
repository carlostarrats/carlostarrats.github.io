#!/usr/bin/env python3
"""Build projects/*.html from the Paper "Portfolio v3" project artboards.

Input, per page, in JSX_DIR:
  <slug>.jsx       get_jsx output for the artboard (includeNodeIds: true)
  <slug>.tree.txt  get_tree_summary output (depth 10), for layer names and sizes

The script downloads every image the artboard uses, resizes and compresses it into
images/<folder>/, and writes projects/<file>.html with the shared template
(project.css, project.js). Layout values (gaps, paddings, widths, radii, shadows)
are carried over from Paper; text styles map onto the project.css type classes.

Usage: python3 build-project-pages.py JSX_DIR [slug ...]
"""
import hashlib
import html
import io
import json
import os
import re
import sys
import urllib.request

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://tarrats.xyz'
CSS_V = '20261211-tiles2'
# project.js (which loads Present mode) has its own version: bump it after
# changing project.js, present.js or present.css, or browsers keep the old copy.
JS_V = '20261223-present'

# Homepage order (featured, then More work). Next links follow this loop.
PAGES = [
    ('adaptiveshop', 'adaptiveshop.html', 'adaptiveshop'),
    ('dds', 'dds.html', 'dds'),
    ('surface', 'surface-camera.html', 'surface'),
    ('lineform', 'lineform.html', 'lineform'),
    ('control', 'control.html', 'control'),
    ('rankbee', 'rankbee.html', 'rankbee'),
    ('eloquii', 'eloquii.html', 'eloquii'),
    ('loca', 'loca.html', 'loca'),
    ('aa', 'american-apparel.html', 'americanapparel'),
    ('frank', 'frank.html', 'frank'),
    ('kikoff', 'kikoff.html', 'kikoff'),
]

# Text Paper left as a placeholder, and where the meta row's "Live" values point.
TEXT_FIXES = {'4 months · [Year]': 'Since Oct 2025'}  # first commit in adaptive-shop: 2025-10-15
LIVE_LINKS = {
    'adaptiveshop.ai': 'https://www.adaptiveshop.ai',
    'Archived site': 'https://defensedigitalservice-org.github.io/dds-mil/',
    'surfacecamera.app': 'https://surfacecamera.app',
    'lineform.app': 'https://lineform.app/',
    'App Store': 'https://apps.apple.com/us/app/control-llm-interface/id6752229004',
    'rankbee.ai': 'https://rankbee.ai',
    'GitHub': 'https://github.com/carlostarrats/frank',
}

# Pages whose Paper layer names don't describe the images (copied frames or
# auto-named): alt text comes from the section instead.
SECTION_ALTS = {'lineform': 'screen', 'surface': 'screen', 'aa': 'print work'}

# TL;DR right under "The story" heading, full width, for people who won't read the
# whole page. Mirrored in Paper as a "TL;DR" layer in each Story frame (skipped here). Keep it to one
# or two sentences: the story, not a feature list (see the copy rules).
TLDR = {
    'adaptiveshop': 'A store builder with what a small seller needs already built in, no plugins, from $7.99 a month. I designed and built it on my own, starting with the storefront and working back to the seller tools. It’s live as an MVP I’m still refining.',
    'dds': 'Nearly four years as a product design lead at the Defense Digital Service, on AI, cyber and operational tools for the Department of Defense. I did discovery on bases in the US and overseas, wrote reports for the leaders who brought us in, helped build MVPs partners took over, and led the design guild. Most of it can’t be shown; this is the public part.',
    'surface': 'A film camera for iPhone where the film look shows in the viewfinder and is locked to the photo, not a filter added later. I rebuilt the looks from the film makers’ published curves, and I’ve kept shipping updates since July 2026.',
    'lineform': 'A calm Markdown reader and editor for Mac and iPhone that leaves your files where they are. The reading view borrows from Apple Books, and a thread from dyslexic readers shaped the reading controls.',
    'control': 'An AI app that runs open-source models entirely on iPhone: no account, no server. It taught me how much small on-device models can and can’t do, and much of the design was cutting what the phone couldn’t handle.',
    'rankbee': 'I advise a London startup, part-time, on how brands show up in AI assistants. The hard part is making dense data (prompts, attributes and competitors across several AI models) make sense and lead somewhere.',
    'eloquii': 'As Design Director, I led the redesign of Eloquii’s site and iOS app for plus-size fashion. Modular pages gave the brand room, we replaced a third-party checkout with our own, and the business team could run promotions without pulling in design and engineering.',
    'loca': 'A marketplace where you scan a code next to a piece of art in a coffee shop and buy it off the wall. As design advisor since 2020, I’ve designed the purchase flow, onboarding and brand, kept simple enough for a tiny engineering budget.',
    'frank': 'A local-first way to share work running on localhost, collect comments on it, and send the feedback to AI tools. I built it for my own workflow; it grew more than it needed to.',
    'kikoff': '40% of new users dropped off at Kikoff’s ebook store. Through weekly interviews and prototypes, we narrowed to one direction that combined a guide, quizzes and short modules. It was paused before launch.',
}


# Sections added in code, after the last Paper section (same classes and values
# as the Paper parts: 25/30 title, 18/26 body at 680, #F0F0F0 panel, 96px below).
EXTRA_SECTIONS = {
    # Sheet built from the app's own icon previews (Surface Camera repo,
    # App/Resources/Assets.xcassets/AppIconPreview-*), in the in-app picker order.
    # 20 of the 22 (Haze and Shimmer left out) so the rows come out even.
    'surface': '''      <section class="pp-col" style="--gap:40px;--pb:96px;width:100%">
        <h2 class="pp-h2">App icons</h2>
        <p class="pp-body" style="width:100%">A fun extra: a set of app icons to choose from in Settings, from splatter paint to 8-bit hearts.</p>
        <div class="pp-row pp-panel" style="--pt:40px;--pr:16px;--pb:40px;--pl:16px;justify-content:center;width:100%">
          <picture style="display:block;flex:0 1 984px;min-width:0;--w:984px">
            <source media="(max-width: 799px)" srcset="../images/surface/v3/surface-icons-mobile.webp" width="504" height="408">
            <img class="pp-img pp-img--plain" src="../images/surface/v3/surface-icons.webp" alt="Twenty of Surface Camera's app icons: Default, Splatter, Thread, Sunset, Sunrise, Sol, Halftone, Prism, Bokeh, Terrazzo, Nebula, Ink, Patch, Voyage, Sprinkles, Arcade, Notebook, Pop, Dial and 8-Bit" width="984" height="216" loading="lazy" decoding="async" style="width:100%;aspect-ratio:984/216">
          </picture>
        </div>
      </section>''',
    # Branding: logo discovery rounds (R1-R3 PDFs in Carlos's iCloud Archive/Saved Work/LoCA)
    # and the palette the shape came from. Styles: .pp-brand in project.css.
    'loca': '''      <section class="pp-brand" aria-labelledby="brand-h">
        <h2 class="pp-h2" id="brand-h">Branding</h2>
        <div class="pp-brand__text">
          <p class="pp-label">The logo</p>
          <p class="pp-body">LoCA stands for local artists. The shape comes from a painter’s palette, the board an artist holds by the thumb hole with the paint around the edge. The colors work like a palette too, so they can change with the marketing.</p>
        </div>
        <div class="pp-brand__panel pp-brand__panel--site">
          <img class="pp-img" src="../images/loca/v3/brand-palette.jpg" alt="A painter’s palette with paint around the edge, next to the LoCA wordmark ringed by the logo shape in eight colors" width="1904" height="720" loading="lazy" decoding="async" style="width:100%;border-radius:4px">
        </div>
        <div class="pp-brand__text pp-brand__text--after">
          <p class="pp-label">The rounds</p>
          <p class="pp-body">These are a few of the directions from the process, each on its own and on a banner and a business card, to see how it holds up outside a white page. The first one carried through to the end, and it’s the one they chose.</p>
        </div>
        <div class="pp-brand__panel pp-brand__panel--site">
          <div class="pp-brand__logos pp-brand__logos--four">
            <div class="pp-brand__tile pp-brand__tile--final" style="aspect-ratio:223 / 120"><span>01 Chosen</span><img src="../images/loca/v3/brand-logo-01.webp" alt="Logo direction 01: A palette-shaped blob beside LoCA in a thin sans serif" width="319" height="110" loading="lazy" decoding="async" style="width:71.5%"></div>
            <div class="pp-brand__tile" style="aspect-ratio:223 / 120"><span>02</span><img src="../images/loca/v3/brand-logo-02.webp" alt="Logo direction 02: LoCA built from one repeated, broken shape" width="330" height="102" loading="lazy" decoding="async" style="width:74.0%"></div>
            <div class="pp-brand__tile" style="aspect-ratio:223 / 120"><span>05</span><img src="../images/loca/v3/brand-logo-05.webp" alt="Logo direction 05: LoCA in rough, mixed typefaces" width="272" height="110" loading="lazy" decoding="async" style="width:61.0%"></div>
            <div class="pp-brand__tile" style="aspect-ratio:223 / 120"><span>06</span><img src="../images/loca/v3/brand-logo-06.webp" alt="Logo direction 06: LoCA in Eames type on a box drawn in perspective" width="143" height="110" loading="lazy" decoding="async" style="width:32.1%"></div>
          </div>
          <div class="pp-brand__logos pp-brand__logos--four pp-brand__context">
            <figure class="pp-brand__ctx"><img class="pp-img" src="../images/loca/v3/brand-context-01.jpg" alt="Direction 01 on a dark banner over a stone archway, with art photos inside the shapes, and on a white business card" width="900" height="1287" loading="lazy" decoding="async"><figcaption class="is-chosen">01 Chosen</figcaption></figure>
            <figure class="pp-brand__ctx"><img class="pp-img" src="../images/loca/v3/brand-context-02.jpg" alt="Direction 02 on a coral and landscape banner with broken arcs around it, and on a business card with arcs at the corners" width="900" height="1287" loading="lazy" decoding="async"><figcaption>02</figcaption></figure>
            <figure class="pp-brand__ctx"><img class="pp-img" src="../images/loca/v3/brand-context-05.jpg" alt="Direction 05 in a purple paint splatter on an autumn forest banner, and in a green splatter on a business card" width="900" height="1287" loading="lazy" decoding="async"><figcaption>05</figcaption></figure>
            <figure class="pp-brand__ctx"><img class="pp-img" src="../images/loca/v3/brand-context-06.jpg" alt="Direction 06 framed in teal on a classical painting banner, and in heavy black type on a business card" width="900" height="1287" loading="lazy" decoding="async"><figcaption>06</figcaption></figure>
          </div>
        </div>
        <div class="pp-brand__text pp-brand__text--after">
          <p class="pp-label">In use</p>
          <p class="pp-body">The shape frames the art on each artist’s poster and shows up on the label next to every piece, where a QR code lets people buy it right off the wall.</p>
        </div>
        <div class="pp-brand__panel pp-brand__panel--site pp-brand__inuse">
          <div class="pp-brand__col" style="flex:344">
            <div class="pp-brand__cardslot"><img class="pp-img pp-brand__paper" src="../images/loca/v3/brand-print-card.jpg" alt="A LoCA business card for a chief curator, with the logo reversed out of the black shape" width="447" height="255" loading="lazy" decoding="async" style="aspect-ratio:270/154"></div>
            <img class="pp-img pp-brand__paper" src="../images/loca/v3/brand-print-tonight.jpg" alt="A poster: Tonight 4 to 7pm, The Collective Seattle, Meet the Artist Eliaichi Kimaro, Come on in and join us, over a yellow brushstroke" width="694" height="884" loading="lazy" decoding="async" style="aspect-ratio:344/438">
          </div>
          <div class="pp-brand__col" style="flex:288">
            <img class="pp-img" src="../images/loca/v3/brand-print-space.jpg" alt="An artist sitting under three of her paintings in a café that hosts a LoCA show, with a QR label beside each piece" width="576" height="366" loading="lazy" decoding="async" style="aspect-ratio:288/183">
            <img class="pp-img pp-brand__paper" src="../images/loca/v3/brand-print-artist.jpg" alt="An artist poster for Eliaichi Kimaro, with her painting in the logo shape and a QR code to view and buy the collection" width="314" height="491" loading="lazy" decoding="async" style="aspect-ratio:288/450">
          </div>
          <div class="pp-brand__col" style="flex:280">
            <img class="pp-img pp-brand__paper" src="../images/loca/v3/brand-print-flyer.jpg" alt="A flyer with Show and sell your art, Create fine art prints, Host an art show and Find art you love written around the logo shape" width="376" height="582" loading="lazy" decoding="async" style="aspect-ratio:280/433">
            <img class="pp-img" src="../images/loca/v3/brand-print-bar.jpg" alt="A LoCA wall label in a bar for the piece Weirdo by Duplici Alveari, with price, payment logos and a QR code" width="560" height="400" loading="lazy" decoding="async" style="aspect-ratio:280/200">
          </div>
        </div>
      </section>''',
    # Branding: the product's own fonts (Departure Mono, Geist Mono, Alpha Lyrae in
    # the logo), logo versions from the "AdaptiveShop Logos" Paper file and the
    # marketing site's photos. Styles: .pp-brand in project.css. Mirrors Part 4 of
    # the Paper AdaptiveShop artboard (skipped above).
    'adaptiveshop': '''      <section class="pp-brand" aria-labelledby="brand-h">
        <div class="pp-brand__text">
          <h2 class="pp-h2" id="brand-h">Branding</h2>
        </div>
        <div class="pp-brand__text">
          <p class="pp-label">The type</p>
          <p class="pp-body">I wanted a pixel font, but one that’s still readable. A lot of pixel fonts fall apart. Departure Mono is structured well, so it looks great big and still looks good small. It’s monospaced too, which I really like. I looked at a bunch of other fonts, and even the AdaptiveShop logo mixes in other letterforms. This one works well as a contrast against other things.</p>
        </div>
        <div class="pp-brand__panel">
          <div class="pp-brand__top">
            <p class="pp-brand__mono">A  Headline font
   Departure Mono
   Pixel monospace, one weight</p>
            <p class="pp-brand__mono" aria-hidden="true">DM</p>
          </div>
          <p class="pp-brand__word pp-brand__dm" aria-hidden="true">Adapt</p>
          <div class="pp-brand__row">
            <p class="pp-brand__mono">↳ Big and small
  Still readable
  at 11px</p>
            <div class="pp-brand__sizes pp-brand__dm">
              <p class="pp-brand__size"><span>44</span><span style="font-size:44px;line-height:48px">Start simple.</span></p>
              <p class="pp-brand__size"><span>22</span><span style="font-size:22px;line-height:28px">Start simple. Add what you need.</span></p>
              <p class="pp-brand__size"><span>11</span><span style="font-size:11px;line-height:16px">Start simple. Add what you need: AI descriptions, smart links, analytics.</span></p>
            </div>
          </div>
          <div class="pp-brand__row">
            <p class="pp-brand__mono">↳ In the logo
  Pixel letters
  mixed in with
  smooth ones</p>
            <img class="pp-brand__logo" src="../images/adaptiveshop/v3/brand-logo.svg" alt="The AdaptiveShop logo: smooth and pixel letters mixed, with a barcode under it" width="1699" height="321" loading="lazy" decoding="async">
          </div>
          <div class="pp-brand__specs">
            <p>Departure Mono
Helena Zhang
2024
<a class="pp-brand__link pp-brand__link--orange" href="https://departuremono.com" target="_blank" rel="noopener">departuremono.com</a></p>
            <p>R  Regular 400
   One weight only</p>
            <p>SIL Open Font
License, free to use</p>
            <p>Used for
Headlines and display</p>
          </div>
        </div>
        <div class="pp-brand__text pp-brand__text--after">
          <p class="pp-body">For everything else I chose Geist Mono because it’s a proven font. It’s also a mono, but a bit more normal, and I liked the contrast between the two. It still has character in the letterforms, like the l’s, which are a little funky in some ways. It’s just a really thought-out font.</p>
        </div>
        <div class="pp-brand__panel">
          <div class="pp-brand__top">
            <p class="pp-brand__mono">B  Body and interface font
   Geist Mono
   Monospace, nine weights</p>
            <p class="pp-brand__mono" aria-hidden="true">GM</p>
          </div>
          <div class="pp-brand__stack" aria-hidden="true">
            <p>Start simple</p>
            <p>Add what you need</p>
            <p class="pp-brand__price"><span>$7.99</span><span>/mo</span></p>
          </div>
          <div class="pp-brand__label" aria-hidden="true">
            <span>↥</span>
            <p>Ship and store
This way up</p>
          </div>
          <div class="pp-brand__weights" aria-label="Geist Mono weights from Thin to Black">
            <div><span>100 Thin</span><span style="font-weight:100 !important">Ll</span></div>
            <div><span>300 Light</span><span style="font-weight:300 !important">Ll</span></div>
            <div><span>400 Regular</span><span style="font-weight:400 !important">Ll</span></div>
            <div><span>600 SemiBold</span><span style="font-weight:600 !important">Ll</span></div>
            <div><span>900 Black</span><span style="font-weight:900 !important">Ll</span></div>
          </div>
          <div class="pp-brand__specs" style="margin-top:32px">
            <p>Geist Mono
Vercel with
Basement Studio, 2023
<a class="pp-brand__link pp-brand__link--blue" href="https://vercel.com/font" target="_blank" rel="noopener">vercel.com/font</a></p>
            <p>400 Body text
500 Buttons
600 Labels</p>
            <p>SIL Open Font
License, free to use</p>
            <p>Used for
Body text and interface</p>
          </div>
        </div>
        <div class="pp-brand__text pp-brand__text--after">
          <p class="pp-label">The logo</p>
          <p class="pp-body">The logo mixes Departure Mono with Alpha Lyrae, a font Fontfabric made for Vega Protocol. These are some of the versions I went through to get there.</p>
        </div>
        <div class="pp-brand__panel pp-brand__panel--logos">
          <div class="pp-brand__logos">
            <div class="pp-brand__tile"><span>01</span><img src="../images/adaptiveshop/v3/brand-logo-01.webp" alt="Logo version 1: a palm and sun emblem beside a serif wordmark" width="464" height="75" loading="lazy" decoding="async"></div>
            <div class="pp-brand__tile"><span>02</span><img src="../images/adaptiveshop/v3/brand-logo-02.webp" alt="Logo version 2: a barcode over the word AdaptiveShop" width="464" height="87" loading="lazy" decoding="async"></div>
            <div class="pp-brand__tile"><span>03</span><img src="../images/adaptiveshop/v3/brand-logo-03.webp" alt="Logo version 3: a barcode over the word Adaptive, then Shop in pixel letters" width="464" height="91" loading="lazy" decoding="async"></div>
            <div class="pp-brand__tile"><span>04</span><img src="../images/adaptiveshop/v3/brand-logo-04.webp" alt="Logo version 4: Adaptive in a brush script, Shop in pixel letters" width="464" height="96" loading="lazy" decoding="async"></div>
            <div class="pp-brand__tile"><span>05</span><img src="../images/adaptiveshop/v3/brand-logo-05.webp" alt="Logo version 5: Adaptive in a serif, Shop in pixel letters" width="464" height="81" loading="lazy" decoding="async"></div>
            <div class="pp-brand__tile pp-brand__tile--final"><span>06 Final</span><img src="../images/adaptiveshop/v3/brand-logo-06.webp" alt="The final logo: Alpha Lyrae mixed with pixel letters, with a barcode" width="464" height="88" loading="lazy" decoding="async"></div>
          </div>
          <div class="pp-brand__specs" style="margin-top:32px">
            <p>Alpha Lyrae
Fontfabric for
Vega Protocol, 2021
<a class="pp-brand__link pp-brand__link--purple" href="https://github.com/vegaprotocol/alpha-lyrae" target="_blank" rel="noopener">Alpha Lyrae on GitHub</a></p>
            <p>Sans with pixel
alternates built in</p>
            <p>SIL Open Font
License, free to use</p>
            <p>Used for
The logo, with
Departure Mono</p>
          </div>
        </div>
        <div class="pp-brand__text pp-brand__text--after">
          <p class="pp-label">The photos</p>
          <p class="pp-body">The imagery is about the world around you adapting. It’s a little surreal, what we know and what we don’t coming together, with nature sprouting up all around us. Technology as something universal.</p>
        </div>
        <div class="pp-panel pp-brand__photos">
          <img class="pp-img" src="../images/adaptiveshop/v3/brand-photo-06.jpg" alt="People sitting on chairs in a field of orange and pink flowers against a sunlit wall" width="1024" height="388" loading="lazy" decoding="async">
          <div class="pp-brand__pair">
            <img class="pp-img" src="../images/adaptiveshop/v3/brand-photo-04.jpg" alt="A seller in a rust sweater lying on a sofa with a laptop, seen from above, beside flowers" width="932" height="354" loading="lazy" decoding="async">
            <img class="pp-img" src="../images/adaptiveshop/v3/brand-photo-03.jpg" alt="A seller at a laptop beside stacked shipping boxes and dried flowers" width="932" height="354" loading="lazy" decoding="async">
          </div>
          <div class="pp-brand__pair">
            <img class="pp-img" src="../images/adaptiveshop/v3/brand-photo-02.jpg" alt="A seller reading at a desk with a laptop, surrounded by dried flowers" width="932" height="354" loading="lazy" decoding="async">
            <img class="pp-img" src="../images/adaptiveshop/v3/brand-photo-05.jpg" alt="A hand holding a card over a laptop among flowers" width="932" height="354" loading="lazy" decoding="async">
          </div>
          <img class="pp-img" src="../images/adaptiveshop/v3/brand-photo-01.jpg" alt="A row of sellers holding boxes of flowers against a wall" width="1024" height="388" loading="lazy" decoding="async">
        </div>
      </section>''',
}

# Sections added in code right after the lead image (none right now; the full DDS
# video lives on the homepage card instead).
AFTER_LEAD = {}

GENERIC_NAMES = {'rectangle', 'frame', 'image', 'img', 'div', 'group'}


# ---------------------------------------------------------------- JSX parsing

class Node:
    def __init__(self, tag, attrs):
        self.tag = tag
        self.attrs = attrs
        self.style = attrs.get('style') or {}
        self.children = []
        self.parent = None

    @property
    def id(self):
        return self.attrs.get('id')

    def texts(self):
        out = []
        for c in self.children:
            if isinstance(c, str):
                out.append(c)
            else:
                out.extend(c.texts())
        return out

    def text(self):
        return re.sub(r'\s+', ' ', ' '.join(self.texts())).strip()


def parse_style(src):
    """Parse a JS object literal body like `a: 'x', b: 500` into a dict."""
    out = {}
    i, n = 0, len(src)
    while i < n:
        while i < n and src[i] in ' \n\t,':
            i += 1
        if i >= n:
            break
        m = re.match(r"(['\"]?)([\w-]+)\1\s*:\s*", src[i:])
        if not m:
            raise ValueError('bad style near: ' + src[i:i + 60])
        key = m.group(2)
        i += m.end()
        if src[i] in '\'"':
            q = src[i]
            j = i + 1
            buf = []
            while src[j] != q:
                if src[j] == '\\':
                    buf.append(src[j + 1])
                    j += 2
                    continue
                buf.append(src[j])
                j += 1
            out[key] = ''.join(buf)
            i = j + 1
        else:
            m2 = re.match(r'[^,}]+', src[i:])
            out[key] = m2.group(0).strip()
            i += m2.end()
    return out


def parse_jsx(src):
    start = src.index('<')
    src = src[start:src.rindex('>') + 1]
    root = Node('#root', {})
    stack = [root]
    i, n = 0, len(src)
    while i < n:
        if src.startswith('</', i):
            j = src.index('>', i)
            stack.pop()
            i = j + 1
            continue
        if src[i] == '<':
            m = re.match(r'<([\w.:-]+)', src[i:])
            tag = m.group(1)
            i += m.end()
            attrs = {}
            while True:
                while src[i] in ' \n\t':
                    i += 1
                if src.startswith('/>', i):
                    i += 2
                    selfclose = True
                    break
                if src[i] == '>':
                    i += 1
                    selfclose = False
                    break
                m = re.match(r'([\w:-]+)', src[i:])
                name = m.group(1)
                i += m.end()
                if src[i] != '=':
                    attrs[name] = True
                    continue
                i += 1
                if src[i] in '"\'':
                    q = src[i]
                    j = src.index(q, i + 1)
                    attrs[name] = src[i + 1:j]
                    i = j + 1
                elif src[i] == '{':
                    depth, j = 0, i
                    inq = None
                    while True:
                        ch = src[j]
                        if inq:
                            if ch == '\\':
                                j += 2
                                continue
                            if ch == inq:
                                inq = None
                        elif ch in '\'"`':
                            inq = ch
                        elif ch == '{':
                            depth += 1
                        elif ch == '}':
                            depth -= 1
                            if depth == 0:
                                break
                        j += 1
                    raw = src[i + 1:j].strip()
                    i = j + 1
                    if name == 'style' and raw.startswith('{'):
                        attrs[name] = parse_style(raw[1:-1])
                    else:
                        attrs[name] = raw.strip('\'"')
            node = Node(tag, attrs)
            node.parent = stack[-1]
            stack[-1].children.append(node)
            if not selfclose:
                stack.append(node)
            continue
        j = src.find('<', i)
        if j == -1:
            j = n
        raw = src[i:j]
        i = j
        txt = jsx_text(raw)
        if txt:
            stack[-1].children.append(txt)
    return root.children[0]


def jsx_text(raw):
    raw = re.sub(r"\{\s*'((?:[^'\\]|\\.)*)'\s*\}", lambda m: m.group(1), raw)
    raw = re.sub(r'\{\s*"((?:[^"\\]|\\.)*)"\s*\}', lambda m: m.group(1), raw)
    raw = re.sub(r'\{\s*`((?:[^`\\]|\\.)*)`\s*\}', lambda m: m.group(1), raw)
    if '\n' in raw:
        lines = [l.strip() for l in raw.split('\n')]
        lead = ' ' if raw[:1] == ' ' and not raw.split('\n')[0].strip() == '' else ''
        body = ' '.join(l for l in lines if l)
        if not body:
            return ''
        # keep a single space where text sits on the same line as a neighbour tag
        if raw.split('\n')[0] != '' and raw.split('\n')[0].strip() == '' and False:
            body = ' ' + body
        return lead + body + (' ' if raw.split('\n')[-1].strip() and raw.endswith(' ') else '')
    return raw if raw.strip() else (' ' if raw else '')


def link_html(url, inner):
    href = url if url.startswith('http') else 'https://' + url
    return '<a class="pp-link" href="%s" target="_blank" rel="noopener">%s</a>' % (html.escape(href), inner)


def parse_tree(path):
    names, sizes = {}, {}
    if not os.path.exists(path):
        return names, sizes
    for line in open(path, encoding='utf-8'):
        m = re.match(r'\s*\S+ "(.*?)" \(([\w-]+)\) ([\d.?]+)×([\d.?]+)', line)
        if m:
            names[m.group(2)] = m.group(1)
            try:
                sizes[m.group(2)] = (float(m.group(3)), float(m.group(4)))
            except ValueError:
                pass
    return names, sizes


# ---------------------------------------------------------------- helpers

def px(v):
    if v is None:
        return None
    m = re.fullmatch(r'(-?[\d.]+)px', str(v).strip())
    return float(m.group(1)) if m else None


def fmt(v):
    return ('%g' % round(v, 2))


def esc(s):
    return html.escape(html.unescape(s), quote=False)


def is_img(node):
    return node.tag == 'img' or 'backgroundImage' in node.style


INLINE_TAGS = {'span', 'br', 'a', 'strong', 'em', 'b', 'i'}


def is_text(node):
    if node.tag in ('svg',) or is_img(node):
        return False
    has_text = False
    for c in node.children:
        if isinstance(c, str):
            if c.strip():
                has_text = True
        elif c.tag not in INLINE_TAGS:
            return False
        elif c.text():
            has_text = True
    return has_text


def is_row(node):
    st = node.style
    return st.get('display') == 'flex' and st.get('flexDirection', 'row') == 'row'


ALIGN = {'start': 'flex-start', 'end': 'flex-end', 'center': 'center',
         'space-between': 'space-between', 'stretch': 'stretch', 'baseline': 'baseline',
         'flex-start': 'flex-start', 'flex-end': 'flex-end', 'space-around': 'space-around'}


def paddings(st):
    t = r = b = l = 0.0
    if 'padding' in st:
        parts = [px(p) or 0 for p in st['padding'].split()]
        if len(parts) == 1:
            t = r = b = l = parts[0]
        elif len(parts) == 2:
            t = b = parts[0]; r = l = parts[1]
        elif len(parts) == 4:
            t, r, b, l = parts
    if 'paddingBlock' in st:
        t = b = px(st['paddingBlock']) or 0
    if 'paddingInline' in st:
        l = r = px(st['paddingInline']) or 0
    t = px(st.get('paddingTop')) if 'paddingTop' in st else t
    b = px(st.get('paddingBottom')) if 'paddingBottom' in st else b
    l = px(st.get('paddingLeft')) if 'paddingLeft' in st else l
    r = px(st.get('paddingRight')) if 'paddingRight' in st else r
    return t or 0, r or 0, b or 0, l or 0


class Builder:
    def __init__(self, slug, folder, names, sizes):
        self.slug = slug
        self.folder = folder
        self.names = names
        self.sizes = sizes
        self.images = {}
        self.count = 0
        self.first_img = True
        self.section_title = ''

    # sizes -----------------------------------------------------------
    def box_size(self, node):
        w, h = px(node.style.get('width')), px(node.style.get('height'))
        if (w is None or h is None) and node.id in self.sizes:
            sw, sh = self.sizes[node.id]
            w = w if w is not None else sw
            h = h if h is not None else sh
        return w, h

    def width_css(self, node, parent_row):
        st = node.style
        w = px(st.get('width'))
        out = []
        if w is not None:
            if parent_row:
                out += ['flex:0 1 %spx' % fmt(w), 'min-width:0']
            else:
                out += ['width:100%', 'max-width:%spx' % fmt(w)]
            out.append('--w:%spx' % fmt(w))
        elif st.get('width') == '100%':
            out.append('width:100%')
        if st.get('flexGrow') not in (None, '0', 0) and parent_row:
            out.append('flex:1 1 0')
            out.append('min-width:0')
        if st.get('alignSelf'):
            out.append('align-self:%s' % ALIGN.get(st['alignSelf'], st['alignSelf']))
        return out

    # images ----------------------------------------------------------
    def fetch(self, url):
        cache = os.path.join(JSX_DIR, 'cache')
        os.makedirs(cache, exist_ok=True)
        key = hashlib.sha1(url.encode()).hexdigest()[:16]
        path = os.path.join(cache, key)
        if not os.path.exists(path):
            if url.startswith('http'):
                import subprocess
                data = subprocess.run(['curl', '-sfL', '--max-time', '60', url],
                                      check=True, capture_output=True).stdout
            else:
                data = open(url.replace('paper-asset://', ''), 'rb').read()
            open(path, 'wb').write(data)
        return path

    def save_image(self, url, display_w):
        if url in self.images:
            return self.images[url]
        src = self.fetch(url)
        im = Image.open(src)
        im.load()
        self.count += 1
        base = '%s-%02d' % (self.slug, self.count)
        outdir = os.path.join(ROOT, 'images', self.folder, 'v3')
        os.makedirs(outdir, exist_ok=True)
        target = int(min(im.width, max(2 * (display_w or im.width), 0), 2064))
        has_alpha = im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250
        if target < im.width:
            im = im.resize((target, round(im.height * target / im.width)), Image.LANCZOS)
        if has_alpha:
            name = base + '.webp'
            im.convert('RGBA').save(os.path.join(outdir, name), 'WEBP', quality=86, method=6)
        else:
            name = base + '.jpg'
            im.convert('RGB').save(os.path.join(outdir, name), 'JPEG', quality=84,
                                   optimize=True, progressive=True)
        rel = '../images/%s/v3/%s' % (self.folder, name)
        self.images[url] = (rel, im.width, im.height)
        return self.images[url]

    def alt_for(self, node):
        # 1. a caption under the image, 2. the Paper layer name, 3. the section title
        par = node.parent
        if par is not None:
            for c in par.children:
                if not isinstance(c, str) and c is not node and is_text(c) and px(c.style.get('fontSize')) == 14:
                    return c.text()
        if self.slug in SECTION_ALTS:
            what = SECTION_ALTS[self.slug]
            return ('%s %s: %s' % (self.page_name, what, self.section_title) if self.section_title
                    else '%s: %s' % (self.page_name, self.page_sub))
        name = self.names.get(node.id, '')
        if name and name.split()[0].lower() not in GENERIC_NAMES and not re.match(r'^[\w-]+\.(png|jpe?g|webp)$', name, re.I):
            return name.replace('Elqui', 'Eloquii')
        return (self.section_title + ' screen').strip() if self.section_title else 'Project image'

    def render_img(self, node, parent_row, ind):
        st = node.style
        if node.tag == 'img':
            url = node.attrs.get('src')
        else:
            url = re.search(r'url\((["\']?)(.*?)\1\)', st['backgroundImage']).group(2)
        w, h = self.box_size(node)
        rel, iw, ih = self.save_image(url, w)
        css = self.width_css(node, parent_row)
        if 'width:100%' not in css and not parent_row:
            css.insert(0, 'width:100%')
        if w and h:
            css.append('aspect-ratio:%s/%s' % (fmt(w), fmt(h)))
        for k, prop in (('borderRadius', 'border-radius'), ('boxShadow', 'box-shadow')):
            if st.get(k):
                css.append('%s:%s' % (prop, st[k]))
        if st.get('backgroundPosition') and st['backgroundPosition'] not in ('50%', 'center', '50% 50%'):
            css.append('object-position:%s' % st['backgroundPosition'])
        cls = 'pp-img'
        if st.get('backgroundSize') == '100% 100%':
            cls += ' pp-img--fill'
        load = 'fetchpriority="high"' if self.first_img else 'loading="lazy"'
        self.first_img = False
        alt = self.alt_for(node)
        return '%s<img class="%s" src="%s" alt="%s" width="%d" height="%d" %s decoding="async" style="%s">' % (
            ind, cls, rel, html.escape(alt), round(w or iw), round(h or ih), load, ';'.join(css))

    # text ------------------------------------------------------------
    def inline_html(self, node, link=None):
        out = []
        for c in node.children:
            if isinstance(c, str):
                out.append(esc(c))
            elif c.tag == 'br':
                out.append('<br>')
            else:
                inner = self.inline_html(c)
                color = (c.style.get('color') or '').upper()
                if link and 'underline' in (c.style.get('textDecoration') or ''):
                    out.append(link_html(link, inner))
                elif color in ('#8B8B8B', '#8E8E8E'):
                    out.append('<span class="pp-muted">%s</span>' % inner)
                elif c.style:
                    out.append('<span style="%s">%s</span>' % (css_from(c.style, TEXT_PROPS), inner))
                else:
                    out.append(inner)
        return re.sub(r'\s+', ' ', ''.join(out)).strip()

    def render_text(self, node, parent_row, ind, in_figure=False):
        st = node.style
        fs, lh = px(st.get('fontSize')), px(st.get('lineHeight'))
        upper = st.get('textTransform') == 'uppercase'
        color = (st.get('color') or '').upper()
        # A text layer named "Link: <url>" links its underlined words (or, with
        # none underlined, the whole line), the same convention as About.
        name = self.names.get(node.id, '')
        link = name[len('Link: '):].strip() if name.startswith('Link: ') else None
        inner = self.inline_html(node, link)
        if link and 'pp-link' not in inner:
            inner = link_html(link, inner)
        css = self.width_css(node, parent_row)
        if st.get('textAlign'):
            css.append('text-align:%s' % st['textAlign'])
        tag, cls = 'p', None
        if fs == 47:
            tag, cls = 'h1', 'pp-title'
        elif fs == 12 and upper:
            cls = 'pp-label'
        elif fs == 16 and lh == 21:
            cls = 'pp-value'
            t = node.text()
            if t in TEXT_FIXES:
                return '%s<p class="pp-value">%s</p>' % (ind, esc(TEXT_FIXES[t]))
            key = t.replace('↗', '').strip()
            if key in LIVE_LINKS:
                # Same arrow markup as the Contact page: the text-presentation selector
                # (U+FE0E) keeps it from turning into an emoji glyph.
                return '%s<a class="pp-value" href="%s" target="_blank" rel="noopener">%s <span class="text-arrow" aria-hidden="true">&#8599;&#65038;</span></a>' % (ind, LIVE_LINKS[key], esc(key))
        elif fs == 25 and lh == 34:
            cls = 'pp-lede'
        elif fs == 25 and lh == 30:
            cls = 'pp-h2'
            if not after_label(node):
                tag = 'h2'
                self.section_title = node.text()
        elif fs == 18 and lh == 26:
            cls = 'pp-body'
        elif fs == 14 and lh == 18 and color == '#8E8E8E':
            cls = 'pp-cap'
            if in_figure:
                tag = 'figcaption'
        if cls is None:
            w = str(st.get('fontWeight', '400'))
            cls = 'pp-text pp-w%s' % w[0]
            # WCAG AA: Paper's #8E8E8E is 3.28:1 on white; #767676 is the lightest grey at 4.5:1.
            css = [css_from(st, TEXT_PROPS).replace('color:#8E8E8E', 'color:#767676')] + css
        style = (' style="%s"' % ';'.join(c for c in css if c)) if css else ''
        return '%s<%s class="%s"%s>%s</%s>' % (ind, tag, cls, style, inner, tag)

    # containers --------------------------------------------------------
    def render(self, node, parent_row=False, depth=0, tag=None, extra_cls=''):
        ind = '  ' * (depth + 2)
        if isinstance(node, str):
            return ind + esc(node) if node.strip() else ''
        if self.names.get(node.id, '') == 'TL;DR':
            return ''  # shown in Paper; rendered from TLDR below
        if node.tag == 'svg':
            return ind + svg_html(node)
        if is_img(node):
            return self.render_img(node, parent_row, ind)
        if is_text(node):
            return self.render_text(node, parent_row, ind)
        st = node.style
        row = is_row(node)
        kids = [c for c in node.children if not (isinstance(c, str) and not c.strip())]
        figure = (not row and len(kids) == 2 and not isinstance(kids[0], str) and is_img(kids[0])
                  and not isinstance(kids[1], str) and is_text(kids[1]))
        classes = ['pp-row' if row else 'pp-col']
        if (st.get('backgroundColor') or '').upper() == '#F0F0F0':
            classes.append('pp-panel')
        if row:
            sized = [k for k in kids if not isinstance(k, str)]
            widths = [px(k.style.get('width')) or 0 for k in sized]
            if len(sized) >= 4:
                classes.append('pp-row--many')
            elif len(sized) == 2 and all(0 < w <= 300 for w in widths):
                classes.append('pp-row--pair')
        if extra_cls:
            classes.append(extra_cls)
        css = []
        gap = px(st.get('gap'))
        if gap:
            css.append('--gap:%spx' % fmt(gap))
        t, r, b, l = paddings(st)
        H = px(st.get('height'))
        if H and not (t or r or b or l):
            # Paper sized this box by height and centered its content: turn the
            # space around the content into padding so the box can flex.
            W = self.box_size(node)[0]
            sizes = [self.box_size(k) for k in kids if not isinstance(k, str)]
            if sizes and all(w and h for w, h in sizes):
                g = gap or 0
                if row:
                    ch = max(h for _, h in sizes)
                    cw = sum(w for w, _ in sizes) + g * (len(sizes) - 1)
                else:
                    ch = sum(h for _, h in sizes) + g * (len(sizes) - 1)
                    cw = max(w for w, _ in sizes)
                t = b = max(0.0, (H - ch) / 2)
                if W:
                    l = r = max(0.0, (W - cw) / 2)
        for k, v in (('pt', t), ('pr', r), ('pb', b), ('pl', l)):
            if v:
                css.append('--%s:%spx' % (k, fmt(v)))
        if st.get('alignItems'):
            css.append('align-items:%s' % ALIGN.get(st['alignItems'], st['alignItems']))
        if st.get('justifyContent'):
            css.append('justify-content:%s' % ALIGN.get(st['justifyContent'], st['justifyContent']))
        if st.get('flexWrap'):
            css.append('flex-wrap:%s' % st['flexWrap'])
        bg = st.get('backgroundColor')
        if bg and bg.upper() != '#F0F0F0':
            css.append('background-color:%s' % bg)
        if st.get('borderRadius') and st['borderRadius'] != '6px':
            css.append('border-radius:%s' % st['borderRadius'])
        if st.get('overflow') in ('clip', 'hidden'):
            css.append('overflow:hidden')
        css += self.width_css(node, parent_row)
        if figure:
            tag = 'figure'
        tag = tag or 'div'
        lines = ['%s<%s class="%s"%s>' % (ind, tag, ' '.join(classes),
                                           (' style="%s"' % ';'.join(css)) if css else '')]
        for k in kids:
            if figure and not isinstance(k, str) and is_text(k):
                lines.append(self.render_text(k, row, ind + '  ', in_figure=True))
            else:
                lines.append(self.render(k, row, depth + 1))
        lines.append('%s</%s>' % (ind, tag))
        return '\n'.join(l for l in lines if l)


def after_label(node):
    sib = [c for c in node.parent.children if not isinstance(c, str)] if node.parent else []
    i = sib.index(node)
    return i > 0 and sib[i - 1].style.get('textTransform') == 'uppercase'


TEXT_PROPS = {'color': 'color', 'fontSize': 'font-size', 'lineHeight': 'line-height',
              'letterSpacing': 'letter-spacing', 'textTransform': 'text-transform',
              'textDecoration': 'text-decoration', 'textUnderlineOffset': 'text-underline-offset'}


def css_from(st, props):
    return ';'.join('%s:%s' % (props[k], st[k]) for k in props if k in st)


def svg_html(node):
    def attrs(n):
        out = []
        for k, v in n.attrs.items():
            if k in ('id',):
                continue
            if k == 'style':
                if v:
                    out.append('style="%s"' % ';'.join('%s:%s' % (re.sub(r'([A-Z])', r'-\1', a).lower(), b)
                                                       for a, b in v.items()))
                continue
            name = k if k in ('viewBox',) else re.sub(r'([A-Z])', r'-\1', k).lower()
            out.append('%s="%s"' % (name, html.escape(str(v))))
        return (' ' + ' '.join(out)) if out else ''
    if node.tag == 'svg':
        node.attrs.setdefault('aria-hidden', 'true')
    inner = ''.join(svg_html(c) if not isinstance(c, str) else esc(c) for c in node.children)
    return '<%s%s>%s</%s>' % (node.tag, attrs(node), inner, node.tag)


# ---------------------------------------------------------------- page

def find(node, pred):
    if isinstance(node, str):
        return None
    if pred(node):
        return node
    for c in node.children:
        r = find(c, pred)
        if r is not None:
            return r
    return None


def page_info(root):
    """Return (name, subtitle, first lede) from an artboard."""
    h1 = find(root, lambda n: is_text(n) and px(n.style.get('fontSize')) == 47)
    name = ''.join(c for c in h1.children if isinstance(c, str)).strip()
    sub = ' '.join(c.text() for c in h1.children if not isinstance(c, str)).strip()
    sub = re.sub(r'^—\s*', '', sub)
    # Prefer the premise statement (it reads as a summary); else the first story paragraph.
    label = find(root, lambda n: is_text(n) and n.text().lower() == 'the premise')
    if label is not None:
        sib = [c for c in label.parent.children if not isinstance(c, str)]
        i = sib.index(label)
        if i + 1 < len(sib):
            return name, sub, sib[i + 1].text()
    lede = find(root, lambda n: is_text(n) and px(n.style.get('fontSize')) in (25.0,) and px(n.style.get('lineHeight')) == 34)
    if lede is None:
        lede = find(root, lambda n: is_text(n) and px(n.style.get('fontSize')) == 18)
    return name, sub, lede.text() if lede else ''


def describe(name, sub, lede):
    first = re.split(r'(?<=[.!?])\s', lede, maxsplit=1)[0] if lede else ''
    d = '%s: %s. %s' % (name, sub, first)
    if len(d) > 200:
        d = d[:197].rsplit(' ', 1)[0] + '…'
    return d.strip()


HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self' https://carlos-chat-proxy.vercel.app;">
  <title>{title}</title>
  <meta name="description" content="{desc}">

  <!-- Canonical -->
  <link rel="canonical" href="{url}">

  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="../favicon.svg?v=3">

  <!-- Open Graph -->
  <meta property="og:type" content="article">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{site}/images/social.jpg?v=4">
  <meta property="og:image:secure_url" content="{site}/images/social.jpg?v=4">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Screenshots of Carlos Tarrats’s product design work, including an online storefront, mobile apps, and an ecommerce dashboard.">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{desc}">
  <meta name="twitter:image" content="{site}/images/social.jpg?v=4">
  <meta name="twitter:image:alt" content="Screenshots of Carlos Tarrats’s product design work, including an online storefront, mobile apps, and an ecommerce dashboard.">

  <link rel="preload" href="../fonts/TASAOrbiter-Regular.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="preload" href="../fonts/TASAOrbiter-Medium.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="../styles.css?v=20261209-contrast">
  <link rel="stylesheet" href="../project.css?v={cssv}">

  <!-- Structured Data -->
  <script type="application/ld+json">
{jsonld}
  </script>
</head>
<body class="pp">
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <header class="top-bar">
    <a class="site-name" href="../index.html" aria-label="Carlos Tarrats — Work">Carlos Tarrats</a>
    <nav class="site-nav" aria-label="Primary navigation">
      <a href="../index.html" class="is-section" aria-current="true">Work</a>
      <a href="../about.html">About</a>
      <a href="../contact.html">Contact</a>
    </nav>
  </header>
  <main id="main-content" class="pp-main">
    <article class="pp-col">
'''

FOOT = '''    </article>
  </main>

  <footer class="home-footer">
    <p>© 2026</p>
  </footer>

  <div class="project-lightbox" id="project-lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" aria-hidden="true">
    <button type="button" class="project-lightbox__nav project-lightbox__nav--prev" id="lightbox-prev" aria-label="Previous image">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
    </button>
    <div class="project-lightbox__content">
      <button type="button" class="project-lightbox__close" aria-label="Close image viewer">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <img id="project-lightbox-img" src="data:," alt="">
      <video id="project-lightbox-video" loop muted playsinline></video>
    </div>
    <button type="button" class="project-lightbox__nav project-lightbox__nav--next" id="lightbox-next" aria-label="Next image">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
    </button>
  </div>
  <script src="../project.js?v={cssv}" defer></script>
  <script src="../chat-modal.js?v=20261223-project" defer></script>
</body>
</html>
'''


def build(slug, infos):
    file_ = dict((s, f) for s, f, _ in PAGES)[slug]
    folder = dict((s, d) for s, _, d in PAGES)[slug]
    names, sizes = parse_tree(os.path.join(JSX_DIR, slug + '.tree.txt'))
    root = parse_jsx(open(os.path.join(JSX_DIR, slug + '.jsx'), encoding='utf-8').read())
    b = Builder(slug, folder, names, sizes)
    b.page_name, b.page_sub = infos[slug][0], infos[slug][1]
    kids = [c for c in root.children if not isinstance(c, str)]
    nav, nxt = kids[0], kids[-1]
    assert 'Carlos Tarrats' in nav.text(), slug + ': first child is not the nav'
    assert nxt.text().startswith('Next'), slug + ': last child is not Next'
    body = kids[1:-1]

    # Root gaps between sections (Paper uses section padding, root has none)
    out = []
    for i, sec in enumerate(body):
        # The Paper mockup also has the code-added sections (e.g. Surface's "App icons");
        # EXTRA_SECTIONS renders them (with a phone-sized image), so skip Paper's copy.
        if slug in EXTRA_SECTIONS and sec.text().startswith(('App icons', 'Branding')):
            continue
        is_head = find(sec, lambda n: is_text(n) and px(n.style.get('fontSize')) == 47) is not None
        if is_head:
            meta = find(sec, lambda n: is_row(n) and find(n, lambda m: is_text(m) and m.style.get('textTransform') == 'uppercase') is not None)
            if meta is not None:
                meta.style['_meta'] = True
            out.append(render_head(b, sec))
        else:
            out.append(b.render(sec, False, 1, tag='section'))
            if i == 1 and slug in AFTER_LEAD:  # body[0] is the header, body[1] the lead image
                out.append(AFTER_LEAD[slug])

    if slug in EXTRA_SECTIONS:
        out.append(EXTRA_SECTIONS[slug])

    # Next project, from the homepage order
    order = [s for s, _, _ in PAGES]
    nslug = order[(order.index(slug) + 1) % len(order)]
    nname, nsub, _ = infos[nslug]
    nfile = dict((s, f) for s, f, _ in PAGES)[nslug]
    next_css = paddings(nxt.style)
    out.append('''        <a class="pp-next" href="{href}">
          <span class="pp-next__copy">
            <span class="pp-label">Next</span>
            <span class="pp-h2">{name} <span class="pp-muted">— {sub}</span></span>
          </span>
          <span class="pp-next__arrow text-arrow" aria-hidden="true">&#8594;&#65038;</span>
        </a>'''.format(href=nfile, name=esc(nname), sub=esc(nsub)))

    name, sub, lede = infos[slug]
    title = '%s — %s · Carlos Tarrats' % (name, sub)
    desc = describe(name, sub, lede)
    url = '%s/projects/%s' % (SITE, file_)
    jsonld = json.dumps({
        '@context': 'https://schema.org', '@type': 'CreativeWork',
        'name': name, 'headline': '%s — %s' % (name, sub), 'description': desc,
        'url': url, 'image': SITE + '/images/social.jpg?v=4',
        'author': {'@type': 'Person', 'name': 'Carlos Tarrats', 'url': SITE + '/'},
    }, ensure_ascii=False, indent=2)
    jsonld = '\n'.join('  ' + l for l in jsonld.split('\n'))
    page = HEAD.format(title=html.escape(title), desc=html.escape(desc), url=url, site=SITE,
                       cssv=CSS_V, jsonld=jsonld)
    body = '\n'.join(out)
    tldr = TLDR.get(slug)
    if tldr:
        m = re.search(r'( *)<h2 class="pp-h2">The story</h2>\n', body)
        if not m:
            sys.exit('%s: no "The story" heading for the TL;DR' % slug)
        ind = m.group(1)
        block = ('%s<div class="pp-tldr" style="width:100%%">\n'
                 '%s  <p class="pp-tldr__label">TL;DR</p>\n'
                 '%s  <p class="pp-tldr__text">%s</p>\n'
                 '%s</div>\n') % (ind, ind, ind, esc(tldr), ind)
        body = body[:m.end()] + block + body[m.end():]
    page += body + '\n' + FOOT.format(cssv=CSS_V, jsv=JS_V)
    path = os.path.join(ROOT, 'projects', file_)
    hook = os.path.join(JSX_DIR, slug + '.after.py')
    if os.path.exists(hook):  # page-specific additions (e.g. the DDS video)
        env = {'page': page}
        exec(open(hook).read(), env)
        page = env['page']
    open(path, 'w', encoding='utf-8').write(page)
    print('%-13s %-26s %3d images' % (slug, file_, len(b.images)))


def render_head(b, sec):
    # The header block: h1 + meta row. Paper: gap 40, padding 120 top / 56 bottom.
    html_ = b.render(sec, False, 1, tag='header')
    # mark the meta row so it wraps on phones
    meta = find(sec, lambda n: n.style.get('_meta'))
    if meta is not None:
        html_ = html_.replace('class="pp-row pp-row--many"', 'class="pp-row pp-meta"', 1) \
                     .replace('class="pp-row"', 'class="pp-row pp-meta"', 1)
    return html_


if __name__ == '__main__':
    JSX_DIR = os.path.abspath(sys.argv[1])
    wanted = sys.argv[2:] or [s for s, _, _ in PAGES]
    infos = {}
    for s, _, _ in PAGES:
        p = os.path.join(JSX_DIR, s + '.jsx')
        if os.path.exists(p):
            infos[s] = page_info(parse_jsx(open(p, encoding='utf-8').read()))
    for s in wanted:
        build(s, infos)
