# Accessibility audit: tarrats.xyz (Dec 9, 2026)

## Current score
| Area | Before | After |
|---|---|---|
| Accessibility | 44 | **95** |

The audit covered accessibility only (WCAG 2.2 AA).

## What's still holding the score back (5 points)
| Check | Points lost | Fix | Who |
|---|---|---|---|
| Motion | 2.5 | Add a visible pause control for the homepage reels, banner robots and drifting contact links | Owner (design) |
| Target size | 2.5 | About page GitHub day cells: centres at least 24px apart. Drawing palette colour buttons: 24×24 hit areas | Owner (design) |

## Owner decisions
- **Greys:** set to the lightest value that passes. That's #767676 on white, #6D6D6D on the Eloquii #F0F0F0 panel, and nav hover opacity 0.59.
- **Paper file:** the Eloquii review credits still use #8E8E8E in Paper. The page generator maps them to #767676 when it builds the page. Update the Paper file by hand when you're in it.
- **DDS video:** it has burned-in (open) captions, which meets WCAG 1.2.2.

The full audit report follows. It mentions screenshots, Lighthouse JSON and other files in a local `audit/` folder; that folder isn't committed.

---

# Accessibility audit: tarrats.xyz (WCAG 2.2 AA)

Scope: Area 3 (Accessibility) only. SEO and AI SEO were not audited in this pass.
Date: 2026-12-09. Branch: `codex/2026-oct-30-a` (uncommitted changes, nothing pushed or deployed).

Pages covered (17 + interactive states): `/`, `/about.html`, `/contact.html`, `/privacy.html`, `/designing-with-ai.html`, `/404.html`, and all 11 project pages in `projects/` (adaptiveshop, dds, surface-camera, lineform, control, rankbee, eloquii, loca, american-apparel, frank, kikoff). Interactive bits checked: the "Ask my AI" chat (`chat-modal.js`, on every page except 404), the project image lightbox (`project.js`), the homepage review note, the DDS video, the floating contact links and morphing-blob iframe (`contact-float.js`, `contact-metamorphosis.html`), the About library, work history, GitHub grid and drawing palette (`library.js`, `github-activity.js`, `about-draw.js`), the Designing with AI play buttons (`ai-play.js`), the banner robots and More work birds (`ai-banner-robots.js`, `home-birds.js`) and the TL;DR cat (`project.js`).

Not in scope or not live: `back-to-top.js`, `about-chat.js`, `case-study.js` and the preloader are not loaded by any public page (the preloader only exists in `preloader-test.html`). Mood Atlas lives on its own subdomain (`https://mood-atlas.tarrats.xyz`); axe found 0 violations on its landing view, and it is built from a separate source, so it isn't scored here.

## Method and tools

- **axe-core 4.x** via `@axe-core/playwright`, default rule set (WCAG 2.0/2.1/2.2 A/AA plus best practices, the same rules `@axe-core/cli` runs), at desktop 1440×900 and mobile 390×844, after scrolling each page to load lazy content. Also run with the chat open and the lightbox open. Raw results are in `audit/a11y/axe-before-local/`, `audit/a11y/axe-before-prod/` and `audit/a11y/axe-after-local/`.
- **Lighthouse** (accessibility category only), headless Chrome with a fresh temporary profile for every run: mobile twice and desktop once per page on localhost, plus mobile once per page on production. JSON is in `audit/a11y/lighthouse/`. Other audits were running on the machine at the same time. The two mobile runs matched on every page, and accessibility scores don't depend on timing, so the noise didn't affect them.
- **Playwright** scripts (kept outside the repo) that: Tab through every page and record each stop, comparing a screenshot of the focused element with the same element blurred to show whether a focus indicator appears, and checking whether anything covers it; drive the chat, lightbox, play buttons, work-history scroller and GitHub grid by keyboard; check 320px width and 200% zoom (640×400 CSS px) for horizontal scrolling and clipping; measure target sizes, including the WCAG 2.2 spacing exception; and compare full-page screenshots of production with localhost after the fixes (reduced motion, video, canvas and live data hidden) to confirm the look at rest didn't change.
- **curl** and source reading for markup, CSS and the video's audio track (`ffprobe`).

Production and localhost were identical before the fixes: the same 5 axe rules, node counts and Lighthouse scores on every page.

