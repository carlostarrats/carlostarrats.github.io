# Portfolio v3: how it was made, and how to rebuild it

Went live 2026-12-04 (commit 50f9162c on `main`). This is the map of the whole v3 build: where every source lives, which parts depend on Paper, and how to rebuild or change things if Paper, a laptop or a tool goes away.

The reel and capture methods (Remotion, simulator and browser captures, per-project notes) are in `docs/portfolio-asset-pipeline.md`. This doc covers everything around them.

## Design guide (use these values for new work)

Exact values from the live CSS (`home.css`, `project.css`, `page.css`) and the Remotion reels. Match these instead of eyeballing.

This guide is for this version of the site (v3, live since 2026-12-04). When a future update changes a value (a color, a type size, the column width), change it here in the same commit so the guide always matches the live site.

Copy rule: a homepage card's subtitle may differ from its project page subtitle when it says something different. If the two are only a word or two apart, make them identical.

### Color
- Page background `#FFFFFF`. Gray `#F0F0F0` only behind images and videos (tiles, panels, reel backgrounds), never the whole page.
- Text `#151515`. Muted text (subtitles after an em dash, "Learn more") `#8B8B8B`, darkening to `#5E5E5E` on hover. Labels and captions `#8E8E8E`. Hero side lines `#747474`.
- Image placeholder while loading `#E3E3E3`. Table rules `#D4D4D4`.
- Marker highlight `#F2FF66`, an SVG stroke with tilted, uneven ends.
- Reels: gray backgrounds only, never colored.

### Type (TASA Orbiter for everything)
| Use | Size / line height | Letter spacing | Weight |
|---|---|---|---|
| Homepage, About, Contact hero h1 | 47 / 54 | -0.065em | 400 |
| Project page title | 47 / 54 | -0.055em | 400 |
| Card title, section h2, Next link | 25 / 28 (card), 25 / 30 (h2) | -0.05em | 400 |
| Project lede | 25 / 34 | -0.04em | 400 |
| Body | 18 / 26 | -0.02em | 400 |
| Hero side lines | 18 / 24 | -0.02em | 500 |
| Meta values, "Learn more" | 16 / 21 | -0.02em | 500 |
| Top bar, footer | 16 / 20 | -0.035em | 500 |
| Captions | 14 / 18 | -0.01em | 400 |
| Labels and tags (uppercase) | 12 / 14 | 0.04em | 600 |

Phones: hero and title 34 / 38, card title 20 / 23, lede 20 / 27, h2 22 / 26, body 16 / 23, caption 13 / 17, tags 11 / 13.

### Layout
- One breakpoint: 800px.
- Column 1096px max: 1032 content + 32px each side (20px on phones). The top bar lines up with it.
- Hero: 120px above the h1, 120px below (72 / 72 on phones). Every desktop h1 (Home, project pages, About, Designing with AI, Contact) sits at the same 120px under the nav.
- Project page gaps and paddings come from Paper and shrink to 0.6× on phones.
- Underlined links in content: 1px line, 3px offset.

### Images and video
- Panels and screenshots: 6px corners. Gray tiles: square corners.
- Static images: no shadows, no device or browser frames.
- Reels (Remotion) do use frames and shadows:
  - Phone: body `#0B0B0B`, `box-shadow: 0 40px 80px -30px rgba(0,0,0,0.45), inset 0 0 0 2px #2A2A2A`.
  - Browser window: `box-shadow: 0 0 0 1px rgba(0,0,0,0.08), 0 30px 60px -24px rgba(0,0,0,0.28)`.
  - Print pieces (American Apparel): `0 0 0 1px rgba(0,0,0,0.06), 0 24px 50px -22px rgba(0,0,0,0.3)`.
- Image files: 2× display width (max 2064px), JPG quality 84, WebP when transparent.
- Video: H.264 MP4 with faststart, under about 600KB for card loops. Project videos `muted loop playsinline preload="metadata"`, no autoplay attribute.

### Arrows
Contact page markup, so Safari doesn't draw emoji arrows: `<span class="text-arrow" aria-hidden="true">&#8594;&#65038;</span>` (→, internal) or `&#8599;&#65038;` (↗, leaves the site).

## Rollback

- The site as it was before v3 is tagged **`pre-v3-live`** (commit 9ed00761) on GitHub. To put it back: `git push origin pre-v3-live:main --force` (only if Carlos asks).
- The v1 site is the `archive/v1` branch.

## Where everything lives

| What | Where | Backed up off this Mac? |
|---|---|---|
| Live site (HTML, CSS, JS, published images and videos) | this repo, `main` | Yes, GitHub |
| Design source of truth | Paper file "Portfolio v3" (fileId 01M8YNKGD5PWWHSFDR8NMXY3C9), 16 artboards: Home desktop + mobile, About, Designing with AI, Contact, 11 project pages | Paper's cloud |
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

Each page has a full-width light green (`#EEF7EF`, no outline) TL;DR box right under the "The story" heading (18/26 text, 16/23 on phones). The text lives in the `TLDR` dict in `build-project-pages.py` (like the link URLs) and is mirrored in Paper as a "TL;DR" layer in each Story frame, which the script skips so it isn't rendered twice. One or two sentences: the story, not a feature list. American Apparel has none (its intro is already short).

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

