# Carlos Tarrats Portfolio

## Rules
- **Never commit unless explicitly told to do so**
- **NEVER revert files unless explicitly told to do so** - Do not use git checkout, git restore, or any command that reverts changes. Comparing to git is NOT the same as reverting.
- **For all UI/frontend work, follow SKILL.md** - Contains design principles, visual hierarchy, accessibility requirements, and component patterns
- **NEVER guess** - Do not assume, estimate, or calculate values. Use exact values from the design source, or ask for clarification. (The Figma MCP plugin is currently disabled — if a design needs Figma values, ask the user to re-enable it.)
- **NEVER summarize** - Do not paraphrase or summarize instructions. Follow them exactly as given.
- **Look at pixels and placement in detail** - Pay close attention to exact pixel values, spacing, and positioning. Do not approximate.

## Browser Testing Tools
Three browser automation options available. Use in this order of preference:

### 1. Agent Browser (PREFERRED)
Vercel's agent-browser CLI at `/opt/homebrew/bin/agent-browser`. Fast, headless browser automation.
```bash
agent-browser open <url>           # Navigate to URL
agent-browser snapshot             # Get page structure (for AI)
agent-browser snapshot -i          # Interactive elements only
agent-browser click "text=Button"  # Click by text
agent-browser find text Discover click  # Find and click
agent-browser wait 2000            # Wait ms
agent-browser screenshot           # Take screenshot
agent-browser close                # Close browser
```
GitHub: https://github.com/vercel-labs/agent-browser

### 2. Claude in Chrome
MCP tools (`mcp__claude-in-chrome__*`) for direct browser control. Requires Chrome extension.

### 3. Playwright
For automated testing scripts.

## About
Personal design portfolio for Carlos Tarrats, a Product Designer focused on simplifying complex systems. Live at https://tarrats.xyz, served by Cloudflare Pages (see Deployment). https://carlostarrats.github.io redirects there.

## Owner
- **Name:** Carlos Tarrats
- **Role:** Product Designer
- **Focus:** 0-1 product development, enterprise systems, complex system simplification
- **LinkedIn:** https://www.linkedin.com/in/carlos-t-b869016

## Archive Reference
The previous portfolio (v1) is preserved in the `archive/v1` branch. Reference it for:
- Project content and descriptions
- Image assets (in `images/` folder)
- Previous design approach and styling

### Projects from v1:
1. **DDS (Defense Digital Service)** - DoD product & service design (CUI/Secret)
2. **LoCA** - 0-1 art marketplace with QR-based purchasing
3. **Kikoff** - Financial education marketplace discovery
4. **Sourceability** - RFQ platform for electronics sourcing
5. **ELOQUII (Walmart)** - Plus-size fashion e-commerce
6. **Control** - Open source LLM interface (personal project)
7. **RankBee AI** - 0-1 SaaS for AI SEO
8. **Experiments** - Web experiments including Mood Atlas

## Tech Stack (v2 - Current)
- Static HTML/CSS/JS
- Cloudflare Pages hosting (project `carlos-portfolio`), plus one Pages Function: `functions/_middleware.js`
- No build process (vanilla)

### Fonts (all self-hosted in `fonts/`)
- **Nyght Serif Light** - h1 headings (`NyghtSerif-Light.woff2`)
- **Instrument Serif** - h2 headings, labels, project titles (`InstrumentSerif-Regular.woff2`, `InstrumentSerif-Italic.woff2`)
- **Baskervville** - Chat panel, see-more tags (`Baskervville-Regular.woff2`)
- **Geist Pixel** - Preloader animation (`GeistPixel-Triangle.woff2`, `GeistPixel-Line.woff2`, `GeistPixel-Circle.woff2`)
- All fonts are preloaded via `<link rel="preload">` on every page
- No external font dependencies (Google Fonts removed)

## Current Projects (Homepage)
1. **AdaptiveShop** - Modern ecommerce platform with AI features
2. **Defense Digital Service** - DoD digital transformation and high-security government systems
3. **Control** - Local-first on-device LLM app for iPhone
4. **RankBee** - AI visibility tooling for ChatGPT, Gemini, content quality, and generative search
5. **Frank** - Local-first collaboration layer for feedback on URLs, files, or canvases

