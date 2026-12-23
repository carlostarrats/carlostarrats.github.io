# Present mode

Read this before changing `present.js` or `present.css`, or when Carlos says a deck or slide doesn't work.

## The goal

Carlos uses this to walk hiring teams through a project live. His problem in presentations is going on too long, so the deck exists to break the talk into points he can move through, jump around in, and step out of to show the real product. Judge every change by one question: **does this make a better presentation?** The rules below serve that goal; when following one makes a deck worse, change the rule. Carlos said this directly (2026-12-22): don't follow rules just to follow them.

The AdaptiveShop deck is the one he approved as the reference. Compare other decks against it.

## How it works

- **Entry points:** the Present button in the project page top bar (added by `present.js`), the P key, or `?present` in the URL. Visible to every visitor.
- **Files:** `present.js` (reads the page, builds and runs the deck), `present.css` (slide styles, scoped to `body.pp`). `project.js` loads both on any page with `.pp-main article`; bump the `?v=` there after changing either file, or browsers keep the old copy (Safari did during testing). Project pages load `project.js` itself with `JS_V` from `build-project-pages.py`; bump that too (and rebuild, or change the number in `projects/*.html`), since a returning visitor's cached `project.js` points at the old Present files.
- **No stored deck.** The deck is read from the page's DOM each time Present is pressed. Pages are generated from Paper (see `docs/portfolio-v3-how-it-was-made.md`), so a page edit in Paper plus a rebuild updates the deck. Don't add per-project deck data; it would drift from the pages.
- **Reading the page** (`collect` → `sections` → `sectionSlides` → `readProject`): walk the article in reading order and collect pieces: headings (`h2`), labels (`p.pp-label`), statements (`p.pp-h2`), paragraphs (`p.pp-lede`, `p.pp-body`) and visuals (`.pp-panel`, `.pp-brand__panel`, `.pp-row--many`, `.pp-row--pair`, or any box with pictures and no story text). Then split into sections at each heading and build slides per section.
- **Pictures are clones.** A visual slide copies the page's own panel (so before/after labels, captions and layout come along) at the 1032px column width, then scales it to fit what's left under the text. Very tall walls (American Apparel posters, Eloquii's homepage screenshot) keep a readable size and scroll inside the slide with a fade.

## What goes in a deck, and why

In order:

1. **Title:** project name, subtitle and the meta row (role, when, type).
2. **Intro text before the first heading**, if the page has any (American Apparel's "For four years I was a graphic designer…"). Without this, that deck was pictures only.
3. **Hero picture with the premise, then the reality**, one at a time on the same picture.
4. **The story ("How it went")** as text slides, two points per slide, revealed one at a time; earlier points go gray. Extra points make more slides; nothing is dropped. A lone short closing line ("It's live at adaptiveshop.ai…") joins the slide before instead of standing alone.
5. **Each later section's pictures, each with the paragraph that explains it.** Pairing: a paragraph before a picture introduces it. A paragraph right after a picture that has one line, when more text follows rather than a picture, is that picture's second beat (problem, then fix: the tester before/after slide). A paragraph followed by a picture introduces that picture instead (this fixed Branding lines landing on the wrong panels).
6. **Live product last** ("See it live", with Open and Finish), if the meta row links one. Carlos moved it from after the story to the end.

Left out, each for a reason:

- **The TL;DR:** it repeats the story; Carlos called it too much text.
- **Section-heading slides:** he called them filler ("AdaptiveShop / Simple to start, no plugins needed"). A section that opens on a picture with no paragraph uses its heading as that picture's line instead, so the heading is still said once.
- **Branding sections (`.pp-brand`):** type, logos and brand photos. Fine on the page, not what a product design audience wants in a talk (AdaptiveShop and LoCA have these).
- **Paragraphs containing a link:** they are asides pointing somewhere else, and read wrong on a slide without the link.
- **Extra pictures with no line:** a section with no words keeps up to three pictures (it's shown by its pictures); a section with words keeps one picture beyond the ones that have lines.
- **Other projects:** one project per deck. An earlier version ran on into the next project; Carlos wants to open each project's page to present it.

## Text on a slide

Every slide line is the page's own words in the page's order. The code only leaves words out, never rewrites. When a slide misses the point, the better fix is usually on the page: put the point first in that paragraph.

Each paragraph becomes a **headline** (big) and a **detail** (small, gray) to talk from (`splitPara`):

- Headline is the first sentence. If that sentence is short setup (under 70 characters), the headline takes the next sentence too, up to 170 characters. Example: "The tester suggested graying out everything else. I hid it instead…" Showing only the first half implied the opposite of what he did.
- One long sentence with a colon breaks at the colon: headline before it, detail after ("Building software in an organization built around hardware:" / "limited tools, policy…").
- A first sentence over 170 characters with no colon is treated as background: the next short sentence becomes the headline and the long one the detail. This put Carlos's role first on DDS ("I spent nearly four years there as a lead designer…") instead of a definition of the agency.
- Detail is the following sentences up to about 360 characters (`DETAIL_MAX`). Cutting detail too short lost things a talk needs: Eloquii's Walmart acquisition, the AdaptiveShop product-form explanation.

History of the text amount, so it isn't repeated: the first version put whole first sentences on slides and was too wordy; the second capped lines at two and cut sentences, which removed context Carlos noticed was missing. Headline plus gray detail is what fixed both.

## Layout rules

- Nothing on a picture slide sits higher than 80px from the top (`.pp-slide--picture` padding). Carlos pointed to the "Simple to start" slide (one line over two pictures) as the right height; taller text was crowding the top.
- No label at the top of slides. The project / section name is only in the bottom bar; a second copy at the top was repetition and its alignment shifted between slides.
- The text block lines up with the picture's left edge and matches its width (`layoutPicture` sizes twice to get this). Steps over a picture share one spot, so the picture doesn't jump when the line changes.
- Picture slides use the full slide width; capping them at the text column pushed wide panels off-center.
- The deck sits above the top bar (z-index 100000; the top bar is 9999).
- Type and colors come from the project page styles, not from Paper: headline lines clamp 22–30px on pictures and 28–44px on text slides, detail 16–20px in #767676, labels 12px uppercase. They were never set in Paper; if Carlos wants exact values, design a slide in Paper and take them from there.

## Phones

Presenting is for a laptop or shared screen. On phones (600px and under) the top bar has no Present button: with it, "Carlos Tarrats" and "Ask my AI" wrapped onto two lines. A deck opened with `?present` on a phone still works:
- Text slides scroll and sit at the top when they run long. Centering them cut off both the top and the bottom.
- Pictures show at the phone's width, unscaled, in the page's own phone layout. A 1032px panel shrunk to fit a phone was unreadable.
- The bar drops Full screen (iPhones don't support it) and doesn't wrap.

## Controls

→ / Space / click right two-thirds: next step or slide. ← / click left third: back (lands on the previous slide fully revealed). G: all slides grid. F or the bar button: full screen (opt-in; Carlos didn't want it forced). L: open the live product in a new tab from any slide; the deck stays where it was. T or click the timer: restart. Esc: close the grid, then the deck.

The timer counts time on the project and shows a small orange dot after 5 minutes (`MINUTES_PER_PROJECT`), visible only to the presenter's eye, as a nudge against running long.

## Testing a change

- Run the preview server (`.claude/launch.json` "portfolio", port 8765) and open `http://localhost:8765/projects/adaptiveshop.html?present`. Check at 1440×900 and a smaller window like 1280×760.
- `window.ppPresent.read(doc, url)` returns a page's deck without opening it. Fetch each `projects/*.html`, parse it with `DOMParser`, and print the slides with their lines and details to read every deck as text. That's how the decks were reviewed; read them as a talk, against the full page text.
- Also check at phone size (375×812). An iframe per page at that size, stepping through with ArrowRight key events, can check that no slide is cut off at the top, too wide, or overflowing without scroll.
- Done when: every project page builds a deck without console errors, no slide's text crowds the top, each picture's line explains that picture, and the AdaptiveShop deck still matches the approved one (title, hero premise/reality, story, Simple to start, tester before/after, Looking further, Running the shop, Adaptive links, See it live).

## Open questions

- Carlos is reviewing the decks other than AdaptiveShop and will report slides that don't work.