## About, Designing with AI and Contact

Hand-built from the Paper artboards "About – Desktop", "Designing with AI – Desktop" and "Contact – Desktop" (2026-12-05), with their styles at the end of `page.css` (loaded after `styles.css`). Phones follow the design guide's phone sizes.

- **About** (`about.html`): intro, full-width bio (with an "ask my AI" link that opens the chat), How I got here (three film photographs in `images/about/photos/`), How I work, Where I learned it, Outside work (record covers, `images/about/records/*-480.jpg`), then the existing Experience timeline, Library and GitHub graph. All sections share one rhythm: 96px between sections, text 34px under each heading.
- **Ask my AI** (`chat-modal.js` + `chat-modal.css`, on every page): the script adds an "Ask my AI" button with a green dot to the nav and opens the Carlos LLM chat as a phone in the middle of the screen (full screen on phones). The chat screen is near-black (`#0F0F0F`, 94% black) with white text and no header line; each answer keeps the color the dot was on when it arrived (all four are 7:1 or better on the screen) and fade out as they scroll under the header; errors are red (`#FF8A80`), secondary text gray `#A3A3A3`. The close button is black with a white X. The nav dot cycles through four colors matched in OKLCH brightness and strength (green `#2FC15E`, blue `#4DA8FF`, purple `#BE80FE`, orange `#F37F04`), each held about 8s and blended over 2s through the registered `--ask-color` property. The page behind the chat turns white at the top fading into the dot's current color at the bottom (90% opaque, 6px blur) and keeps changing with it. Reduced motion stays on green. Tried and rejected: flat highlighter green (too harsh), a white-to-highlighter gradient (the dot green won), WebGL water ripples, flat dark overlays. Starters use the four banner tints. It talks to the proxy at carlos-chat-proxy.vercel.app (separate repo in `carlos-chat-proxy/`), so each page's CSP needs `connect-src https://carlos-chat-proxy.vercel.app`; it only answers on the live domain. Update its prompt (`api/chat.js`) whenever site copy changes. Any element with `data-ask-open` also opens it. No dead ends: when the chat can't answer (off-topic, off-limits or unknown), the prompt has it say so briefly and end with one to three `Try asking: …` lines, which the window turns into tappable question buttons; an empty reply or an error offers two starters that haven't been asked yet.
- **Designing with AI** (`designing-with-ai.html`): three emoji interactions in `ai-play.js` (✨ rains robots, ⚡ in the "Faster isn't the same as better" heading glitches that paragraph through other glyphs and back in 0.6s, 📸 after "invite friends." shows a suggestion card (no flash) that stays on screen on phones; tap and focus work too, reduced motion skips the rain and glitch). Linked from the light blue banner under the homepage hero (`.ai-banner` in `home.css`, `#F0F5FC`, hover `#DBE7F8`; gray text `#6E6E6E` because `#8B8B8B` fails contrast on the tint). Frank, Kuato, Lineform and Control link to their GitHub repos (the URLs are also in the Paper layer names).
- **Contact** (`contact.html`): "Say hello." and the subline, then the drawing with four links floating above his head like thoughts.
  - Desktop: the subline is two lines and the stage sits 56px up under it, so LinkedIn, GitHub and X float beside the text and Email sits 24px below it. Layers: intro text, then the drawing and blobs, then the links.
  - The drawing is a plain sharp image (`images/contact/contact-portrait-sharp.webp`, the original with a light unsharp mask). `contact-metamorphosis.html?layer=blobs&oy=0.55&s=1.4415` draws only the morphing blobs on a transparent canvas, multiplied over it (`mix-blend-mode: multiply`). `oy` raises the blobs, `s` shrinks them; the canvas starts 100px above the links so the blobs never hit a top edge.
  - Links: banner tints (Email blue `#F0F5FC`, LinkedIn purple `#F4F0FB`, GitHub green `#EEF7EF`, X orange `#FEF4EC`), each a step darker on hover. `contact-float.js` drifts them on slow loops; the hovered or focused link eases to a stop. No motion with reduced motion or on phones, where the links stack.
  - Inline links in content (About, AI page): 1px underline, 3px offset, gray `#8E8E8E` on hover.

## AI and search files

- `llms.txt`: summary and page list (hand-written).
- `llms-full.txt`: every project page's text; regenerate with `build-llms-full.py` after any page rebuild.
- `agents.md`: notes for AI agents (facts to get right: confidential work, each role, AdaptiveShop is an MVP, RankBee and LoCA are design advisor roles, no invented metrics).
- `robots.txt` points to the sitemap and the three files above; `sitemap.xml` lists home, About, Designing with AI, Contact and the 11 project pages.
- Favicon `favicon.svg?v=3`; social image `images/social.jpg?v=4` on every page.

## Deploy

Push to `main`; Cloudflare Pages (project `carlos-portfolio`) serves tarrats.xyz and builds in about a minute (check https://carlos-portfolio-8nt.pages.dev). GitHub Pages also builds, but carlostarrats.github.io only redirects to tarrats.xyz. Work happens on a branch first, then `main` is fast-forwarded to it.