## 1. Scorecard

| | Before | After (code fixes applied) | After owner OKs the colors below |
|---|---|---|---|
| **Accessibility (rubric, 0–100)** | **44** | **81** (code fixes) → **95** (owner-approved colors applied) | – |
| Lighthouse accessibility, mobile, mean of 17 pages | 95.8 (min 88, home) | 96.4 (min 95, designing-with-ai) | – |
| Lighthouse accessibility, home / about / contact | 88 / 93 / 96 | 96 / 96 / 96 | – |
| axe unique violations (critical/serious/moderate/minor) | 5 (0 / 3 / 2 / 0) | 1 (0 / 1 / 0 / 0) | 0 (projected) |
| axe violating nodes (both viewports, all pages) | 308 | 277 (all color contrast) | – |

Lighthouse per page (mobile run 1 / run 2 / desktop; production mobile in brackets):

| Page | Before: mobile 1 / mobile 2 / desktop [production mobile] | After: mobile 1 / mobile 2 / desktop |
|---|---|---|
| home | 88 / 88 / 88 [88] | 96 / 96 / 96 |
| about | 93 / 93 / 93 [93] | 96 / 96 / 96 |
| contact | 96 / 96 / 96 [96] | 96 / 96 / 96 |
| privacy | 100 / 100 / 100 [100] | 100 / 100 / 100 |
| designing-with-ai | 95 / 95 / 95 [95] | 95 / 95 / 95 |
| 404 | 100 / 100 / 100 [100] | 100 / 100 / 100 |
| each of the 11 project pages | 96 / 96 / 96 [96] | 96 / 96 / 96 |

The two mobile runs agreed on every page, so the median is the same number. After the fixes, the only failing Lighthouse audit on any page is `color-contrast`. About's `target-size` failure, which counted the 367 tabbable GitHub buttons, cleared once the grid became a single tab stop.

## 2. Per-check breakdown

### Automated violations (25): before 9, after code fixes 21, after the approved colors 25

Start at 25, subtract per unique axe rule: critical −8, serious −4, moderate −2, minor −1.

| axe rule | Impact | WCAG | Where (before) | Status |
|---|---|---|---|---|
| `color-contrast` | serious (−4) | 1.4.3 | 277 nodes on 15 of 17 pages (all but privacy and 404). See "Color contrast" below | Fixed with the owner-approved colors (section 4b) |
| `nested-interactive` | serious (−4) | 4.1.2 | About: `#github-activity-grid` was `role="img"` but held 371 focusable buttons | Fixed: `role="group"` (about.html), one tab stop with arrow keys (github-activity.js) |
| `label-content-name-mismatch` | serious (−4) | 2.5.3 | Contact: `#contact-email` had `aria-label="Email Carlos"` while it shows "Email carlos@tarrats.xyz" | Fixed: removed the `aria-label` (contact.html), so the name is the visible text |
| `meta-viewport` | moderate (−2) | 1.4.4 | Home: `maximum-scale=1.0` blocked pinch zoom on phones | Fixed (index.html line 5) |
| `region` | moderate (−2), best practice | – | Home and all 11 project pages: the skip link sat after the header, outside any landmark. About (desktop): the drawing palette added to `<body>` | Fixed: skip link is now the first element in `<body>`; palette is a labelled region |

Before: 25 − 4 − 4 − 4 − 2 − 2 = **9**. After: 25 − 4 = **21**.

### Keyboard (15): before Partial 7.5, after Pass 15

Before:
- **Project lightbox (all 11 project pages):** pressing Enter on an image opened the viewer, but focus stayed on the image behind it (`project.js`: `closeBtn.focus()` ran while the box was still `visibility:hidden`), and Tab kept moving through the page under the modal. Playwright: after opening, the active element was `IMG.pp-img "Enlarge: Setup"`, and Tab went to "Enlarge: Ring", "Enlarge: Chat"…
- **About GitHub grid:** 371 day buttons, each a tab stop. Tabbing past the section took 371 presses (my Tab run stopped at 220 stops while still inside the grid).
- **About drawing palette:** 7 colour buttons, invisible at rest (opacity 0), still took Tab focus on desktop.
- **Skip links:** on the homepage and project pages the skip link was the 6th tab stop, after the header links, so it skipped nothing. About, Contact and Designing with AI had none.
- Working well: the chat opens from the nav button with Enter, puts focus in the input, keeps Tab and Shift+Tab inside, closes with Esc and returns focus to the button. The lightbox arrow keys and Esc work. Work history scrolls with the arrow keys. The DDS video's native controls are reachable and Tab moves on past them (no trap). The review note closes from the keyboard. The Designing with AI buttons work with Enter and Esc. No keyboard traps on any page.

