# Agent notes: per-feature details

Moved out of `CLAUDE.md` to keep it short. Read the section for a feature before changing it.

## Homepage content

Current projects (main list): AdaptiveShop, Defense Digital Service, Control, RankBee, Frank.

More section: LoCA, Eloquii, Photography, Flip, Mood Atlas, Muse (disabled link), AA Gallery, Spirit Ivory (disabled link).

## Repository layout notes

- `projects/*.html` are generated (see Project Pages in `CLAUDE.md`).
- `mood-atlas/` is the compiled Mood Atlas app (`index.html` + `assets/`); `mood-atlas-src/` is its source and is gitignored, local only.
- `carlos-chat-proxy/` is the Vercel serverless proxy for the chat.
- `fonts/` holds every font; `images/` every image asset.

## Design notes (v2)

- Dark background (#252525)
- Mobile responsive with media queries
- Smooth transitions and animations

## Hero Flicker

- Cycles through images behind the hero text at a 1.5 second interval, crossfading with opacity.
- Images live in `images/hero-flicker/`. Resize new ones to 700×394px JPG (retina for 350px display): `sips -z 394 700 <image.jpg>`.

## Video locations and loading

- Project videos: `images/adaptiveshop/`, `images/control/`, `images/eloquii/`, `images/frank/`.
- Homepage videos are deferred with `data-src`; JavaScript attaches the `<source>` only when the card is near the viewport.
- Project page videos are managed with `IntersectionObserver`; they play near the viewport and pause when offscreen.
- Manual/controlled videos, such as the DDS video, keep `controls preload="metadata"` and are not autoplay-managed.
- Lightbox videos still autoplay after the user opens the lightbox.

## Skeleton loading

Loading states shown before images/videos are ready:
- Gradient pulse animation (`skeleton-pulse`)
- Applied via `.is-loaded` class toggle
- JavaScript detects `img.complete` or `video.readyState >= 3`
- Skeleton removed once asset is ready

## Carlos LLM Chat (UI)

- "Ask my AI" nav button on every page (`chat-modal.js`/`chat-modal.css`) opens the chat as a centered near-black phone over a see-through, lightly blurred gradient from white to the nav dot's color; the dot cycles green, blue, purple, orange and each answer keeps the color it arrived on.
- Starter question buttons for common topics; supports multi-turn conversation history.

## Designing with AI interactions

- `ai-play.js`: ✨ rains robots, ⚡ glitches the "Faster isn't the same as better" paragraph, 📸 shows a suggestion card
- Added 2026-12-09: 🎧 in the "Tuning out the hype" heading floats 7 music notes up in tinted bubbles that pop, then the notes fall down the page out of view (skipped with reduced motion); "slider" in "A baseline" is a working `role="slider"` (drag or arrow keys), with no readout text and no text selection while dragging. The snail that was here first was cut
- "Taste is personal" names (Paula Scher, Push Pin, David Carson; Chris Ashworth was cut 2026-12-09 because he overlapped with Carson) are buttons in Fraunces Black Italic (soft, 144pt, static instance subset to letters: `fonts/Fraunces-BlackItalic-Soft.woff`, 10 KB, declared in `page.css` so it only downloads where used). The site-wide `body *` font rule is `!important`, so `.taste-name` needs `!important` too. Hover previews, click pins a hand-drawn cloud card with one image from `images/ai/taste/` (Carlos's picks; full-size originals in `sources/`, not for commit) and a short caption (no source links, by choice); Escape or an outside click closes it (no X, by choice)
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

## Agent readiness score history

Scored with Is Agentic: `npx is-agentic tarrats.xyz` (report at https://is-agentic.com/scan/tarrats.xyz). Went from 74 to 99/100 on 2026-12-08. The CLI only returns the latest saved report; click **Rescan** on the report page for a fresh one.
- Contact has about 100 characters (trust pages should have 500+), the only check left failing; adding visible copy there is Carlos's call.
- Ignored on purpose (not relevant for a portfolio): API docs, MCP server, free tier and brand-search checks.

## Removed features

- **Brand Carousel** (removed 2026-02-05): 3D rotating carousel with infinite scroll. CSS still commented out in `styles.css`; images in `images/brand/`. Full history in git.
- **Vimeo Embeds** (removed with Brand Carousel): IDs `367486985` (LoCA), `367487760` (American Apparel).

## Archive reference (v1)

The previous portfolio (v1) is preserved in the `archive/v1` branch. Reference it for project content and descriptions, image assets (in `images/`), and the previous design approach and styling.

Projects in v1: DDS (Defense Digital Service, DoD product & service design, CUI/Secret); LoCA (0-1 art marketplace with QR-based purchasing); Kikoff (financial education marketplace discovery); Sourceability (RFQ platform for electronics sourcing); ELOQUII (Walmart, plus-size fashion e-commerce); Control (open source LLM interface, personal project); RankBee AI (0-1 SaaS for AI SEO); Experiments (web experiments including Mood Atlas).

```bash
git show archive/v1:<filename>      # e.g. git show archive/v1:index.html
git ls-tree --name-only archive/v1  # list all files in the archive
```

## Present mode
Project pages have a Present button in the top bar (or press P, or add `?present` to the URL). `present.js` reads the page at that moment and builds the slides, so editing a page in Paper and rebuilding updates its deck; there is no separate deck to maintain. `project.js` loads `present.js` and `present.css`.
- What it picks, and why, is in the comment at the top of `present.js`. In short: title, hero picture with premise then reality, the story as headline-plus-detail points, each section's pictures with the paragraph that explains them, live product last. TL;DR, branding sections (`.pp-brand`), section-heading-only slides and paragraphs with links are left out.
- Carlos's goal for it: a good live presentation, not a copy of the page. Judge changes by whether the deck tells the story well, not by the rules alone. AdaptiveShop is the deck he approved as the reference (2026-12-22).
- Each line is the page's own words in its own order; it only leaves words out. When a slide misses the point, the fix is usually to put the point first in that paragraph on the page.
- One project per deck. Full screen is opt-in (button or F).
