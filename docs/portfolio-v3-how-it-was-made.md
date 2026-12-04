# Portfolio v3: how it was made, and how to rebuild it

Went live 2026-12-04 (commit 50f9162c on `main`). This is the map of the whole v3 build: where every source lives, which parts depend on Paper, and how to rebuild or change things if Paper, a laptop or a tool goes away.

The reel and capture methods (Remotion, simulator and browser captures, per-project notes) are in `docs/portfolio-asset-pipeline.md`. This doc covers everything around them.

## Rollback

- The site as it was before v3 is tagged **`pre-v3-live`** (commit 9ed00761) on GitHub. To put it back: `git push origin pre-v3-live:main --force` (only if Carlos asks).
- The v1 site is the `archive/v1` branch.

## Where everything lives

| What | Where | Backed up off this Mac? |
|---|---|---|
| Live site (HTML, CSS, JS, published images and videos) | this repo, `main` | Yes, GitHub |
| Design source of truth | Paper file "Portfolio v3" (fileId 01M8YNKGD5PWWHSFDR8NMXY3C9), 13 artboards: Home desktop + mobile, 11 project pages | Paper's cloud |
| Paper exports the project pages are built from (JSX + layer trees) | `tools/portfolio-assets/paper-export/<slug>.jsx`, `<slug>.tree.txt` | Yes, GitHub |
| Every image the project pages use, full size as Paper served it | `tools/portfolio-assets/paper-export/cache/` (file name = hash of the Paper URL) | Yes, GitHub |
| Page generator and AI-file generator | `tools/portfolio-assets/build-project-pages.py`, `build-llms-full.py` | Yes, GitHub |
| One-off helper scripts used while making images (contact sheets, crops, AA grid picks, Eloquii sheets, capture scripts) | `tools/portfolio-assets/working-scripts/` and the `*_take.sh`, `crop.py`, `sheet.py` files beside it | Yes, GitHub. Paths inside point at a temp folder that no longer exists; read them for the method. |
| Remotion project for the homepage reels | `tools/portfolio-assets/remotion/` | Yes, GitHub |
| Hi-res reel masters (2× renders) | `tools/portfolio-assets/masters/` | **No, local only** (gitignored, large) |
| Working source images per project (raw captures, cleaned screenshots that went into Paper) | `tools/portfolio-assets/<project>-page/` | **No, local only** (gitignored; raw captures can show things the published versions hide) |
| Raw source media (downloads, recordings, DDS source video, AA scans, Eloquii originals, crops) | `tools/portfolio-assets/sources-v3/` | **No, local only** (gitignored, about 730MB) |

The three local-only folders are safe as long as this Mac is backed up (Time Machine or similar). Nothing on the live site depends on them: they are only needed to remake an image or reel from scratch.

## Project pages (11)

Pages: adaptiveshop, dds, surface-camera, lineform, control, rankbee, eloquii, loca, american-apparel, frank, kikoff (homepage order; Next links follow it).

### How they are built

1. Each page is designed in Paper as a 1440-wide artboard named "Project – <Name> – Desktop".
2. Export per artboard: `get_jsx` (with node IDs) and `get_tree_summary` (depth 10). Save as `paper-export/<slug>.jsx` and `<slug>.tree.txt`. Slugs: `adaptiveshop dds surface lineform control rankbee eloquii loca aa frank kikoff`.
3. Run:

   ```bash
   python3 tools/portfolio-assets/build-project-pages.py tools/portfolio-assets/paper-export
   python3 tools/portfolio-assets/build-llms-full.py
   ```

   Add slugs after the folder to rebuild only some pages (`... paper-export eloquii kikoff`).

4. The generator maps Paper's boxes onto `project.css` classes (`pp-col`, `pp-row`, `pp-panel`, `pp-img`, type classes `pp-title/label/value/lede/h2/body/cap`). Gaps and paddings travel as CSS custom properties and shrink ×0.6 on phones (one breakpoint, 800px).
5. Images: the generator reads each image from `paper-export/cache/` (downloading from Paper only if missing), resizes to 2× its display width (max 2064px), and writes JPG quality 84, or WebP when the image has transparency, to `images/<folder>/v3/<slug>-NN`.