After: the lightbox focuses its close button on open (it retries for a few frames until the box is visible) and keeps Tab and Shift+Tab on Previous, Close and Next. The GitHub grid is one tab stop: Up/Down move a day, Left/Right a week, Home/End jump, Esc hides the tooltip. The palette is `inert` while closed. Every page now starts with a working skip link. About went from 371+ tab stops to 35.

### Visible focus (10): before Partial 5, after Pass 10

Before:
- **About library books (21):** the only focus style was `outline: 1px solid rgba(255,255,255,0.45)` (styles.css, `.library__book:focus .library__cover`), left over from the dark theme, so it was invisible on the white page. With a mouse attached the hover tooltip appeared; without one, there was no sign of focus at all. Screenshot check: no visible change on "The Waste Land".
- **Privacy and 404 skip link:** it slid in at `top:20px` but drew under the header (both `z-index:9999`, header later in the DOM), and its ring was white on white. Playwright: `OBSCURED: a.skip-link under top-bar`, no visible change.
- Everything else showed a ring, either the browser default or the site's own `#151515` ring. The header isn't sticky, so it never covers focused items.

After: books get a 2px `#151515` ring on `:focus-visible`. The skip link has a 2px `#151515` ring and sits above the header. These only show on keyboard focus; at rest nothing changes. Re-run: no page has a focus stop without a visible change, apart from the DDS video, where my blur-and-refocus method resets the native controls (a test limitation, not a page fault; tabbing through it by hand shows the controls' rings).

### Names and labels (10): before Partial 5, after Pass 10

Before:
- Contact email link: name "Email Carlos" didn't contain the visible "Email carlos@tarrats.xyz" (2.5.3).
- Chat: `role="dialog"` with `aria-modal` sat on the phone frame, but the Close button sits outside the phone. Screen readers in modal mode couldn't reach Close (Esc still worked).
- About library: each book's summary only existed in an `aria-hidden` hover tooltip, so screen-reader users got title and author but not the summary sighted users get.
- About GitHub grid: `role="img"` hid the 371 named buttons inside it from assistive tech while they still took focus.
- Work history scroller: `aria-label` on a `div` with no role (the label is ignored).
- Good: every icon button has a name (chat Close, Start over, Send; lightbox Previous, Close, Next; Dismiss note; play buttons), the chat input has a label, the chat log is `role="log"` with `aria-live`, and decorative SVGs, arrows and previews are `aria-hidden`. The site has no forms with error states (the chat shows its own errors in the live log).

After: email link named by its visible text. The dialog role, `aria-modal` and label moved to the whole overlay, so Close is inside the dialog. Each book carries its summary as visually hidden text (`library.js`). The grid is a labelled `group` of named buttons. Work history is `role="region"`, so its label counts. Chat icons are `aria-hidden`.

### Color contrast (10): before Fail 0, after the approved colors Pass 10

axe found 277 failing nodes on 15 pages. Lighthouse flagged 32 on home, 25 on about, 23 on eloquii and 9 on most project pages. Every one is a mid-grey on white (or on `#F0F0F0`) that is a little too light. The full list with proposed colors is in section 4. Hover states also drop below 4.5:1: nav hover and current page (`opacity:0.55` gives about `#7E7E7E`, 4.06:1), `.about-link:hover` and `.pp a.pp-value:hover` (`#8E8E8E`, 3.28:1), and the chat nav button on hover (4.06:1). Chat colors pass (axe on the open chat, desktop dark and mobile light: 0 violations). Text over video or images: none (captions sit beside media, not on it). Unchanged, because colors need the owner's OK.

### Structure (10): before Partial 5, after Pass 10

- `lang="en"` on every page. Each page has a unique, descriptive `<title>`, exactly one `h1`, and no skipped heading levels.
- `header`, `nav` (labelled "Primary navigation"), `main` and `footer` on all 17 pages.
- Before: no skip link on About, Contact or Designing with AI. On home and all project pages the skip link came after the header. Privacy and 404 were correct but the link was hidden under the header (see Visible focus).
- After: a skip link is the first focusable element on every page, `main` has a matching id everywhere, and the "Selected work" block on the homepage is a labelled region.
- Low, not changed: homepage project titles are `<p>`, so heading navigation jumps from "Selected work" straight to "More work". See Low issues.

### Images and media (5): before Pass 5, after Pass 5

- Every `<img>` has `alt`. Decorative previews use `alt=""` plus `aria-hidden`. About photos and record covers have good descriptions. The contact drawing has alt text, and the blob iframe is now `aria-hidden` and out of the tab order (it holds only a canvas).
- **DDS video captions: Pass (WCAG 1.2.2).** `images/dds/dds-full.mp4` (175 s, AAC audio) has open captions burned into the picture. Frames pulled with ffmpeg at 5, 20, 40, 60, 80, 100, 120, 140, 160 and 172 s all show on-screen captions of the speech (for example "THEY PUT IN PLACE SOME INNOVATIVE PERSONNEL POLICIES" at 5 s and "FAIRLY COMPLETE - NO BLIND SPOTS / THEY'RE ABLE TO REALLY" at 60 s), so the captions run the whole length and no `<track>` file is needed. The captions are yellow and white text with a dark outline, burned into the video, so they can't be resized or restyled. That's allowed for open captions.
- Silent autoplay reels are `aria-hidden`. Nothing autoplays with sound (every video is `muted`).
- Some project alt text is too short to describe the screen: Control uses "Setup", "Ring", "Chat", and "Models" and "Installing" twice each; RankBee uses "Overview", "RankBee AI" twice. See section 4. This doesn't fail the check: every image has meaningful alt and decorative ones are empty. It is a quality improvement (M7).

### Zoom and reflow (5): before Partial 2.5, after Pass 5

- No horizontal scrolling at 320px or at 200% zoom on any of the 17 pages. The only overflow is the contact drawing, which its own frame crops on purpose.
- Before: the homepage blocked pinch zoom on phones (`maximum-scale=1.0`). Fixed. The chat input is 16px on phones, so iOS won't auto-zoom on focus with the cap removed.

### Motion (5): before Partial 2.5, after Partial 2.5

- `prefers-reduced-motion` is respected everywhere I found motion: homepage reels and the DDS video don't autoplay; banner robots, More work birds, robot rain, text glitch and contact float are off; the TL;DR cat stops; the chat dot stops cycling; transitions are shortened; the contact blobs check it too.
- Nothing flashes more than 3 times a second. The robot's jet flicker (`ai-bot-jet`, 0.12 s) is a tiny scale change, not a luminance flash, and is off with reduced motion.
- **Open (WCAG 2.2.2 Pause, Stop, Hide, Level A):** for visitors who haven't set reduced motion, the homepage reels loop indefinitely, the banner robots repeat every few seconds and the contact links drift, all without a pause control. Reduced motion is a good safety net but doesn't satisfy 2.2.2 alone. A visible pause control is a design change, so it's proposed in section 4, not applied.

### Target size (5): before Partial 2.5, after Partial 2.5

- Nav links (15px tall) pass through the spacing exception. Inline text links are exempt. The review note's 14px close button has a 44×44 hit area from an existing `::after` (checked by hit-testing around it).
- **Open:** About GitHub grid days are 16×16 on desktop and 10×10 on phones, 4px apart (368 targets), and the drawing palette pans are 16×21 and tightly packed (desktop mouse-only doodle tool). Growing them changes the design. See section 4.

### Score arithmetic

| Check | Max | Before | After |
|---|---|---|---|
| Automated violations | 25 | 9 | 25 |
| Keyboard | 15 | 7.5 | 15 |
| Visible focus | 10 | 5 | 10 |
| Names and labels | 10 | 5 | 10 |
| Color contrast | 10 | 0 | 10 |
| Structure | 10 | 5 | 10 |
| Images and media | 5 | 5 | 5 |
| Zoom and reflow | 5 | 2.5 | 5 |
| Motion | 5 | 2.5 | 2.5 |
| Target size | 5 | 2.5 | 2.5 |
| **Total** | 100 | **44** | **95** |

The owner-approved colors are applied (section 4b), so automated and contrast are now full marks: **95**. A pause control (Motion) and larger GitHub cells and palette pans (Target size) would bring it to 100.

## 3. Issues

### High (block a user with a disability)

| # | Issue | Pages | Fix | Who | Status |
|---|---|---|---|---|---|
| H1 | Text contrast below 4.5:1 (277 nodes), including the nav's current page link | 15 of 17 | New greys, section 4b | Owner OK, then code | **Fixed** (owner approved) |
| H2 | Lightbox didn't take focus and didn't trap Tab | 11 project pages | `project.js` focus retry and Tab cycle | Code | **Fixed** |
| H4 | GitHub grid: 371 tab stops, and buttons hidden inside `role="img"` | About | Roving tabindex with arrow keys, `role="group"` | Code | **Fixed** |
| H5 | Library books had no visible keyboard focus | About | Dark `:focus-visible` ring | Code | **Fixed** |
| H6 | Pinch zoom disabled on phones | Home | Removed `maximum-scale=1.0` | Code | **Fixed** |
| H7 | Skip link missing (3 pages), after the header (12 pages) or hidden under the header (2 pages) | All | Skip link first in `<body>`, focus style above the header | Code | **Fixed** |

### Medium

| # | Issue | Fix | Who | Status |
|---|---|---|---|---|
| M1 | Chat dialog role excluded its Close button | Dialog role moved to the overlay (`chat-modal.js`) | Code | Fixed |
| M2 | Contact email link name didn't match its visible text | Removed `aria-label` | Code | Fixed |
| M3 | Book summaries hidden from screen readers | Visually hidden summary in each book (`library.js`) | Code | Fixed |
| M4 | Invisible drawing-palette buttons in the tab order | `inert` while closed (`about-draw.js`) | Code | Fixed |
| M5 | Looping motion with no pause control (reels, banner robots, contact drift), WCAG 2.2.2 | Add a pause control, section 4 | Owner design | Open |
| M6 | Hover states drop below 4.5:1 (nav, `.about-link`, `.pp-value`, chat button) | Section 4b | Owner OK | Fixed |
| M7 | Terse or duplicate alt text on project screenshots (Control, RankBee) | Section 4 | Owner content, then Paper rebuild | Open |
| M8 | Library and GitHub hover tooltips couldn't be dismissed with Esc (1.4.13) | Esc handlers | Code | Fixed |

### Low

| # | Issue | Fix | Who | Status |
|---|---|---|---|---|
| L1 | GitHub day cells (16px or 10px) and palette pans (16×21) are under 24×24 | Section 4 | Owner design | Open |
| L2 | Homepage project titles are `<p>`, so headings don't list the projects | Make `.work__title` an `h3` (CSS already targets the class; check the UA margin and weight) | Owner OK | Open |
| L3 | Work history `aria-label` on a role-less div | `role="region"` | Code | Fixed |
| L4 | Contact blob iframe was a tab stop with nothing to operate | `tabindex="-1"`, `aria-hidden="true"` | Code | Fixed |
| L5 | Test pages are public: `/preloader-test.html` (308 to `/preloader-test`, 200) and `/skeleton-test.html` (200). Not linked and not audited | Remove or `noindex` | Owner | Open |
| L6 | The chat's "typing" dots have no text alternative | Add visually hidden "Typing…" text | Code (needs a shared visually-hidden class on pages that don't load page.css) | Open |
| L7 | Generator: `project.js` is versioned with `{cssv}`, so a rebuild sets it back to `pp35` | Bump `cssv` on the next rebuild so browsers fetch the new `project.js` | Owner | Note |

