# Stage 1 (Homepage) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A homepage mockup in Paper that Carlos approves. Building it in code is Stage 1b, after approval.

**Architecture:**
- A new Paper file, "Portfolio v3", with two artboards:
  - "Home – Desktop" at 1440 wide;
  - "Home – Mobile" at 390 wide.
- Build them from assets already on the Scratchpad "Portfolio" board and in `images/`.
- Recording new content (AdaptiveShop, Control, and so on) is out of scope for Stage 1. Sections use the best existing still or video frame, labeled as a placeholder for its motion piece.

**Tech Stack:** Paper MCP. Later, static HTML/CSS/JS.

**Spec:** `docs/superpowers/specs/2026-12-03-homepage-redesign-design.md`

## Global Constraints
- Background `#F6F6F6` everywhere.
- Fonts come from the site (`fonts/`):
  - Nyght Serif Light for h1;
  - Instrument Serif for h2, labels and titles;
  - Baskervville where it's used today.
  - Confirm availability in Paper with `get_font_family_info`.
- No shadows, no device frames, no tinted or gradient card backgrounds.
- Gray-backed screenshot tiles are square-cornered. Phone screens and web screenshots share one small radius.
- The headline is copied verbatim from `index.html:168`.
- The paragraph under it is exactly: "I work across product, brand, and code. Since 2021, most of my work spans secure and confidential systems. What's here is what I can share, not the limit of what I can do." The second sentence has a marker highlight.
- The pinned card's text is exactly: "A note for portfolio reviews. I'm very limited in what I can show. My recent work spans secure and confidential systems, so reviews focus on personal projects and earlier work."
- Featured order:
  1. Eloquii
  2. DDS
  3. AdaptiveShop
  4. Control
  5. RankBee
  6. Surface Camera
  7. Lineform
  8. Agent Ring
  9. American Apparel
  10. LoCA
- More Work, in this order: Frank, Luz Photo, Kikoff, APDI, Mood Atlas, Photography.
- Nothing is committed unless Carlos says so.

## Review Focus
1. **Mobile:** the pinned card must not cover the first project's title. The mobile artboard shows it in its open state.
2. **The marker highlight wrapping across lines:** at both widths it must read as one marked phrase, not as broken blocks.
3. **Mixed shapes in a two-up section** (tall phone next to wide desktop): it needs to look balanced, not leftover. Check Control and Surface Camera.
4. **The More Work table on gray:** row dividers and status dots must still show against `#F6F6F6`.
5. **Rhythm across 10 sections:** at least three distinct layouts (full width, two-up, patchwork) so the scroll isn't monotonous.

---

### Task 1: File, artboards, and the type and color brief
- [ ] Post the brief in chat: the palette (`#F6F6F6`, text colors from `styles.css`, the highlight color), the type scale, and the radius.
- [ ] Create the file "Portfolio v3" and both artboards. Set height to fit-content.
- [ ] Verify: `get_basic_info` lists both artboards.

### Task 2: Nav, hero, and pinned card
- [ ] Nav (Carlos Tarrats; Work, About, Contact), matching the live site.
- [ ] Hero headline and paragraph with the marker highlight.
- [ ] Pinned card, open, at the bottom of the viewport.
- [ ] Screenshot and critique against Review Focus items 1 and 2.

### Task 3: Featured sections 1–5 (Eloquii, DDS, AdaptiveShop, Control, RankBee)
- [ ] Each section has a title, a one-line description, a "Designed & built" tag where it applies, and its visual: full width, two-up, or patchwork.
- [ ] Assets are copied from the Scratchpad board or `images/`, with shadows and frames removed.
- [ ] RankBee is cropped so no version tabs show.
- [ ] Screenshot and critique against Review Focus items 3 and 5.

### Task 4: Featured sections 6–10 (Surface Camera, Lineform, Agent Ring, AA, LoCA)
- [ ] Same treatment as Task 3.
- [ ] Agent Ring uses `~/Documents/Projects/Agent Ring/docs/screenshot-*.png`.
- [ ] AA uses `archive/v1:images/brand-aa-*` and `~/Documents/Projects/AA/My Work`.
- [ ] Screenshot and critique.

### Task 5: More Work table and footer
- [ ] Table in today's style on gray, with the 6 rows in the order given above.
- [ ] Screenshot and critique against Review Focus item 4.

### Task 6: Mobile artboard
- [ ] The same content stacked to a single column.
- [ ] Screenshot and critique against Review Focus items 1 and 2.
- [ ] Call `finish_working_on_nodes`, then hand it to Carlos for review.

### Stage 1b (written after approval)
Build in code: `index.html`, the homepage rules in `styles.css`, and a new `review-note.js` for the pinned card (sessionStorage key `reviewNoteDismissed`). The exact values come from the approved mockup through `get_computed_styles`.