## More Section (Homepage)
1. **LoCA** - Discovering local art through physical spaces
2. **Eloquii** - Flexible commerce systems for fashion retail
3. **Photography** - Exhibited film photography
4. **Flip** - Visual diff tooling for Git commits
5. **Mood Atlas** - Apple Music visualization through Thayer's mood model
6. **Muse** - Visual-first media library exploration (disabled link)
7. **AA Gallery** - Creative and brand work for American Apparel
8. **Spirit Ivory** - Atmospheric exploration game (disabled link)

## Repository Structure
```
/                    # Root - main site files
├── index.html       # Homepage
├── styles.css       # Main stylesheet
├── sitemap.xml      # SEO sitemap
├── robots.txt       # Crawler instructions
├── llms.txt         # LLM-readable site summary
├── privacy.html     # Privacy page
├── 404.html         # Not-found page (gives real 404s on Cloudflare Pages)
├── 404.md           # Not-found page for AI agents (Markdown)
├── functions/       # Cloudflare Pages middleware: Markdown for AI agents
├── .nojekyll        # Disables Jekyll for GitHub Pages
├── carlos-chat-proxy/ # Vercel serverless proxy for chat API
├── fonts/           # All self-hosted fonts (Nyght Serif, Baskervville, Instrument Serif, Geist Pixel)
├── images/          # All image assets
├── mood-atlas/      # Mood Atlas built app (compiled)
│   ├── index.html
│   └── assets/      # JS/CSS bundles
├── mood-atlas-src/  # Mood Atlas source (gitignored, local only)
└── projects/        # Project detail pages
    ├── adaptiveshop.html
    ├── control.html
    ├── dds.html
    ├── eloquii.html
    ├── frank.html
    ├── kikoff.html
    ├── loca.html
    └── rankbee.html
```

## Project Pages (v3)
- Full rebuild and backup map: `docs/portfolio-v3-how-it-was-made.md`.
- Generated from the Paper file "Portfolio v3" (Project – * artboards) by `tools/portfolio-assets/build-project-pages.py`. Don't hand-edit `projects/*.html` for layout changes: change Paper, re-export, rebuild.
  - Inputs: get_jsx (includeNodeIds) + get_tree_summary (depth 10) per artboard, saved as `<slug>.jsx` / `<slug>.tree.txt` in a folder passed as the first argument. The current exports are in `tools/portfolio-assets/paper-export/` (re-export from Paper after design changes).
  - Images are downloaded from Paper, resized to 2× display width, and written to `images/<project>/v3/`.
  - Next links follow the homepage order (PAGES list in the script).
- Shared styles and behavior: `project.css`, `project.js` (lightbox with prev/next and keys, inline video play/pause).
- About and Contact load `page.css` after `styles.css`, which matches them to the homepage column (1096 max), hero h1, body type and footer.

## AI / Agent Files
- `llms.txt` (index), `llms-full.txt` (full text of every project page, generated by `tools/portfolio-assets/build-llms-full.py` after rebuilding pages), `agents.md` (notes for AI agents), all referenced from `robots.txt`.
- `llms.txt` has a "When to use this site" section (Is Agentic checks for explicit when-to-use guidance). Keep it specific when editing.