## 4. Proposed content/color changes (awaiting owner OK)

Nothing here has been applied.

### Colors (closest compliant value; same hue, grey stays grey)

All but one are on white `#FFFFFF`, where the closest passing grey is **`#767676` (4.54:1)**.

| Element (selector, file) | Before | Ratio | After | Ratio |
|---|---|---|---|---|
| Nav current page and hover, site name hover (`.site-nav a[aria-current]`, `:hover` `opacity: 0.55`, styles.css) | `#151515` at 0.55, about `#7E7E7E` | 4.06 | `opacity: 0.6` (about `#737373`) | 4.7 |
| Chat nav button hover (`.ask-trigger:hover { opacity: 0.55 }`, chat-modal.css:32) | about `#7E7E7E` | 4.06 | `opacity: 0.6` | 4.7 |
| Homepage "Publicly shareable" (`.home .home-label__muted`, home.css) | `#8E8E8E` | 3.28 | `#767676` | 4.54 |
| Project card subtitles and "Learn more" (`.home .work__muted`, `.home .work__more`, home.css). Fail on phones at 20px and 16px | `#8B8B8B` | 3.41 | `#767676` | 4.54 |
| Project card tags (`.home .work__tag`, home.css) | `#8E8E8E` | 3.28 | `#767676` | 4.54 |
| More work kind and status (`.home .more__kind`, `.home .more__status`, home.css) | `#8A8A8A` | 3.45 | `#767676` | 4.54 |
| About and Designing with AI labels, Focus heading (`.about-label`, page.css) and photo caption (`.about-caption`) | `#8E8E8E` | 3.28 | `#767676` | 4.54 |
| Link hover (`.about-link:hover`, page.css) | `#8E8E8E` | 3.28 | `#767676` | 4.54 |
| Work history dates and roles, library labels (`.work-history__dates`, `.work-history__item p`, `.library__label`, styles.css) | `#8A8A8A` | 3.45 | `#767676` | 4.54 |
| Book authors, GitHub month labels (`.library__book-author`, `.github-activity__month`, styles.css) | `#777777` | 4.48 | `#767676` | 4.54 |
| Project subtitles (`.pp .pp-muted`, project.css:84), 22px on phones | `#8B8B8B` | 3.41 | `#767676` | 4.54 |
| Project labels "Role / When / Type / TL;DR" (`.pp .pp-label`, project.css) | `#8E8E8E` | 3.28 | `#767676` | 4.54 |
| Project "Live" link hover (`.pp a.pp-value:hover`, project.css:106) | `#8E8E8E` | 3.28 | `#767676` | 4.54 |
| Eloquii small grey text (inline `color:#8E8E8E` from Paper, `.pp-text.pp-w4`) | `#8E8E8E` | 3.28 | `#767676` (change in Paper, rebuild) | 4.54 |
| Eloquii figure captions on the grey panel (`.pp .pp-cap` on `#F0F0F0`) | `#8E8E8E` | 2.87 | **`#6D6D6D`** | 4.54 |

