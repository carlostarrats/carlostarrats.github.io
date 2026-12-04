# Portfolio homepage and project pages redesign

Date: 2026-12-03
Status: approved 2026-12-03

## Intent

The homepage shows a thumbnail grid of projects on tinted cards, and the project pages read like long case studies. Carlos wants the site to work for one reader:

> Someone with his resume open, short on time, comparing him to a thousand other designers who are each good at one thing.

In one quick scroll that reader should come away with:

1. **Visual sense.** Carlos has worked across disciplines (art direction, print, brand, product, code). The site itself proves this through cropping, motion, type and restraint. The copy does not claim it.
2. **He builds, and builds well.** Many recent projects were designed *and* built by him.
3. **Honesty about the limits.** Since 2021 most of his work has been in secure DoD systems or stayed with the companies he did it for. What's shown is what he's done, not what he can do. Saying this plainly filters out interviews that would go nowhere.
4. **Real stories, not UX theater.** He doesn't have iteration histories and doesn't want to fake one. Each project is told straight: the setup, what it was actually like, what he did, and the dates.

## Goals

- The homepage gives the feel of every featured project from the scroll alone, using motion where the work warrants it.
- Clicking a project opens its page, which has more depth: a short story, static images, and scrolling mockups.
- The confidentiality caveat is impossible to miss on the homepage.
- Fewer words everywhere.

## Non-goals

- Changing the nav (name left; Work, About, Contact right), the About page, or the Contact page.
- Changing the fonts or the overall type system.
- The chat panel, preloader, or Mood Atlas.

## Anti-goals (a failure even if it works)

- Process-heavy case studies (Problem → Process → Solution → Outcome).
- Lots of text.
- Motion that is only a slideshow of rotating images.
- Shadows, device frames, or colored and gradient card backgrounds.
- Version tabs or private build labels showing in RankBee assets (6.9, 6.23, 7.7 and so on).

## Constraints

- Static HTML/CSS/JS on GitHub Pages, with no build step (see `CLAUDE.md`).
- Video rules from `CLAUDE.md`:
  - MP4/H.264, ideally under ~600KB.
  - Run `-movflags +faststart` on every file.
  - Homepage videos are deferred through `data-src`.
  - Project-page videos use `muted loop playsinline preload="metadata"` with no `autoplay`.
- Image sizing rules from `CLAUDE.md`.
- Never commit without being told to. Never revert files.
- Follow `SKILL.md` for UI work.
- No guessed values. Exact values come from the approved Paper mockup.

## Approaches considered

1. **One long scroll, with no project pages** (burd.in style). Fastest to scan, but the homepage gets very long and the stories have nowhere to live.
2. **A curated scroll plus project pages.** ✅ Chosen. The homepage scrolls through every featured project, each with a large visual section. A compact More Work table follows. Each project links to its own page with the story and more images. This keeps the homepage scannable, adds the motion Carlos liked on newapology.com and burd.in, and keeps the project-page template he likes.
3. **A compact index that opens stories in popups** (meliketurgut.com style). Charming, but it throws away the project pages.

## Decided by Carlos

### Visual system
- One background everywhere: `#F6F6F6`.
- Same fonts and the same overall design language.
- No shadows and no device frames. Each asset takes the shape of what it is.
- **Gray-backed screenshot tiles are square-cornered.**
- **Phone screens and web-page screenshots get one small, consistent corner radius.** The exact value is set in the Paper mockup.
- The layout is free to change. There is no 3-column requirement on the homepage or the project pages. One image full width, two side by side, and mixed patchwork are all fine.
- Keep the lightbox (zoom, plus left and right navigation) on project pages.

### Homepage
- **The headline stays exactly as it is now:**
  > Product designer making complex systems feel clear, useful, and human. *I've designed products across startups, enterprise, and public-interest technology.*
- **The paragraph under it becomes:**
  > I work across product, brand, and code. ==Since 2021, most of my work spans secure and confidential systems.== What's here is what I can share, not the limit of what I can do.

  The highlighted sentence gets a marker-style highlight. It is the one strong color moment on the page.
- **Pinned note, homepage only.**
  - A small card fixed to the bottom of the screen with a close (✕) button.
  - It appears shortly after the page loads.
  - Closing it hides it for the current visit only (sessionStorage), so a return visit shows it again.
  - Wording (may be tightened):
    > **A note for portfolio reviews.** I'm very limited in what I can show. My recent work spans secure and confidential systems, so reviews focus on personal projects and earlier work.
- **Featured scroll, in this order** (order may be adjusted in Paper):

  1. **Eloquii.** The hero motion piece, in the spirit of the "latest project" video on newapology.com: a produced video moving through several things, not rotating stills. The Eloquii checkout draft and Eloquii print work fold into this project.
  2. **DDS.** The existing DDS video is the motion piece. It plays muted and inline on the homepage; on the DDS page it keeps its controls.
  3. **AdaptiveShop.** A screen recording of the live web app. Carlos signs in himself (email code), then hands control over.
  4. **Control.** Recorded by running the app in the iOS Simulator.
  5. **RankBee.** Captured from https://rankbee-prototype.vercel.app, plus the existing mockup, cropped so no version tabs show.
  6. **Surface Camera.** Fresh captures of the current app. Example images are fine; the point is moving around the app.
  7. **Lineform.** Fresh captures of the current Mac app.
  8. **Agent Ring.** His AI screensaver: a quiet Mac screen showing what an AI coding agent is doing while you're away. Recent, fun, speaks to AI. Designed & built. Source: `~/Documents/Projects/Agent Ring`.
  9. **American Apparel.** A patchwork of images instead of the current video page. Folds in the relevant print work.
  10. **LoCA.**