### Agent readiness (added 2026-12-08)
Scored with Is Agentic: `npx is-agentic tarrats.xyz` (report at https://is-agentic.com/scan/tarrats.xyz). Went from 74 to 99/100. The CLI only returns the latest saved report; click **Rescan** on the report page for a fresh one.
- **Real 404s:** Cloudflare Pages serves the homepage with a 200 for unknown paths when there's no `404.html` (it treats the site as a single-page app). `404.html` must stay at the root, with absolute paths (`/styles.css`), since it's served at any depth.
- **Markdown for agents:** `functions/_middleware.js` runs on every request. When the `Accept` header includes `text/markdown` it returns: the homepage as `llms.txt`; other pages converted from their `<main>` (headings, paragraphs, list items, dt/dd, captions); unknown paths as `404.md` with a 404 status. Markdown responses use `Content-Type: text/markdown` and `Vary: Accept`; HTML responses get `Vary: Accept` added. Everyone else gets the static site unchanged.
- **Trust pages:** `/about`, `/contact`, `/privacy` should each have 500+ characters. Contact has about 100 characters, the only check left failing; adding visible copy there is Carlos's call. `privacy.html` is written from what the code actually does (no analytics or cookies; Cloudflare/GitHub request logs; the chat sends messages and page text to the Vercel proxy, then Google Gemini; About loads GitHub activity from a third-party API). Update it if any of that changes.
- **No Worker:** a separate Cloudflare Worker (`tarrats-agent-edge`) briefly did this and was deleted. Keep it in the repo as Pages middleware, the same pattern as the Lineform, Surface Camera and AdaptiveShop marketing sites. A Worker routed on tarrats.xyz would run before the middleware and override it.
- Cloudflare's built-in "Markdown for Agents" setting needs the Pro plan; all of Carlos's domains are on Free.
- Test locally with `npx wrangler pages dev . --port 8798` (the Python preview server doesn't run the middleware). Live checks:
  `curl -sS -L -i -H 'Accept: text/markdown' https://tarrats.xyz/` and the same with `/some-path-that-does-not-exist`.
- Ignored on purpose (not relevant for a portfolio): API docs, MCP server, free tier and brand-search checks.

## SEO & Accessibility
All pages include:
- Meta descriptions
- Canonical URLs
- Open Graph tags (og:type, og:title, og:description, og:url)
- Twitter card tags
- Skip navigation link for keyboard users
- Aria labels on interactive elements
- Alt text on images

Homepage also has:
- JSON-LD structured data (Person schema)
- Favicon (favicon.svg)
- Share image (og:image, twitter:image)

## Removed Features
- **Brand Carousel** (removed 2026-02-05): 3D rotating carousel with infinite scroll. CSS still commented out in `styles.css`; images in `images/brand/`. Full history in git.
- **Vimeo Embeds** (removed with Brand Carousel): IDs `367486985` (LoCA), `367487760` (American Apparel).

## Deployment
- Push to `main` auto-deploys. tarrats.xyz is served by **Cloudflare Pages** (project `carlos-portfolio`, account "Carlostarrats@icloud.com's Account", DNS on Cloudflare), which builds from this repo's `main` in about a minute; check it at https://carlos-portfolio-8nt.pages.dev.
- GitHub Pages also builds `main`, but carlostarrats.github.io only redirects to tarrats.xyz.
- No build step required for static files
- `.nojekyll` file must remain for proper asset loading
- Cloudflare access: `wrangler` is logged in through OAuth. The shell's `CLOUDFLARE_API_TOKEN` can't deploy Workers or read zone rules, so run wrangler with `env -u CLOUDFLARE_API_TOKEN`.

## Commands
```bash
# View archived v1 files
git show archive/v1:<filename>

# Example: view old index.html
git show archive/v1:index.html

# List all files in archive
git ls-tree --name-only archive/v1
```

## Hero Flicker
- Cycles through images behind the hero text
- 1.5 second interval between images
- Crossfade transition with opacity
- Images stored in `images/hero-flicker/`

## Image Optimization
Images must be resized before adding to the site:

### Hero Flicker (`images/hero-flicker/`)
- **Target size:** 700×394px (retina-ready for 350px display)
- **Format:** JPG
- **Command:** `sips -z 394 700 <image.jpg>`

## Video Assets
MP4 videos used in project cards and detail pages.

### Guidelines
- **Target size:** Under 600KB per video where possible
- **Format:** MP4 (H.264)
- **Fast start:** Run `ffmpeg -i input.mp4 -c copy -movflags +faststart output.mp4` before committing new MP4s. This moves the MP4 `moov` atom to the front without re-encoding or changing quality.
- **Homepage card attributes:** `loop muted playsinline class="deferred-video" data-src="..."`
- **Project inline video attributes:** `muted loop playsinline preload="metadata"`; do not add `autoplay`
- Hero videos should be ~500KB or less

### Locations
- `images/adaptiveshop/` - AdaptiveShop project videos
- `images/control/` - Control project videos
- `images/eloquii/` - Eloquii project videos
- `images/frank/` - Frank project videos

### Loading Behavior
- Homepage videos are deferred with `data-src`; JavaScript attaches the `<source>` only when the card is near the viewport.
- Project page videos are managed with `IntersectionObserver`; they play near the viewport and pause when offscreen.
- Manual/controlled videos, such as the DDS video, keep `controls preload="metadata"` and are not autoplay-managed.
- Lightbox videos still autoplay after the user opens the lightbox.

## Skeleton Loading
Loading states shown before images/videos are ready:
- Gradient pulse animation (`skeleton-pulse`)
- Applied via `.is-loaded` class toggle
- JavaScript detects `img.complete` or `video.readyState >= 3`
- Skeleton removed once asset is ready

## Design Notes (v2)
- Dark background (#252525)
- Mobile responsive with media queries
- Smooth transitions and animations

## Mood Atlas
Interactive 3D music visualization (React + Three.js + Vite). Live at https://tarrats.xyz/mood-atlas/ and https://mood-atlas.tarrats.xyz/

**Detailed docs live in `mood-atlas-src/CLAUDE.md`** (gitignored, local-only) — covering the emotion-analysis pipeline (`enrich.js` → `blend.js`), data refresh, and the two-target build/deploy (Vercel primary + GitHub Pages bundled copy). Read that file before working on Mood Atlas.

## Carlos LLM Chat
- "Ask my AI" nav button on every page (`chat-modal.js`/`chat-modal.css`) opens the chat as a centered near-black phone over a see-through, lightly blurred gradient from white to the nav dot's color; the dot cycles green, blue, purple, orange and each answer keeps the color it arrived on; proxy at `carlos-chat-proxy.vercel.app`
- Proxy only works from live domain (not localhost)
- Starter question buttons for common topics
- Supports multi-turn conversation history
- Chat panel cannot be tested locally — test on live site after deploy

## Designing with AI interactions
- `ai-play.js`: ✨ rains robots, ⚡ glitches the "Faster isn't the same as better" paragraph, 📸 shows a suggestion card
- Project pages have a full-width light green TL;DR under "The story" (`TLDR` dict in the build script); American Apparel and the AI page have none
- Desktop only (800px+): a hand-drawn cat sleeps on the TL;DR's top edge, 20px right of 70% across, with Zzz's, breathing, ear/tail twitches and light green grass (#D7F4DB) fading out on both sides. Added by `project.js`, styled in `project.css` (`.pp-cat`); not in Paper or the build script

## More work birds
- Desktop only (800px+, mouse): `home-birds.js` (styles in `home.css`, `.more-birds`). Five small hand-drawn line birds (like the TL;DR cat) fly in when the More work list scrolls into view and perch on its top line in two groups, then sit still. A mouse near a perched bird sends them up for one loop around that spot, flapping; they land back on the line away from it. Reduced motion: they just sit.
- Replaced the hard-hat worker peeker (`home-monster.js`, removed 2026-12-06; in git history).

## About page drawing
- Desktop only (800px+, mouse): `about-draw.js` (styles at the end of `page.css`, `.about-draw`, `.draw-on`, `.is-drawing`). The cursor is a paintbrush; press and drag to draw anywhere except links, buttons, the nav, and the Library / Experience / GitHub scrollers, which keep their normal cursors. A buffer around links (20px) and scrollers (28px) shows a plain arrow and does not draw.
- Pen colors: the brush starts black. Every press to paint raises a small white watercolor tray (238×60, `.draw-palette`, fixed at bottom center, 40px above the bottom of the window), built from shaded layers with no outlines: a recessed floor, an empty brush groove, seven tall oval paint cakes in sunken pans (black, purple, blue, green, yellow, orange, red) that pop in one by one, and a hang tag with a hole tucked behind the right end. It waits 3.5s after you let go (1.5s after the mouse leaves it, 0.7s after a pick), then always goes away; the next press brings it back. Pan positions are set through `el.style` because the page's CSP blocks inline style attributes.
- Marks are watercolor brush strokes, made by stamping a painted brush tip along the path, turned to the direction of travel (no joints, so curves stay whole). Each stroke paints its own tip on a small canvas (24×64): clumps of bristle marks with uneven gaps over a faint wash, in 4 "loads" where some bristles hold little paint, blended every 36px so streaks fade in and out; drier, flecked versions of the same tip take over as the press goes on. The edges swell, narrow and drift slightly. A soft pooled blot where the brush lands, a short taper in, faster strokes run thinner, and the color thins toward the white page the longer the button is held (up to 30% lighter, mostly in the first 5s; tinted tips cached per 250ms step). The brush runs dry after 12s (it thins over the last 2s); let go and press again to keep painting.
- Ink is painted on 1024px-tall canvas tiles laid on the page, so it scrolls natively with the page. Gone on reload.
- Drawings bend when the text rewraps (window resized within desktop): across, each point keeps its share of `main`'s width; down, it keeps its place between the nearest block edges above and below (tops/bottoms of headings, paragraphs, rows, photos, scrollers). Widening again restores the original.

## Preloader
- "Thinking" screen with animated card stack
- Currently disabled (`if (true || ...)` bypass in index.html)
- Can be re-enabled by removing `true || ` from the preloader script
- Waits for fonts + 4s minimum display time when enabled