Large text passes at 3:1 and needs no change: the homepage hero's muted line (`#8B8B8B`, 3.41:1 at hero size) and the desktop project subtitles at their large size.

### Motion (WCAG 2.2.2)

- **Before:** homepage reels loop indefinitely, banner robots repeat every few seconds and contact links drift, with no way to stop them unless the visitor has set reduced motion in their OS.
- **After (proposal):** a small "Pause motion" text button in the footer (or next to "Selected work") that pauses all reels, robots, birds and drift, stored in `sessionStorage` like the review-note dismissal. An alternative that needs no new UI: stop the banner robots after 3 cycles and give each reel a pause-on-click. Both change the design, so they're for the owner to choose.

### Alt text (needs product knowledge, so not applied; change in Paper and rebuild)

| Page | Before | Suggested after (owner to confirm) |
|---|---|---|
| Control, first panel | "Setup", "Ring", "Chat" | One sentence each saying what the screen shows and what it's for, e.g. "Control on iPhone: [what this screen is for]". Only the owner knows the screens' intent |
| Control, "Control units and colors" and "Models, downloaded once" | "Models" and "Installing", each used twice | Give each image its own alt text. The "Models" screenshot visibly lists Gemma 3 1B, Llama 3.2 1B, Smollm2 1.7B and Qwen 3 1.7B under "Available downloads", so something like "Model list in Control with four small models available to download"; the "Installing" one shows a model installing |
| RankBee | "RankBee AI" and "Recommendatio…", each used twice | Distinct alt text for each, naming the view shown |