**Rebuilding without Paper works today**: with the cache committed, running step 3 reproduces the live pages exactly (checked 2026-12-04: no file changed).

### Changing a page

- Normal way: change Paper, re-export that artboard's JSX and tree into `paper-export/`, rebuild.
- If Paper is gone: edit the text directly in `paper-export/<slug>.jsx` (it is plain JSX; text sits between tags) and rebuild. Don't hand-edit `projects/*.html`; the next rebuild overwrites it.
- Values set in the generator rather than Paper: `PAGES` (order, file names, image folders), `LIVE_LINKS` (meta-row links), `TEXT_FIXES`, `SECTION_ALTS` (alt-text pattern for Lineform, Surface, AA), `EXTRA_SECTIONS` (the Surface Camera app-icon sheet), `CSS_V` (cache-busting version for project.css/js; bump it when those change).
- Arrows use the Contact page markup: `<span class="text-arrow" aria-hidden="true">&#8594;&#65038;</span>` (↗ is `&#8599;&#65038;`). The `&#65038;` keeps Safari from drawing an emoji-style arrow.

### Special pieces

- **Surface Camera app icons**: 20 of the app's alternate icons (from the Surface Camera Xcode project, `App/Resources/Assets.xcassets/AppIconPreview-*`, leaving out Haze and Shimmer so the grid is even), laid out 10×2 for desktop (`images/surface/v3/surface-icons.webp`, 1968×432) and 5×4 for phones (`surface-icons-mobile.webp`, 1008×816).
- **Lightbox**: `project.js` opens any `.pp-img` (click or Enter), with arrows, Esc and focus return.

## Homepage

- Hand-built from the Paper Home artboards into `index.html` + `home.css` (not generated). Values in `home.css` are Paper's.
- Reels: Remotion, see `docs/portfolio-asset-pipeline.md`. Cards load their video only near the viewport (`data-src`).
- **DDS card**: the whole DDS video (`images/dds/dds-full.mp4`, 175s). Made from the original DDS.mp4 (copy in `sources-v3/dl/dds/`) at 800px wide, 24fps, H.264 CRF 30, AAC 64k mono, with `-movflags +faststart` so it streams. It plays muted near the viewport with the browser's standard controls; once the visitor turns sound on, seeks or pauses, scrolling stops starting or pausing it. Only the text beside it links to the DDS page. (`images/dds/dds-home.mp4` is an older clip, unused.)
- Every card has a gray "Learn more →" under its title (Agent Ring's is ↗ because it goes to GitHub).

## About and Contact

Their own HTML from before v3, plus `page.css` (loaded after `styles.css`) to match the homepage: 1096px column, top bar, hero h1 (47/54, -0.065em), body 18/26, section titles 25/30, centered footer. The Contact drawing with the morphing blob is `contact-metamorphosis.html` in an iframe. The About chat is `about-chat.js` talking to the proxy at carlos-chat-proxy.vercel.app (its code is the separate repo in `carlos-chat-proxy/`); it only answers on the live domain.

## AI and search files

- `llms.txt`: summary and page list (hand-written).
- `llms-full.txt`: every project page's text; regenerate with `build-llms-full.py` after any page rebuild.
- `agents.md`: notes for AI agents (facts to get right: confidential work, each role, AdaptiveShop is an MVP, RankBee and LoCA are design advisor roles, no invented metrics).
- `robots.txt` points to the sitemap and the three files above; `sitemap.xml` lists home, About, Contact and the 11 project pages.
- Favicon `favicon.svg?v=3`; social image `images/social.jpg?v=4` on every page.

## Deploy

Push to `main`; GitHub Pages builds in about a minute (`gh api repos/carlostarrats/carlostarrats.github.io/pages/builds/latest`). Work happens on a branch first, then `main` is fast-forwarded to it.