- **More Work table** (keeps today's table style): Frank, Luz Photo, Kikoff, APDI, Mood Atlas, Photography. Muse, Replicator, Flip, and Spirit Ivory come off the site for now (not good enough yet).
  - Print Media leaves the list; its pieces move into Eloquii and AA.
  - Frank leaves the featured grid.
  - Luz stays in More Work because the app is still changing.
- Not in v1: Amazon and Sourceability. The `images/amazon-*` folders stay for later.

### Project pages
- **Top half stays structurally the same:** the title, then the description in two columns.
- **The bottom half is rebuilt:**
  - A short story in meliketurgut style: the setup, what it was actually like, what he did, and the dates. No outcome-metrics framing.
  - Then a gallery of static images and scrolling mockups (long pages shown as scrolling video) in a patchwork layout.
  - Captions are short, or there are none.
- Eloquii's story, in Carlos's words: he was brought into an organization that wasn't design-led, had to win people over, stuck it out where others would have left, and shipped work he's proud of.

## Process (staged, to avoid rework)

1. **Stage 1: homepage.**
   - Build the homepage mockup in Paper (desktop and mobile) from existing assets.
   - Carlos reviews it.
   - Once he approves, build the homepage in code.
   - This sets the exact values: radii, spacing, type sizes, and highlight color.
2. **Stage 2: one project page (Eloquii).**
   - Build it in Paper with its story text, written with Carlos and kept short.
   - Carlos reviews it, then build it in code.
3. **Stage 3: the remaining project pages.**
   - Gather content and build every other page on the approved Eloquii pattern.
   - Revise as Carlos reviews.

Content gathering happens inside each stage, for the pages in that stage:
- recordings (Simulator, Mac app, browser);
- exports from Paper;
- motion pieces;
- compressing every file to the video rules.

This is the largest part of the work.

## Calls made after review (Claude's, for Carlos to check)

1. **Background is site-wide.** The site is already light: `styles.css` ends with a white `body` override. So `#F6F6F6` just replaces that value on every page, including About and Contact. Their layouts and content stay as they are.
2. **Every featured project gets its own page in the new template**, including Surface Camera, Lineform, American Apparel, and LoCA. Pages for products with a public site (Surface Camera, Lineform, RankBee) link out to it from the page.
3. **Pages for folded projects are kept but unlinked**: `eloquii-checkout-draft.html`, `print-media.html`, and `kikoff-discovery.html`. Nothing is deleted. Update `sitemap.xml` and `llms.txt` to match the new lineup.
4. **The Kikoff and Frank pages stay as they are in v1.** They are linked from the More Work table.
5. **DDS homepage motion** is a short, muted, compressed loop cut from the hosted DDS video, under ~600KB and deferred. The DDS page keeps the full video with controls.
6. **Asset sources:**
   - The Paper file "Scratchpad", "Portfolio" board.
   - `images/`.
   - AA material in `~/Documents/Projects/AA/My Work`.
   - The `archive/v1` branch (`brand-aa-*`).
   - `images/americanapparel/` and `images/eloquii-print/` are empty today.
7. **The Paper mockup is built by Claude.**
   - Code waits for Carlos to approve the homepage and Eloquii mockups.
   - The other project pages reuse the approved Eloquii values; no separate approval is needed for each page.

## Left to the builder

- The exact layout of each homepage section (full width, two-up, or patchwork), varied for rhythm and settled in Paper.
- Which projects get a produced motion piece and which get a simple loop or a static patchwork. Eloquii and DDS definitely get motion.
- The scrolling-mockup technique (ffmpeg pan over a tall export, or a screen recording).
- How the table's rows and hover previews adapt to the new background.
- Mobile behavior for the sections and the pinned card.

## Homepage mockup review (2026-12-03, Carlos)

Paper file: "Portfolio v3" (https://app.paper.design/file/01M8YNKGD5PWWHSFDR8NMXY3C9). Two artboards: Home – Desktop and Home – Mobile.

**Visual decisions**
- **Background:** `#F0F0F0`. This replaces `#F6F6F6`.
- **Gray tiles:** `#E3E3E3`.
- **Table rules:** `#D4D4D4`.
- **Marker:** `#F2FF66`, drawn as a real highlighter stroke with tilted, uneven ends (the same idea as Lineform). On a line wrap, each line gets its own stroke.

**Pinned note wording**
> A note for portfolio reviews. I'm very limited in what I can show. My professional work since 2021 is confidential, so reviews focus on personal projects.

- No security-level labels; say the work spans secure and confidential systems.
- No "earlier work". Old work like Eloquii doesn't land in interviews.

**Featured order (updated)**
1. Eloquii
2. DDS
3. AdaptiveShop
4. Lineform
5. Control
6. Surface Camera
7. RankBee
8. Agent Ring
9. American Apparel
10. LoCA

**Per-project notes**
- **Eloquii:** the tag is "Web + iOS · Brand". The Eloquii doc in Paper also has 3 thin marketing emails, which go on the project page.
- **RankBee:** Carlos advises; he did not build it. The tag is "Web app · Advisor", not "Designed & built". https://rankbee-prototype.vercel.app is an AI-built mockup used to show how the product looks and works.
- **AdaptiveShop:** still in progress.
- **LoCA:** use the newer redesign in `~/Documents/Projects/LoCA-github-workin` (it needs to be run locally), not the old live site.

**Next step:** gather the homepage motion pieces:
- Eloquii reel
- DDS loop
- AdaptiveShop recording
- Lineform
- Control
- Surface Camera
- RankBee prototype
- Agent Ring
- American Apparel
- LoCA