### Target size and headings

- GitHub grid: space the cells so their centers are at least 24px apart (cell plus gap of 24px or more, e.g. 16px cells with 8px gaps, or 20px with 4px). Today it's 16+4 = 20px on desktop and less on phones. Or accept the shortfall: the yearly total is in the visible summary and the grid now works with the keyboard.
- Drawing palette: give each pan a 24×24 invisible hit area if the pans can move 3–4px apart.
- Homepage project titles: `<p class="work__title">` becomes `<h3 class="work__title">` (same text), so screen-reader users can jump between projects. Check that `.work__title` resets the UA margin and font-weight.

## 4b. Applied colour changes (owner approved, 2026-12-09)

Rule: the lightest grey (or opacity) that just reaches AA, and no darker. #767676 is the lightest grey at 4.5:1 on white (#777777 is 4.48:1). #6D6D6D is the lightest at 4.5:1 on #F0F0F0 (computed; #6E6E6E is 4.47:1). For the nav, 0.59 is the lowest opacity of #151515 that reaches 4.5:1 (0.58 gives 4.48:1), so 0.59 was used instead of the proposed 0.6 (4.74:1), which would be darker than needed. Where a style fails only at phone sizes (large text passes 3:1 on desktop), the change is scoped to the phone media query.

| Selector (file) | Old | New | Ratio (new) |
|---|---|---|---|
| `.site-name:hover`, `.site-nav a:hover`, `.site-nav a[aria-current='page']` (styles.css) | opacity 0.55 (about #7E7E7E, 4.06:1) | opacity 0.59 (about #757575) | 4.61:1 |
| `.ask-trigger:hover` (chat-modal.css) | opacity 0.55 (4.06:1) | opacity 0.59 | 4.61:1 |
| `.home .home-label__muted` (home.css) | #8E8E8E (3.28:1) | #767676 | 4.54:1 |
| `.home .work__more` (home.css) | #8B8B8B (3.41:1) | #767676 | 4.54:1 |
| `.home .work__tag` (home.css) | #8E8E8E (3.28:1) | #767676 | 4.54:1 |
| `.home .more__kind`, `.home .more__status` (home.css) | #8A8A8A (3.45:1) | #767676 | 4.54:1 |
| `.home .work__muted`, phones only, `max-width: 799px` (home.css); desktop 25px stays #8B8B8B, large text 3.41:1 | #8B8B8B (3.41:1 at 20px) | #767676 | 4.54:1 |
| `.about-label` (page.css) | #8E8E8E (3.28:1) | #767676 | 4.54:1 |
| `.about-link:hover` (page.css) | #8E8E8E (3.28:1) | #767676 | 4.54:1 |
| `.library__label` (styles.css) | #8a8a8a (3.45:1) | #767676 | 4.54:1 |
| `.library__book-author`, `.library__more` (styles.css) | #777 (4.48:1) | #767676 | 4.54:1 |
| `.github-activity__months`, `.github-activity__legend` (styles.css) | #777 (4.48:1) | #767676 | 4.54:1 |
| `.editorial-content .work-history__details p`, `.editorial-content .work-history__dates` (styles.css) | #8a8a8a (3.45:1) | #767676 | 4.54:1 |
| `.pp .pp-label` (project.css), the project meta labels and "Next" | #8E8E8E (3.28:1) | #767676 | 4.54:1 |
| `.pp a.pp-value:hover` (project.css) | #8E8E8E (3.28:1) | #767676 | 4.54:1 |
| `.pp .pp-h2 .pp-muted`, phones only (project.css); desktop 25px stays #8B8B8B, large text | #8B8B8B (3.41:1 at 22px) | #767676 | 4.54:1 |
| `.pp .pp-cap` (project.css), Eloquii captions on the #F0F0F0 panels; editable CSS, not Paper-only | #8E8E8E (2.87:1 on #F0F0F0) | #6D6D6D | 4.54:1 on #F0F0F0 |
| Eloquii `.pp-text.pp-w4` inline `color` (2 review credits, projects/eloquii.html); the generator now maps Paper's #8E8E8E to #767676 for these, but the Paper file itself still says #8E8E8E (Paper MCP not connected) | #8E8E8E (3.28:1) | #767676 | 4.54:1 |

Unchanged because they already pass: the homepage hero muted line (#8B8B8B, large text, 3.41:1 ≥ 3:1), desktop project subtitles at 25px, and the review-note close hover (#8E8E8E icon, 3.28:1 ≥ 3:1 for UI components).

Verification (reduced by the owner's request): a computed-contrast scan of every text element on all 17 pages at 1440 and 390 px found 0 failures (27 failing selector/size combinations before). One axe pass on the homepage (desktop and mobile) found 0 violations. Lighthouse and the full axe sweep were not re-run after the colour change. Cache versions were bumped to `?v=20261209-contrast`, and the generator's `CSS_V` was synced (this also resolves L7).

## 5. Files changed (code fixes, no visual change at rest)

- `index.html`: removed `maximum-scale=1.0`; skip link moved to the first element in `<body>`; `role="region"` on the Selected work block; asset versions bumped.
- `about.html`, `contact.html`, `designing-with-ai.html`: skip link added, `id="main-content"` on `main`. About: work history `role="region"`, GitHub grid `role="group"` with keyboard instructions in its label, Library section labelled. Contact: email `aria-label` removed, blob iframe `aria-hidden` and `tabindex="-1"`.
- `projects/*.html` (11) and `tools/portfolio-assets/build-project-pages.py`: skip link first in `<body>`, `type="button"` on the lightbox buttons, asset versions bumped (generator and pages kept in sync).
- `privacy.html`, `404.html`: asset version bump only.
- `styles.css`: `.skip-link:focus` above the header with a dark ring; `.library__book:focus-visible` dark ring; `.library__book { position: relative }` (keeps the hidden summaries inside the scroller).
- `project.js`: lightbox focus on open, Tab trap, focus handoff when Previous or Next becomes disabled.
- `chat-modal.js`: dialog semantics on the overlay; decorative SVGs `aria-hidden`.
- `github-activity.js`: roving tabindex, arrow, Home, End and Esc keys; tooltip positioned on keyboard focus.
- `library.js`: visually hidden summaries, Esc hides the tooltip.
- `about-draw.js`: palette is `inert` while closed and is a labelled region.

Cache-busting: changed assets referenced by the HTML now use `?v=20261209-a11y`.

## 6. Verification (re-run of every check)

- **axe (17 pages × 2 viewports, plus chat open and lightbox open):** 5 rules and 308 nodes before; 1 rule (`color-contrast`, 277 nodes) after. Chat and lightbox: 0 violations before and after.
- **Lighthouse:** see the table in section 1. The only remaining failure is `color-contrast` on 15 pages. About's `target-size` failure cleared.
- **Keyboard (Playwright, every page):** skip link is the first stop everywhere and moves focus into `main` (About: Enter on the skip link, then Tab, lands on "ask my AI"). Lightbox: focus goes to Close on open, Tab and Shift+Tab cycle Next, Close and Previous only, Esc returns focus to the image. Chat: unchanged and still correct, and Close is now inside the dialog. GitHub grid: one tab stop; Up gives the previous day, Left the previous week, Home the first day, Esc hides the tooltip. About tab stops went from 371+ to 35.
- **Visible focus:** every stop on every page shows a visible change except the DDS video (test-method limitation, see above). The skip link renders above the header with a dark ring.
- **Reflow and zoom:** 320px and 200% are clean on all pages. One regression appeared and was fixed during verification: the first version of the hidden book summaries widened the About page to 3078px. Adding `position: relative` to `.library__book` brought it back to 1440/1440.
- **Visual diff, production vs localhost at rest (reduced motion, 1440 and 390):** identical on all 17 pages at both widths, except for the homepage More work birds, which perch at random positions on each load (about 1,500 px in rows 8351–8368). The first diff run also showed lazy images that hadn't loaded on the single-threaded local server while Lighthouse was running; a re-run that scrolled through each page first came back identical.
- **Target size:** unchanged (GitHub cells and palette pans still small). The review-note close button passes through its 44px hit area.

### Still below Pass, and why

| Check | Points lost | Fix | Code or owner |
|---|---|---|---|
| Motion (Partial, 2.5/5) | 2.5 | A visible pause control for the homepage reels, banner robots and contact drift (WCAG 2.2.2) | Owner (design) |
| Target size (Partial, 2.5/5) | 2.5 | GitHub day cells at least 24px apart center to center; 24×24 hit areas for the palette pans | Owner (design) |

Revision (2026-12-09): the DDS video has open captions burned into the picture throughout (checked at 10 timestamps), so Images and media is a Pass and the caption-file proposal was dropped. Scores are now 44 before and 81 after. Later the same day the owner approved the greys (section 4b): automated is 25 and contrast 10, so the score is **95**.
