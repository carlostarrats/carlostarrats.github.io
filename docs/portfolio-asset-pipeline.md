# Portfolio asset pipeline (how the v3 assets were made)

These are running notes so later updates, new project pages, and asset swaps can be redone the same way. The design decisions are in `docs/superpowers/specs/2026-12-03-homepage-redesign-design.md`.

## Where things live
- **Design mockups:** Paper file "Portfolio v3" (https://app.paper.design/file/01M8YNKGD5PWWHSFDR8NMXY3C9).
  - Keep artboards few: Home – Desktop, Home – Mobile, then one project-page template. Do not make one artboard per project.
- **Raw source material:** the Paper "Scratchpad" file, "Portfolio" board. It holds raw screenshots as image fills, the Eloquii mobile long pages, and emails.
  - `get_fill_image` on a node saves the full image under the session's `tool-results/` folder. Copy it out from there.
- **Scripts:** `tools/portfolio-assets/`.

## Visual rules (from the approved mockup, updated by Carlos 2026-12-03)
- Page background **white**. `#F0F0F0` is only for what sits behind images and videos (tiles, media placeholders, reel backgrounds). Carlos corrected this after it was first applied to the whole page.
- Gray tiles `#F0F0F0`, square corners.
- Table rules `#D4D4D4`.
- Screenshots and phone screens use `border-radius: 6px`.
- Static images: no shadows and no device or browser frames. **Reels** do use a drawn phone or browser frame (see "Homepage reels in Remotion").
- Never pink or other colored backgrounds in reels. Gray only.
- Text: `#151515`; muted headline `#8B8B8B`; labels `#8E8E8E`.
- Font: TASA Orbiter.
- Marker highlight: `#F2FF66`, drawn as an SVG stroke with tilted, uneven ends (see the "Marker" layer in Paper). Each wrapped line gets its own stroke.

## Cleaning old composed screenshots
The old `images/<project>/*.jpg` are 1200×800 composites: a browser window with a shadow on a gradient.

1. Make a contact sheet to pick images:
   ```bash
   python3 tools/portfolio-assets/sheet.py out.jpg images/eloquii/*.jpg
   ```
2. Crop to the page content only:
   ```bash
   python3 tools/portfolio-assets/cropall.py <outdir> images/<project>/*.jpg
   ```
   - `crop.py` finds the window by comparing each pixel to a left-to-right interpolated background.
   - `cropall.py` removes the Safari toolbar (33px at 1200 wide; scale it for other sizes) plus a 4px inset.
3. Stills taken from the old `.mp4`s (1620 wide) also need a shadow trim on the right and bottom edges (about 25–55px). That trim was done inline. Re-check any crop visually.

These cleaned stills are placeholders only. Final assets come from fresh captures.

## iOS Simulator captures (Control, Surface Camera)

> The homepage reels built from these captures by cutting alone were rejected (2026-12-03). The captures are still the raw material, but reels are now composed in Remotion. See "Homepage reels in Remotion" at the end.
- **Dedicated simulator:** "Portfolio 17 Pro", iOS 27, UDID `D56E5E58-3E4D-4794-A54E-B569A85C1303`. The other sims (SC…, LF…) belong to other projects and sessions.
- **Clean status bar:**
  ```bash
  xcrun simctl status_bar <UDID> override --time "9:41" --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
  ```
- **Record:**
  ```bash
  xcrun simctl io <UDID> recordVideo --codec h264 --force out.mp4
  ```
  Stop it with Ctrl-C (SIGINT) so the file is finalized.
- **Control:**
  - Build:
    ```bash
    xcodebuild build -project "Control LLM.xcodeproj" -scheme "Control LLM" -destination 'platform=iOS Simulator,id=<UDID>' -derivedDataPath <dd>
    ```
  - Skip first run:
    ```bash
    xcrun simctl spawn <UDID> defaults write app.carlostarrats.control-llm hasCompletedFirstRun -bool YES
    ```
  - On launch the app plays a red "<SETUP/>" kernel-initialization screen. It's good motion material.
  - Flow:
    1. Setup screen.
    2. Disclaimer. Tap "I Understand", at about (201,773) in points.
    3. Dark main screen with the animated ring.
    4. INTERFACE (blue bar) → "Download Model" → the Models sheet.
    5. Gemma 3 1B (0.8 GB) downloads in about 1–2 minutes, then shows "In Use".
  - Chat: tap the field at (229,776) and type, then tap send at (360,508) while the keyboard is up. The question used was "What makes a good photograph feel calm?".
    - Mid-stream, markdown `**` shows raw for about a second before it turns bold. Avoid cutting on that frame.
  - Recordings (scratchpad `rec/`; times below are in the `-cfr` copies):
    - `control-raw.mp4` (41.6s). Setup runs 0–11s, the logo ring 12.3–14s, the disclaimer 14–23s, and the main ring 24–31s.
    - `control-download.mp4` (133s). The models sheet comes first. The keyboard with the question shows at 114s and the stream runs 120–132s.
  - **Homepage reel** `images/control/control-home.mp4`: 600×1304, 23.7s, about 340KB.
    - Segments: setup 0–8s at 2x, logo ring 12.3–14s, main ring 24–30s, chat 114–132s at 1.5x.

### Surface Camera
- Source: `~/Documents/Projects/Surface Camera`, on its own branch. Read it, never commit there.
- Build:
  ```bash
  xcodebuild build -project SurfaceCamera.xcodeproj -scheme SurfaceCamera -destination 'platform=iOS Simulator,id=<UDID>' -derivedDataPath <dd> CODE_SIGNING_ALLOWED=NO
  ```
  - Bundle id: `com.surfacecamera.app`.
- Before launching, press HOME on the simulator. If another app is in front, iOS shows a "◀ Control" back link in the status bar.
- Permissions: `xcrun simctl privacy <UDID> grant camera|photos|photos-add com.surfacecamera.app`.
  - Location is asked in onboarding. Answer "Don't Allow".
- Onboarding (dark rippling lens with "SURFACE CAMERA") is good motion material. It ends at the paywall.
  - Skip it with `defaults write com.surfacecamera.app onboardingCompleted -bool YES` (through `simctl spawn`).
- Launch flags (DEBUG builds only):
  - `-qaSkipAccessLock`: reaches the camera.
  - `-simulatorReportsProCapabilities`.
  - `-simulatorSceneImage <file>`: uses an image from the app's Documents folder as the viewfinder feed. Copy it to `$(xcrun simctl get_app_container <UDID> com.surfacecamera.app data)/Documents/`.
  - The scene used is Carlos's own photo `images/photos/img_3804.jpg` (Gdańsk street, yellow van, 3:4).
- Shutter: without a purchase it opens the paywall. **Never buy.** Instead set `trial.activated -bool YES` and `trial.shotsUsed -int 0`. That turns on the old 5-shot trial, but it shows an "N/5" pill on the viewfinder, so cut those seconds out.
- Film menu: tap the stock name at the top left, about (55,29). Rows are at y=121 (Selenium), 163, 205, 247 (Palladium), 339 (Chroma), 381, 423 (Radian), 465.
  - Shutter at (304,710). Thumbnail at (334,816). In the review screen, the sliders icon at (108,803) opens the editor. The exposure dial is at y≈786.
- **Homepage reel** `images/surface/surface-home.mp4`: 600×1304, 27.9s, about 530KB. Source `surface-2-cfr.mp4`:
  - 0–12.5s at 1.5x: color → menu → Selenium B&W.
  - 16–22.9s at 1.5x: menu → Radian.
  - 33.5–37s: Palladium, clean.
  - 67.5–70.5s: the review screen.
  - 71–88s at 2x: dragging the editor's exposure dial.

### Cutting reels (important)
`simctl recordVideo` writes **variable-frame-rate** video. `-ss`/`-t` and `fps=1` contact sheets on the raw file give the wrong times, off by up to 8s. Always make a constant-frame-rate copy first, then cut with `trim` on that copy:
```bash
ffmpeg -i raw.mp4 -vf "fps=30,scale=600:-2:flags=lanczos,format=yuv420p" -c:v libx264 -crf 16 -preset veryfast -g 30 raw-cfr.mp4
ffmpeg -i raw-cfr.mp4 -filter_complex "[0:v]trim=0:8,setpts=(PTS-STARTPTS)/2[a];[0:v]trim=24:30,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,fps=30[o]" \
  -map "[o]" -an -c:v libx264 -preset slow -crf 30 -movflags +faststart out.mp4
```
- To find cut points, grab single frames with `ffmpeg -ss <t> -i raw-cfr.mp4 -frames:v 1 -vf scale=160:-1 t_<t>.jpg` and run `sheet.py`.
- In zsh, write `${V}[a]`, not `$V[a]` (array subscript).

## Video export rules (from CLAUDE.md)
- H.264 MP4, ideally under ~600KB.
- Run this on every file:
  ```bash
  ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4
  ```
- Homepage: `loop muted playsinline class="deferred-video" data-src="..."`.
- Project pages: `muted loop playsinline preload="metadata"`, with no autoplay.

## Browser captures (RankBee, LoCA)
- Tool: `agent-browser`.
  - `set viewport 1440 900`, then `record start <file>.webm`, then the actions, then `record stop`. It records WebM at 1440×900.
- Scroll smoothly by running a timer in the page with `agent-browser eval`:
  ```js
  (()=>{let y=0;const id=setInterval(()=>{y+=6;window.scrollTo(0,y);if(y>1800)clearInterval(id)},16)})()
  ```
  RankBee scrolls inside `<main>`, so use `document.querySelector('main').scrollTop=y` there.
- `click "text=…"` failed on RankBee's sidebar. Use `eval "document.querySelector('a[href=\"/citations\"]').click()"`, or `open <url>`.
- Visit every page once before recording, so images are cached and don't pop in.
- Then make a constant-frame-rate copy and `trim` cuts, as in "Cutting reels".
- Dense web UI compresses poorly. Settle on 720–960 wide, 24 fps, CRF 33–34, and play it at 1.25x.

### RankBee
- Source: https://rankbee-prototype.vercel.app. It's an AI-built mockup; Carlos is an advisor.
- **The version tabs (Base 4/27, 6/19, 6/23, 7/7) fill the top 44px. Always crop them:** `crop=1440:856:0:44`.
- Route: dashboard scroll (1800px) → /citations → /competitors → /content, scrolling each by 800px.
- **Homepage reel** `images/rankbee/rankbee-home.mp4`: 960×570, 21s, about 650KB. Made from `trim=0.5:27` at 1.25x.

### RankBee reel (Remotion walkthrough, 2026-12-03, draft sent)
- New take with real clicks: `tools/portfolio-assets/rankbee_take.sh <out.webm>`. Viewport 1440×944, then `crop=1440:900:0:44` drops the version tabs. It uses `agent-browser mouse move/down/up` and logs each click's time and viewport position. A page change shows about 0.5s after the logged time.
- Route: dashboard → Citations → Figma off and on in the Top Performers legend → Competitors → (AVG Prompt Ranking tab, cut: the data does not change) → Content → Cards → Dashboard.
- Clips at 1.25x: `public/rankbee/s1.mp4` = 0.5–14.4s, `s2.mp4` = 18.62–28.0s. s2 starts just before the Content page change; starting earlier showed the tab state jump at the cut.
- `src/RankBee.tsx` on the shared `src/BrowserReel.tsx` (same window, cursor, crossfade and loop as AdaptiveShop). 552 frames (18.4s). Zoom 1.6× with origin (1440,470) over the legend toggle.
- Web encode CRF 27, 1032 wide: 321KB.

### LoCA (redesign)
- Source: `~/Documents/Projects/LoCA-github-workin`, a FastAPI app with an in-memory fake database.
- Run it from a scratch venv:
  ```bash
  python3 -m venv <venv> && <venv>/bin/pip install -r requirements.txt
  <venv>/bin/python run.py --fakepay --port 8765
  ```
- Route: home scroll (2600px) → /artists → /artists/maya-okonkwo → /artworks/maya-okonkwo--38.
  - The first artist tiles on /artists have no image in the fake data. Start that cut after them.
- **Homepage reel** `images/loca/loca-home.mp4`: 720 wide, 20.7s, about 600KB.
  - Cuts (in `loca2-cfr.mp4`): 0.5–12s, 14–19s, 19.6–22s, 23–30s, all at 1.25x.

## DDS
- Source: the hosted DDS interview video (`DDS.mp4`), downloaded to the scratchpad `dl/dds/`. Captions are burned into the source.
- **Homepage video** `images/dds/dds-full.mp4`: the full video (175s) with sound, 800 wide, 24fps, CRF 30, AAC 64k mono, faststart, about 6.4MB. Streams and plays muted near the viewport, with the browser's standard controls (play/pause, timeline, sound, fullscreen). Once the visitor turns sound on, seeks or pauses, scrolling no longer starts or pauses it. Only the card's copy links to the DDS page.
- Old homepage reel `images/dds/dds-home.mp4` (26.2s clip) is no longer used.
  - Cuts: 0.5–17s (title card and the question), 24.3–34s ("huge fan of DDS… not intimidated by rank").
- The DDS project page has no video; the full video is on the homepage card.

## Mac screen captures (Agent Ring, Lineform)
- Record with macOS `screencapture` (no extra tools):
  ```bash
  screencapture -v -V <seconds> -x -D1 out.mov            # whole display
  screencapture -v -V <seconds> -x -R x,y,w,h out.mov     # region, in points
  ```
  Output is retina (2x) and variable frame rate. Make a constant-frame-rate copy before cutting (see "Cutting reels").
- Drive the app in the background with computer-use `app_*` tools so the recording isn't interrupted. Anything else that comes to the front during the take (a dialog, another app) ends up in the recording.

### Agent Ring
- Source: `~/Documents/Projects/Agent Ring`. Recorded full display to `ring.mov`.
- It dismissed itself at about 15s (menu bar interaction), so only 0.3–14.6s is used; there is no "Done" state in the reel.
- The ring is dim by design. Brighten and crop:
  `crop=2400:1964:312:0,curves=all='0/0 0.06/0.35 0.3/0.8 1/1'`
- The recording's first 0.83s is the desktop (an editor and a phone screenshot) before the screensaver starts. The first cut started at 0.3s, so the desktop flashed for half a second each time the loop restarted (Carlos, 2026-12-03). Cut from 0.95s (the ring settles by 0.92s).
- **v2 (2026-12-04, Carlos: show it go from normal to Done):** rendered from the app's own browser version of the ring, `Resources/ring.html`, not a screen recording, so nothing takes over the screen and the take can't dismiss itself.
  - A copy of `ring.html` gets a fake clock injected before the page script (it replaces `performance.now`, `requestAnimationFrame`, `setTimeout`/`setInterval`, and pauses every CSS animation and sets its `currentTime` from the fake clock), and the hint line is hidden. Opened with `?app` so the demo loop doesn't run.
  - `agent-browser --session ringiso set viewport 1200 982 2` (2400×1964, the same crop as `ring.mov`), then `ringStatus({state:'working',…})`, 2.5s warm-up, then one screenshot per `__step(1, 1000/24)`. At frame 120 (5s) `ringStatus({state:'done', main:'Done', sub:'Waiting for you', amber:true})`. 524 frames, 21.8s: Working, the ring turns amber with "Done", the pill fades, the inner ring forms.
  - **Use its own `--session`.** With `--session-name`, browsing elsewhere at the same time ended up in the frames.
  - Encode: same curves as v1, `scale=900:-2`, 0.3s fade in, 0.5s fade out, CRF 34, veryslow: 815KB. (1100 wide at CRF 30 was 2.2MB: thousands of twinkling particles compress badly.)
- v1 **Homepage reel** `images/agent-ring/agent-ring-home.mp4`: 0.95–14.6s of `ring.mov`, white ring → orange "needs attention", 0.3s fade in and 0.5s fade out through black so the loop doesn't jump. 800 wide, 13.7s, about 510KB, 24fps, CRF 32:
  `ffmpeg -ss 0.95 -to 14.6 -i ring.mov -vf "fps=24,crop=2400:1964:312:0,curves=all='0/0 0.06/0.35 0.3/0.8 1/1',scale=800:-2,fade=t=in:st=0:d=0.3,fade=t=out:st=13.15:d=0.5" -c:v libx264 -crf 32 -preset slow -pix_fmt yuv420p -movflags +faststart -an agent-ring-home.mp4`

### Lineform (old dark capture, superseded by the Remotion reel below)
- Demo file: scratchpad `lineform-demo/Field notes.md` (heading, a short paragraph, a "## This week" list, a quote). Open it in Lineform, window at x76 y88, 1360×840.
- Record the window region: `screencapture -v -V 35 -x -R76,88,1360,840 lineform.mov`.
- Take: a line added on the last line (`app_type` inserts it instantly through accessibility, so there is no typing animation), then Read (toolbar button), then Preview (split view).
- **Don't edit the file from outside while Lineform has unsaved changes.** It raises a "changed by another application" dialog at the end of the take. Save first, or skip the external edit.
- **Homepage reel** `images/lineform/lineform-home.mp4`: 1200×740, 13.5s, about 160KB, 24fps, CRF 24.
  - Cuts (in `lineform-cfr.mp4`): 0.5–4.5s (the new line appears), 14.5–24s (Write → Read → Preview).
- Dark, mostly still UI compresses very well, so it can stay wide and sharp.

## Eloquii (produced reel, no recording)
- Source: eight long-page images on the Scratchpad "Portfolio" board (the rectangles to the right of the frames): homepage, Draper James category, Jason Wu category, Premier Kit, shopping bag, and three thin emails (80% off, Cover Story, $19).
  - `get_fill_image` returns a resized copy plus `originalUrl`. Download the full size from that URL with `curl` (file-assets URLs work without sign-in).
- Generator: `tools/portfolio-assets/eloquii_reel.py <src_dir> <out.mp4>` (PIL frames piped to ffmpeg).
  - 1200×750, 24fps, `#E3E3E3` ground, pages with 8px corners, eased scroll (ease-in-out cubic), each column starting a little later than the one before.
  - Scenes: 5.5s web pages (home, Draper James, Jason Wu) → 5s emails → 5s Premier Kit + bag.
  - `MAXT = 560` caps scroll per scene. Fast scrolls of dense pages blow past the size budget.
- Render a near-lossless master (CRF 14), then encode: `scale=840:-2`, `-preset veryslow -crf 32` → about 570KB, 15.5s. 960 wide was 780KB.
- **Homepage reel** `images/eloquii/eloquii-home.mp4`.

## AdaptiveShop (browser capture, signed in)
- **Carlos signs in himself** (email code). Never enter credentials. Open a visible window first:
  ```bash
  agent-browser --headed --session-name adaptiveshop set viewport 1440 900
  agent-browser --headed --session-name adaptiveshop open https://www.adaptiveshop.ai
  ```
  Recording keeps the signed-in session.
- **Hide the account email.** The dashboard header shows it. `tools/portfolio-assets/adaptiveshop_take.sh` replaces any text node matching the email with "Account" (on screen only), and re-applies it after every nav click, because each page swap drops it. It still flashes for about a second when a page first loads, so cut those moments out and scan the final file (dark pixels left of "Account" in the header strip, then check the flagged frames by eye).
- Take script: `tools/portfolio-assets/adaptiveshop_take.sh <out.webm>`. Route: dashboard → inventory → Adaptive Link Performance → AI Data Advisor (asks one question; uses one of the 10 monthly questions) → own shop with the admin bar → Edit Shop (opens Header Layout and Shop Layout Style, then **Cancel**, never Save) → demo shops `/shop/demo-1`, `demo-3`, `demo-4`, `demo-5`, `demo-6` (linked from the adaptiveshop.ai homepage).
- Gotchas: `find role textbox` failed on the advisor; `click textarea` works. Wait for scrolls to finish before clicking Edit Shop.
- **Homepage reel** `images/adaptiveshop/adaptiveshop-home.mp4`: 840 wide, 25.5s, about 620KB, 24fps, CRF 34.
  - Cuts (in `take3-cfr.mp4`): inventory 9.8–14.5, dashboard 2.1–6, link performance 18.5–21.5 (1.5x), advisor 29–35.5, own shop 45–52, Edit Shop 58.5–64 (1.5x), Luna Knits 69.5–73, Glow Essentials 78–82.5, Élan Studio 86.3–91. All 1.75x unless noted.

### AdaptiveShop reel (Remotion walkthrough, 2026-12-03, draft sent)
- `src/AdaptiveShop.tsx`, composition `adaptiveshop`, 1376×852, 731 frames (24.4s). Same cut list as above, except Edit Shop starts at 57.7 so the click on Edit Shop is in the clip.
- Clips are pre-cut and sped up with ffmpeg into `public/adaptiveshop/s1..s9.mp4` (`-ss a -to b -vf "setpts=PTS/rate,fps=30" -crf 12`), then played with `<Freeze>`+`OffthreadVideo` (one clip at a time, 6-frame crossfade). The last 10 frames fade to clip 1's first frame, so it loops.
- Drawn light browser window: 40px chrome (traffic lights, URL pill "adaptiveshop.ai"), page 1120×700 (recording scaled by 1120/1440), on `#F0F0F0`. Drawn cursor, no text.
- Clicks sit where the recording changes (frame differencing on take3): question field 29.9s at (300,505), send 30.9s at (486,505), Edit Shop 58.1s at (1330,29), Header Layout 60.5s at (870,517), in recording px.
- Email check: dark pixels in the strip x 780–985, y 25–55 of every clip, flagged frames checked by eye. All show "Account".
- Web encode: `scale=1032:-2`, CRF 33 (679KB).
- **v2 (Carlos's feedback on v1):** keep Adaptive Link Performance; cut AI Data Analysis; don't linger on the own-shop homepage ("you show other examples"): show it, then the Edit Shop panel. Clips now (all 1.75x unless noted): inventory 9.8–14.5, dashboard 2.1–6, link performance 18.5–21.5 (1.5x), own shop 45–48, Edit Shop 57.7–63, Luna Knits, Glow Essentials, Élan Studio as before. 523 frames (17.4s), CRF 31, 674KB.

### AdaptiveShop project-page stills and setup story (2026-12-21)
- Every app picture on the AdaptiveShop page was retaken on 2026-12-21 from the local app (`npm run dev` in adaptive-shop, port 3000), signed in as Carlos in a headed agent-browser window at 1440×900, 2× scale. Before each shot: remove `nextjs-portal` (the dev "N" button) and replace any text node matching the email with "Account". On the Adaptive link page, also swap `http://localhost:3000` for `https://app.adaptiveshop.ai` in the link field, which shows the local address otherwise.
- The header says "Status: Setup Required" because his account's Stripe wasn't connected at the time; it's accurate.
- New section "When a tester got lost" (between "Simple to start" and "Running the shop"): before = the old dashboard (cropped from a screenshot in the feedback thread, names and emails cut out), after = the live setup dashboard on the same shop. Source facts: `~/Desktop/AdaptiveShop setup redesign - portfolio/Story and image guide.md`. Never name the tester or LoCA.
- Paper: the page was built from the artboard "Project – AdaptiveShop – Desktop – setup story draft", placed under the original, which was kept unchanged. Re-export from the draft. Raw crops are local only in `images/adaptiveshop/sources/setup-redesign/`.

### AdaptiveShop reel v3 (stills, 2026-12-03)
- `src/AdaptiveShop.tsx` no longer plays clips: it draws full-page stills in `public/adaptiveshop/stills/` and Remotion does every scroll (eased, one value per frame), so nothing stutters. The old `s1..s8.mp4` clips were removed. 540 frames (18s).
- Stills come from the signed-in agent-browser session `adaptiveshop` (`--headed`, Carlos signs in himself), at a 1440×900 viewport, with the email-hiding MutationObserver running; body text and inputs were checked for the email on every page (0 found).
- **`agent-browser screenshot --full` gotcha:** on this machine it returns a 2× canvas (2880 wide) with the 1440-wide page drawn 1:1 in the top-left quarter and the rest blank. Crop each one: `ffmpeg -i in.png -vf "crop=1440:<h/2>:0:0" out.png`. Check widths with `sips -g pixelWidth` before rendering.
- Pages: `dashboard`, `inventory`, `link` (Adaptive Link Performance), `shop` (own shop, viewport), `panel_a`/`panel_b` (the Edit Shop sheet, x 768–1440, Header Layout closed/open), `luna`, `glow`, `elan` (demo-1, -3, -4).
- Timeline: dashboard; click Inventory tab (437,107) at 30, inventory scrolls 0→1000 and back; click Adaptive Link Performance (890,107) at 154, scroll 0→420; own shop at 222; click Edit Shop (1331,29) at 250, the sheet slides in from the right over 15 frames (ease-out) over a 50% black overlay (measured); click Header Layout (1100,529) at 294; Luna Knits (scroll 0→1300), Glow Essentials and Élan Studio (0→900 each); last 10 frames fade to frame 0. Page changes are 5–8 frame crossfades.
- Web encode: `scale=1032:-2`, CRF 32, 727KB.


## Homepage reels in Remotion (current method, approved 2026-12-03)

### Why this exists
The first reels (pages scrolling in columns, plain cut-together screen recordings) were rejected as "nothing like what I wanted". Carlos's references, and what each one teaches:
- **newapology.com, "latest project" video (top of the homepage):** a brand piece. Quick cuts every 0.5–1s, scrolling and clicking, things sliding off to the side, full-bleed photos, type that moves (names splitting apart, a word typing in).
- **raffi.zip/portfolio:** product walkthroughs. One feature per clip, a visible cursor clicking through the real UI, a thick black device frame, a one-line caption.
- **burd.in:** screens sit as objects on a soft field. The frames stay still and the motion happens inside them (a list scrolls, a tab switches).
- **github.com/emilkowalski/skills:** motion rules. Read `skills/choreograph/SKILL.md` and `skills/animation-vocabulary/SKILL.md` before choreographing. Key rules used: one lead motion per moment; ease-out for entrances (`bezier(0.23,1,0.32,1)`), ease-in-out for on-screen moves (`bezier(0.77,0,0.175,1)`), never ease-in for an entrance; exits simpler and shorter than entrances; no metronome staggers.

Carlos's direction: "You don't have to do a real screen recording. You can fake it up." Screens can be rebuilt in code or composed from screenshots, with a drawn cursor or finger. That also means private data (his email) can never leak into a reel.

### Two styles, and which project gets which
| Style | Pilot | Use for |
|---|---|---|
| **Walkthrough**: one device on a `#F0F0F0` field, real app captures plus screens rebuilt in code, finger taps or a cursor, one short line of text on the left that changes per beat | Control (Carlos: "perfect") | Control, Surface Camera, Lineform, AdaptiveShop, RankBee |
| **Brand / overall**: quick cuts of brand pieces, a browser shopping flow with a cursor, the wordmark splitting apart | Eloquii (Carlos: "kind of perfect, you showed a lot") | Eloquii, Amazon, American Apparel, LoCA (Carlos will supply LoCA brand assets) |

Decisions from review:
- **Text only in Control and Surface** (the two mobile apps). Text in every reel gets repetitive fast when someone watches seven in a row. All other reels have no text, and their device or browser is **centered** in the frame.
- **Text reels are never stacked** on the homepage. Order (2026-12-03): Eloquii, DDS, AdaptiveShop, Lineform, Control, Agent Ring, American Apparel, Surface, RankBee, LoCA. This keeps Carlos's earlier asks: Lineform above Control, Surface above RankBee.
- **Text must say something only this product does.** "Pick a film stock" and "Shoot, then review the frame" were rejected as obvious; taking and editing photos is standard. Surface's point is the *surface* of the image: depth of field and tilt blur, the light-leak randomizer, creative controls one tap away.
- **No project-name label in the corner** on homepage reels: the caption under the video already names it. A label may suit a separate social-media version.
- **Desktop walkthroughs** (Frank, RankBee, AdaptiveShop) may go without the side text: it is hard to fit next to a browser. Decide per reel.
- **Don't repeat a kind of shot** back to back. Two email beats in a row read as filler; the freed time went to the Jason Wu and Draper James collaboration pages.
- **No pink or colored fields.** The Eloquii emails first sat on magenta; Carlos rejected it.

### Project setup
- Folder: `tools/portfolio-assets/remotion/` (Remotion 4.0.548, React 19). `node_modules/` and `out/` are gitignored.
- Install: `cd tools/portfolio-assets/remotion && npm install`. The first render downloads a headless Chromium; early renders may time out while that happens, so retry.
- Source media lives in `public/` and is loaded with `staticFile()`:
  - `public/fonts/`: TASA Orbiter (copied from `/fonts`).
  - `public/control/raw.mp4`, `download.mp4`: the constant-frame-rate Simulator captures (`control-raw-cfr.mp4`, `control-download-cfr.mp4`).
  - `public/eloquii/`: page captures from the Paper Scratchpad (`home.png`, `draper.jpg`, `jasonwu.jpg`, `premier.jpg`, `cart.png`, three emails) and brand pieces `e_1…e_9.jpg`, restored from git history: `git show 57443699:brand/images/e_5.jpg` (the `brand/` folder was deleted in 775cbaa4, April 2024). LoCA (`lo_*`), Amazon (`amz_*`) and American Apparel (`aa_*`) pieces are in the same commit.
  - `wm_0…6.png`: the Eloquii wordmark cut into its 7 letters from the `email80.jpg` header (crop y 34–186; letter x-starts 0,176,356,566,780,985,1110; white ink with alpha from luminance) so the letters can split apart.
- Code (`src/`):
  - `shared.tsx`: `FontFaces`, the curves, `prog()`, `Phone` (drawn iPhone: bezel 4.5% of screen width, corner radius 16%, dynamic island), `Tap` (finger dot that presses and rings out), `Beat` (one caption line that rises in and fades out).
  - `Control.tsx`: walkthrough template. 1376×820, 30fps, 14s.
  - `Eloquii.tsx`: brand template. 1376×780, 30fps, 15s. Also holds the `Browser` frame, macOS `Cursor`, keyframed `path()` and the `Push` (full-bleed slow zoom).
  - `Root.tsx`: one `<Composition>` per reel, sized to the homepage tile (1376 wide, the tile's mockup height).

### Control reel, beat by beat (the walkthrough template)
| Frames | Screen | Text on the left |
|---|---|---|
| 0–80 | real `<SETUP/>` screen (raw.mp4 from 4s), progress bar running | "Runs entirely on your iPhone." |
| 80–125 | real disclaimer (from 14s), tap "I Understand" at capture (300,1152) | (same) → "No account. No cloud." |
| 125–200 | real main ring (from 24s), tap the INTERFACE bar at (300,1132) | "No account. No cloud." |
| 200–335 | chat **rebuilt in code** from the app's chat screen: "What can you do offline?" types in, send, the answer streams word by word | "Ask anything, offline." |
| 335–420 | real Models sheet (download.mp4 from 6s) slides up over the chat | "Pick a model. Download once." |

- Phone screen is 300 wide (captures are 600×1304, shown at half size), placed right of center; text at x=96, 44px TASA Orbiter, −0.04em.
- The rebuilt chat copies the real one: background `#1C1C1C`, IBM Plex Mono, header "INTERFACE" in `#8C8C8C` with an amber `#E8A33D` ×, user bubble `#2B2B2B`, input "Ask anything…", blue send button `#7B8FE0`, plus a "9:41" clock (the real captures have one; leaving it out was noticeable).

### Eloquii reel, beat by beat (the brand template)
| Frames | Shot |
|---|---|
| 0–40 | wordmark splits apart (letters move outward from the center) over the homepage, heavily blurred. The first try used `e_9` ("Style & Substance"), whose own lettering collided with the wordmark. |
| 40–180 | browser slides up; cursor scrolls the homepage, clicks a look; page slides to Premier Kit; clicks "Get The Outfit"; the bag slides in; browser exits left |
| 180–236 | catalogs `e_5`, lookbook spreads `e_6`, full-bleed with slow push-in |
| 236–280 | three emails on gray moving in opposite directions |
| 280–316 | Jason Wu × Eloquii page scrolls, Draper James slides over it |
| 316–410 | phone mockups `e_8`, FitFiles `e_7`, app screens `e_1` |
| 410–450 | wordmark comes back together on white, so the loop restarts cleanly |

### American Apparel reel (brand style, 2026-12-03, draft sent)
- `src/AmericanApparel.tsx`, composition `aa`, 1376×780, 420 frames (14s). No text, no browser beat.
- **Why no browser beat:** the AA link goes to Carlos's gallery (aa-steel-phi.vercel.app), a WebGL canvas of posters on three lines, with view buttons 1/2/3. `agent-browser record` only captures it as blank or frozen frames (`tools/portfolio-assets/aa_gallery_take.sh` is kept for reference). AA is print work, so the reel uses the pieces themselves.
- **Sources:** the site serves full-size posters at `/images/full/*.jpg` (218 files; list them with `performance.getEntriesByType('resource')`). The catalogs `aa_1/4/8/9` (1400×800) come from `git show 57443699:brand/images/aa_N.jpg`. The picks are in `public/aa/`, resized with `sips -Z 1400`.
- **Beats (frames):**
  - 0–84: quick cuts, 12 frames each: Gear up, Now Open, Wir ziehen um, Come see what we're doing, Amsterdam 2, Now Open (magenta), Now Hiring. One poster 680 tall, centered on `#F0F0F0`, slow push.
  - 84–174: a wall of three poster columns; the middle column rises while the outer two fall.
  - 174–244: full-bleed catalogs: `aa_1` (Amsterdam), then `aa_4` (bags).
  - 244–324: a row of posters slides left.
  - 324–358: full-bleed `aa_8`.
  - 358–408: quick cuts, 10 frames each.
  - 408–420: Gear up returns, scaling 0.965→1, so the loop is seamless.
- **Web encode:** CRF 31, 1032 wide, 685KB.

### LoCA reel (web only, v2 from stills, 2026-12-03, draft sent)
- **Carlos on v1:** "make it just web stuff only. Don't add branding." He will supply branding assets separately for the LoCA project page.
- **Carlos on the recorded web-only version:** "it scrolls down really choppy, and then it suddenly flashes back to the top". The recorder caught the scroll script at an uneven frame rate, and my cut had dropped the scroll back up. **Don't build LoCA from `agent-browser record`.**
- **v2 is built from stills of the local app** (`run.py --fakepay --port 8771`), and Remotion does all the motion:
  - `public/loca/home.png`: `agent-browser screenshot --full`, 1440×5011, at scroll 0.
  - `maya.png`, `rainier.png`, `rainier_hover.png`: 1440×900 viewports. The hover one is the mouse over Add to cart.
  - `nav.png`: the floating nav pill. The app floats its nav once `scrollY > 250` (`app.js` `syncFloatingNav`), with a 220ms `nav-float-in` (opacity 0→1, translateY −12→0). Cropped from a viewport capture at scrollY 1250, where plain page sits behind the semi-transparent pill: `crop=543:48:727:16`, radius 14px, CSS shadow `0 12px 30px rgb(0 0 0/.1)`. An element screenshot of `#main-nav` came out blank.
  - The back-to-top button only shows when scrolling up, so it never appears.
- **Flow (`src/LoCA.tsx`, 282 frames, 9.4s, same window/cursor/field as `BrowserReel`):**
  - Home holds, then an eased scroll 0→1700 (frames 24–104) to "Featured artists". The pill floats in when the scroll passes 250.
  - Click the Maya Okonkwo card, then Rainier Reflection, then hover and click Add to cart. Pages crossfade over 5 frames on each click.
  - The cursor clicks the LoCA logo (170,20,136×45), which goes home. Home at scroll 0 is frame 0, so the loop is a real navigation, not a jump.
  - This route skips the /artists page and its empty placeholder tiles.
- **Web encode:** CRF 27, 1032 wide.

### Changes 2026-12-04 (Carlos's homepage walk-through)
- **LoCA uses Rina Patel**, the artist on the LoCA project page, instead of Maya Okonkwo. Stills come from a scratch copy of the LoCA repo with `working-scripts/patch_rina.py` applied (inputs in `sources-v3/rina-dl/`), run with `run.py --fakepay --port 8771`. Rina's profile page was opened about 950 times (each visit adds a profile view) so she is first in Featured artists without becoming the hero. Captured at 1440×900: `home.png` (full page), `rina.png`, `summertime.png` and `summertime_hover.png` (Summertime dreams; the "Want more art shows?" toast closed first). Rina's card sits at (310,376) at scroll 1700; Summertime dreams at (300,660) on her page.
- **Eloquii's closing wordmark sits on the `#F0F0F0` field**, not white (Carlos: the white read as a different gray).
- **Project page image swaps (Control, Surface).** New Simulator captures are saved as 600×1304 sources in `control-page/` and `surface-page/` and put into Paper with `update_styles` `backgroundImage: url(file:///absolute/path.png)`. Paper uploads a `file://` image to its own file assets; an `http://localhost` URL does not work (Paper's server cannot reach it and the image breaks). The saved exports (`paper-export/*.jsx`, `*.tree.txt`) were then patched with the new asset URLs, order and layer names instead of re-exporting the whole artboard.
  - Control: Mycroft unit with the Settings color at `#6E5DF5`, set exactly with `defaults write app.carlostarrats.control-llm.portfolio AppearanceManager.redColorHue -float 246.7105` (the slider keeps saturation 0.62 and brightness 0.96, so the hue alone gives `#6E5DF5`).
  - Surface (scene `palm.jpg`, film Chroma): light leak at 5%, 50% and 100% (5% is the slider's floor; there is no 0% with Overlay on); band, tilt and radial blur at 0.70 replace the two Randomizer shots, and the blur-placement shot moved up to the first row; editor Saturation at -1.0 on a color photo replaces Whites.
  - Surface slow shutter: launched with `-trial.activated YES -trial.shotsUsed 0` so the shutter works, captured mid-exposure (progress ring about half full). The Simulator's scene is a still image, so the slow-shutter motion is composited: 25 copies of a clean frame along a 36px path, blended 55/45 with the sharp frame. The viewfinder comes from a clean frame, which also removes the "0/5" trial pill.
- **DDS public projects cards.** The second "public work" image shows the ten public project cards from the archived DDS Our Work page (Counter-UAS, Desert Architect, Combee, Code.mil, Bastion, Move.mil, 82nd Airborne AmmoOps, Magic Manifest, Hack the Pentagon, DDS at DEF CON), each with its title, description and image, two per row in five row frames inside the gray panel (464×195 each). The cards are cropped from `dds-page/work_raw.png` (inside the card border, 992 wide) and padded with the card color to one height (416), saved in `dds-page/cards/`. Carlos rejected an earlier version that showed only the cards' images as small tiles: without the text there was no context. On phones each card stacks full width. The `project.css` rule that flows stacked `pp-row--many` rows as one grid stays for the American Apparel catalogs.
- **Dates carry the year** ("since July 2026", "fall 2026"), so pages don't go stale.
- **All reels are encoded at 1376 wide** (the compositions' own width) from the 2× masters, `-preset veryslow`: CRF 26 for UI reels (Control, Surface, Lineform, RankBee), 29 for LoCA (paintings), 32 for AdaptiveShop, Eloquii and American Apparel (about 1.05–1.2MB). At 1032 wide they were upscaled on the 1096px column and looked soft. Every reel still loads only when it nears the viewport. The `data-src` URLs carry `?v=20261204-hq` so browsers fetch the new files.
- **Sharp reels (2026-12-18).** Re-encoding the finished reels bigger barely helped (Carlos: "looks almost exactly the same"): the softness comes from the stills inside them. Lineform's were 1680-wide JPGs for a window shown about 1,800 px wide on Retina, then zoomed. The fix is to recapture the app screens at full Retina detail and rebuild. Done for Lineform, Control, Surface, RankBee, LoCA, Eloquii, American Apparel and AdaptiveShop (see "Making a reel crisp" below). Agent Ring and DDS still use their older files.
  - Web files: `<name>-home-hd.av1.mp4` (SVT-AV1 `-preset 4 -crf 44 -g 240`) and `<name>-home-hd.mp4` (H.264 fallback, `-preset veryslow -tune animation -crf 30`), both `scale=2192:-2:flags=lanczos` from a `--scale=2 --crf=10` Remotion render. 2192 is the 1096px column at 2x.
  - In `index.html` the video has `data-src-av1` plus `data-src`; the deferred-video script adds an AV1 `<source>` (`codecs="av01.0.12M.08"`) before the H.264 one, so browsers without AV1 (Safari before M3/A17 chips) skip to H.264. HEVC was tried and was no better than x264 veryslow at these sizes.
  - The old `<name>-home.mp4` files stay as a backup: to go back, point `data-src` at them and remove `data-src-av1`.

### Making a reel crisp (how to, 2026-12-18)
The rule: **every pixel the viewer sees must come from a capture at least 2x the size it is drawn at.** The homepage column is 1096px, so on Retina a reel shows about 2,192 device pixels wide. Re-encoding a finished reel cannot add detail; only the captures can. Check this before building: compare each source's width with how wide the reel draws it, times 2.

1. **Capture at 2x.**
   - Web pages: `agent-browser set viewport 1440 900 2` (the third number is the pixel scale), then `screenshot` / `screenshot --full`. Reels draw pages 1120 wide, so 2880-wide stills are enough. **Don't use `agent-browser record` at 2x:** it drops to about 10 frames a second and squeezes time (a 30s take came out 21s). Build web reels from stills and let Remotion do the motion (scrolls, crossfades, cursor).
   - iOS Simulator: `simctl io recordVideo` already records at the device's full size (1206×2622 on the 17 Pro). Keep that size in the constant-frame-rate copy (`fps=30`, no `scale=600`), with `tpad=stop_mode=clone:stop_duration=1` so a clip read to its last frame doesn't run out.
   - Mac apps: `screencapture -x -o -l<windowID>` gives 2x stills (see "Lineform reel v4").
2. **Keep the old sources** and put the new ones in a `<name>-hd/` folder in `remotion/public/`; change only the path in the reel's `.tsx`. Reels size images in code (`width: WW`), so 2x stills drop in without layout changes.
3. **Check timing when a take is redone.** Scripted takes keep their relative timing, but the delay between a logged tap and the screen reacting drifts (1.0–1.6s). Line the new take up with the old one (mean frame difference over a range of offsets), and shift the reel's segment times by the offset. Anything random (Surface's Randomizer) needs its cut points picked again from a contact sheet.
4. **Render and encode:** `tools/portfolio-assets/reel_hd.sh <composition> <images-dir> <name>` renders the 2x master and writes both web files. UI reels use the defaults (AV1 CRF 44, H.264 CRF 30). Photo-heavy reels use `AV1_CRF=52 H264_CRF=35`: side by side at 100% it looked the same as CRF 44 and is about 30% smaller.
5. **Check** a contact sheet of the web file, one frame against the old file at the same time, and the homepage on localhost (`videoWidth` should be 2192).

**Gotchas found on the way**
- **The line beside the phone (Control, Surface):** Chrome clipped the left side of the phone's blurred shadow when the phone was scaled, leaving a hard vertical step in the gray. Fixed with `willChange: 'transform'` on the `Phone` frame in `shared.tsx`.
- **LoCA's demo data is random per run.** The Rina Patel setup was rebuilt in a scratch copy of `LoCA-github-workin` (never the repo itself): artist id 25 added to `ARTISTS` in `app/fake_db.py`, her 34 artworks from `sources-v3/rina-dl/` (images copied to `app/web/static/images/rina/`, view counts 45 down to 12 so she ranks second, under the hero, and is first in Featured artists), bio "I paint colorful and bright joyful paintings." The home hero is a video: pause it on a sharp frame (`currentTime = 0.8`) before the full-page screenshot.
- **RankBee clips from stills:** `public/rankbee-hd/s1.mp4` and `s2.mp4` are built from 2x stills of each screen (version tabs cropped, 88px at 2x), switching with a 5-frame crossfade 2 frames after each click frame in `RankBee.tsx`, so the cursor, clicks and zoom stay as they were. The charts no longer animate in; the real page colors (gray page, white cards) now show.
- **Surface takes (2026-12-18):** re-run with the four take scripts. Blur and editor lined up with the old takes (offset 0); slow was 0.77s later. New light-leak picks: orange flare (tap at 4.26s), green (5.71), red (11.48), pastel (18.74).
- **AdaptiveShop (2026-12-18):** Carlos signed in himself in a `--headed --session-name adaptiveshop` window (a Safari sign-in can't be used). The visible window's viewport came out 806 tall: run `set viewport 1440 900 2` again after it opens and check `innerHeight`. Full-page screenshots there are 5760 wide with the page in the top-left quarter; crop `(0, 0, 2880, h/2)`. The account now shows "Status: Setup Required" and a "Finish these to start selling" checklist (Stripe not set up); Carlos chose to hide the checklist on screen (`display:none` on its amber section) and keep the status pill as it is. The Edit Shop panel now saves as you go: only expand Header Layout, then close with ×. Email check: 0 matches on every page.
- **Eloquii and American Apparel** were re-rendered at 2x without new captures: their text, frames and page captures get sharper, but the full-bleed brand pieces are 1400-wide JPGs (the largest in git history) and stay slightly soft.
- Masters stay local in `tools/portfolio-assets/masters/`. Agent Ring's frame-by-frame render script (fake clock in `ring.html`) was not saved; redo it from the notes in "Agent Ring" if it needs a sharper version.

### Installed 2026-12-03 (Carlos: "these are good... put this all on the homepage")
- Each block is now one reel video with `class="deferred-video media media--round media--reel-<name>"`:
  - AdaptiveShop: `images/adaptiveshop/adaptiveshop-home.mp4`
  - RankBee: `images/rankbee/rankbee-home.mp4`
  - American Apparel: `images/americanapparel/aa-home.mp4`
  - LoCA: `images/loca/loca-home.mp4`
- `home.css`: `.media--reel-adaptiveshop`, `-rankbee` and `-loca` use `aspect-ratio: 1376/852`; `.media--reel-aa` uses `1376/780`.
- Removed the now-unused tile CSS: `work__stack`, `grid--*`, `ratio-as1/as2/phone/wide/loca`, `row*`, `tile--gray/dark`, `tile__img--as`, `tile--phones`, `aa-row*` and `media--top/left`, plus their mobile rules.
- **AdaptiveShop v3 (installed 2026-12-03):** rebuilt from stills, because take3 only updated about 10 times a second and its scrolls stuttered. See "AdaptiveShop reel v3" above.

### Render and encode
```bash
cd tools/portfolio-assets/remotion
npx remotion render src/index.ts control out/control.mp4 --crf=16
ffmpeg -i out/control.mp4 -vf "scale=1032:-2" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -an out/control-pilot.mp4
```
- Check every render with a contact sheet before sending: `ffmpeg -i out/x.mp4 -vf "fps=2,scale=340:-1,tile=6x5" -frames:v 1 sheet.jpg`.
- Size: UI reels land around 180KB at CRF 27. Photo-heavy brand reels need CRF 31 (Eloquii: 850KB, still clean).
- Installed as `images/control/control-home.mp4` and `images/eloquii/eloquii-home.mp4`. On the homepage, Control is a single video at `aspect-ratio: 1376/820` (`.media--reel-control`); the old three-phone tile is gone.

### Surface Camera reel v3 (current, 2026-12-03)
**What changed and why.** Carlos rejected v2's lines ("Reshuffle the light leak", "Drag the depth of field into place", "Layered live, before the shot"):
- "Reshuffle" sounds like fixing something; it should be adding something.
- "Depth of field" and "tilt-shift" are jargon; for people it is just adding blur.
- "Layered live" sounds like rendering, which is not exciting.

The reel has to carry the product idea, not a feature list. Most camera apps lead with manual controls; manual control only gets you a good exposure, which auto already does. Surface puts creativity first: quick ways to make a photo more than a good exposure.

**Process rule:** agree every line of text with Carlos before rendering.

**Agreed lines (in order):**
| Beat | Line |
|---|---|
| Opener | "A good exposure is just the start." |
| Light leaks | "Add a light leak. Tap for another." |
| Selective blur | "Blur everything but what matters." |
| Long exposure | "Slow the shutter. Keep the motion." |
| Editing | "Finish with grain and warmth." ("glow" rejected) |
| Closer | "Less setup. More creativity." (no mirrored loop: it ends on the finished photo, not the opening frame) |

**Scene photo.** The street photo was rejected: imports opened in black and white, and it doesn't represent the camera. The windblown-hair photo from the Surface website was also rejected: her face is hidden and small. Now using `6129368.jpg` from `~/Desktop/LUZ/Images`, the portrait with palms and bokeh, chosen because the face is clear.
- Cropped to 3:4 (full width, from 6% down) as `palm.jpg`, copied into the app's Documents folder. Launch with `-simulatorSceneImage palm.jpg`, film Chroma 100.
- Seven other LUZ images were added to the Simulator's Photos library (`xcrun simctl addmedia`) and imported, so the Darkroom thumbnail and grid look real.

**Takes.** All scripts are in `tools/portfolio-assets/` and each writes a log of action times.
| Take | Script | What it records | Lag (log → on screen) |
|---|---|---|---|
| `leak.mp4` | `surface_leak_take.sh` | Overlay on, then 12 Randomizer taps, 1.45s apart | 1.52s |
| `blur.mp4` | `surface_creative_take.sh` | Blur on, both band edges, then tilt, radial, plane | 1.55s |
| `slow.mp4` | `surface_slow_take.sh` | Clean viewfinder, then Slow Shutter armed | 1.54s |
| `editor.mp4` | `surface_editor_take.sh` | Editor: Grain drag, then Warmth drag | 1.57s |
- Measure the lag per take with a frame-difference scan of the viewfinder (mean abs diff between frames, spikes = responses). It drifted from 1.35s to 1.57s between sessions, so never reuse an old number.
- Some Randomizer sources read weakly on a dark photo, so the reel keeps only the strongest results (red, orange flare, green, pastel) and cuts between them, each cut on its tap.

**What is drawn, and why.**
- **The long-exposure result.** The Simulator scene is a still and the shutter opens the paywall, so it cannot be filmed. The arm tap is real; the shutter press and the smear are drawn: 12 stacked copies of the viewfinder (`vf-top.png`, the part above the corner buttons) slide 54px sideways as the shutter stays open, with equal weights (copy i at opacity 1/(i+1)).
- **The color photo in the editor.** Imported photos open with the first film (Selenium, black and white): `PhotoEditorModel.apply(defaultStockID: library.films.first)`. There is no debug flag for this.
  - Using the trial to take a real Chroma capture was refused by the auto-mode safety check, because the shutter opens the paywall.
  - So the real editor UI stays, and `photo.png` (the Chroma viewfinder, 3:4) covers its photo area (x 14, y 123, 374×499 pt). Grain (SVG noise, overlay blend) and warmth (sepia plus orange soft-light) ramp in step with the real ruler drags.
- **The fingers.** Tap and drag positions are Simulator points (axe), drawn at `points × 280/402`. Bug fixed in v3: v2 scaled points as if they were capture pixels, so its fingers sat about a third too high.

**Build.**
- `src/Surface.tsx`: 1376×722, 601 frames (20s). Each beat is a `Seg` (source, from, to, rate), and actions are placed by video time with `fr()`.
- Checked with a 3fps contact sheet: each finger lands on its control, and the screen changes right after.
- Web encode 221KB → `images/surface/surface-home.mp4`.

### Lineform reel v4 (2026-12-18): same reel, full-detail stills
- Same beats, timing and cursor as v3; only the stills changed, in `remotion/public/lineform-hd/` (2720×1680 PNG; v3's 1680 JPGs stay in `public/lineform/`).
- App: the App Store Lineform 2.0 (it has the quote-bar and toolbar fixes; its AI was already connected). Demo notes now live in `tools/portfolio-assets/sources-v3/lineform-demo/Notes/` (gitignored, lasting; the old scratchpad copy was gone). `field-notes-original.md` there resets the note after the AI take.
- Setup: Files sidebar, Lineform and Desktop groups collapsed, Notes added with Change (folder picker needs full-screen control and ⌘⇧G). Text settings for the take, restored afterwards: Original theme SF Pro 17pt, line height 1.52 (normally 14 / 1.15); Calm Atkinson 18pt, 1.53, block spacing 12 (normally 14 / 1.05 / 0). Slider ranges: size 12–48, line height 0.5–1.8, block 0–24.
- Capture: `screencapture -x -o -l<window>` in a loop (~8/s) during one take under full-screen control, then picked frames: start 10, read 30, o1 39, o2/o3 40, panel 44, calm 60, c1 71, c2 72, closed 78, write 100, sel 140, drawer 175, p0–p5 220/223/227/231/234/235, typed 245, card 280, chip 310, applied 325, sent 370, sugg 405, accepted 440, readEnd 470.
- Positions that moved in 2.0 (app points): Calm (1197,264), selection line x 402→862 at y 547, the selection toolbar's ✦ (668,496), AI input (1160,809), "warmer" (1129,811).
- Output: AV1 710KB, H.264 708KB (live v3 was 510KB). Text is crisp at Retina size.

### Lineform reel v3 (current, 2026-12-03, approved and installed)
**Why v3.** Carlos on the v2 recapture: it opened on the warm Paper theme ("it should be white") and the themes card was missing ("we need to see the themes card"). No typing needed: start on a finished note in Write, go to Read, open the themes card and switch theme, then the AI, ending in Read. He picked Calm over Paper for the switch.

**Beats (24s, 720 frames).** Finished note in Write, Original theme (white) → Read → Aa opens the themes card → Calm (the page cools) → close the card → Write → drag-select the last line → ✦ → "Make it warmer and shorter" types in, "warmer"/"shorter" underline → "warmer" → zoom 1.6x on "Warmer how?" → "use "you" and "we"" → Apply → zoom out → send → working dots → the tracked change, zoom 1.25x → Accept → Read shows the new line → fade back to the first frame.

**Capture.** One take from the Apple-Development-signed Debug build (see v2's recapture notes), still loop on window 1818 into `lf/d5`, all clicks under full-screen control. Before the take: note reset to its full text and saved, the AI drawer emptied by opening another note and back, Original theme set, panel closed. Calm keeps New York in Write but uses Atkinson Hyperlegible Next in Read, and its text is larger than Paper's, so the last line sits at y 539 (app points), x 405 → 867.
- Carlos was trying themes in the window between 10s and 31s of that loop; the take is 45s–119s.
- Stills (`remotion/public/lineform/`): `start`, `read`, `o1`–`o3` + `panel` (card sliding in), `calm`, `c1`–`c2` + `closed` (card sliding out), `write`, `sel`, `drawer`, `p0`–`p5`, `typed`, `card`, `chip`, `applied`, `sent`, `sugg`, `accepted`, `readEnd`. The v2 stills were deleted.
- Cursor points (app points, window origin 76,88): Read (812,26), Aa (964,26), Calm (1196,273), card close (1325,79), Write (732,26), ✦ (498,488), input (1145,811), "warmer" (1127,811), chip (1255,609), Apply (1097,752), send (1328,811), Accept (1094,771), Read with the drawer open (650,24).
- Suggestion zoom 1.25x at origin (1360,0): 1.2x left a sliver of the sidebar at the left edge.

**Output.** `out/lineform-web.mp4`, 409KB, installed as `images/lineform/lineform-home.mp4`. The homepage Lineform block is now one full-width reel like Control (`media--reel-lineform`, aspect-ratio 1376/852 in `home.css`); the old dark still tile (`lineform-1.jpg`) and its classes (`row__lineform-tile`, `tile__img--lineform`, `ratio-lf`) were removed.

### Lineform reel v2 (superseded by v3; recaptured with the fixed build)
**Why v2.** Carlos on v1: good, but show the AI ("that's what people want to see"): the words that change depending on what you ask, and the pop-up for more context, zoomed in a little. Show Files in the sidebar instead of an empty Outline. Preview and the theme tour matter less: "write, read, and then the AI". The iOS version is for the Lineform project page later, not the homepage.
- Lineform's own positioning doc says not to mention AI in public copy. That is about marketing text; this reel has no text and Carlos asked for the AI to be shown.

**What the AI feature is** (from `Lineform/AI/AIConversationView.swift`, `LineformCore/AI/AIPromptLexicon.swift`). The AI drawer (toolbar ✦ or the selection toolbar's ✦) works on the selection. Typing a request underlines Lineform's curated "vague words" (warmer, shorter, punchier, more professional…) with a dotted line at once, on the device. Clicking one opens an options card ("Warmer how?") with chips; Apply makes the underline solid. The reply comes back as a tracked change in the note (old text struck, new text underlined) with Accept / Reject / Try Again, and accepted text is marked as an AI change.

**Beats (20.7s, 620 frames).** Files sidebar showing a demo "Notes" folder → a line types in (Write) → Read → Write → drag-select the line → ✦ on the selection toolbar opens the drawer → "Make it warmer and shorter" types in, "warmer" and "shorter" underline → click "warmer" → zoom 1.6x on the "Warmer how?" card → pick "use "you" and "we"" → Apply → zoom out → send → working dots → the suggestion as a tracked change, zoom 1.2x → zoom out → Accept → the line is marked as an AI change → fade back to the first frame (seamless loop).

**Setup.**
- Demo folder `scratchpad/Notes/` (Field notes, Darkroom notes, Lisbon trip, Reading list, Studio ideas, Weekly review) added with the sidebar's Change button; the user's own "Lineform" and "Desktop" groups collapsed (they show real private files). Field notes opened from that folder so it is highlighted.
- Theme Paper. The window must be active for the stills (colored traffic lights, blue selection): it was, while full-screen control was held.

**What needed full-screen control, and why.**
- Lineform opens a curated word's card on `mouseDown` and reads the real pointer (`mouseLocationOutsideOfEventStream`), so a background click only moves the caret. The selection toolbar's ✦ is not an accessibility element either. A helper calling the accessibility action needs Accessibility trust, which the shell doesn't have.
- The macOS folder picker would not take a typed path from the background (⌘⇧G needed).
- Carlos approved full-screen control for this. It was released right after the Accept.

**Pitfall.** Opening the drawer with the toolbar's Ask AI after a background drag lost the selection, so the AI rewrote the whole note (rejected). Selecting with a real drag and using the selection toolbar's ✦ kept it.

**Capture.** Still loops as in v1 (`screencapture -x -o -l906`, ~9/s). Take A (`st2`): typing, Read, Write. Take B (`st3`): the AI part. Stills chosen (1680×1038, `remotion/public/lineform/`): `w0`, `t00`–`t13` (typing), `w1`, `read`, `write2`, `pre`, `sel`, `drawer`, `p0`–`p5` (request typing), `typed`, `card`, `chip`, `applied`, `sent`, `sugg`, `accepted`.

**Build.** `src/Lineform.tsx`: 1376×852, window 1120 wide, as v1.
- The drag-select is drawn: the line band of the `sel` still, revealed up to the cursor's x.
- Zooms scale the window contents inside the clipped window box: `[start, end, scale, originX, originY]` in app points, 20 frames in and out. The cursor is drawn unscaled at its zoomed position. The suggestion zoom's origin is the window's top-right corner (1360,0). An origin outside the window (the first render used (1560,160)) pulls the window image off its far edge and shows a white strip.
- Cursor coordinates: full-screen click coordinates × 1.1 = screen points, minus the window origin = app points. The origin was (53,99) for the App Store take and (76,88) for the Debug recapture; the app-point values came out the same.
- Last still is `accepted`: a later still had gray traffic lights (the window lost focus after control was released).

**Output.** `out/lineform-web.mp4`, 321KB (recapture). Not yet installed as `images/lineform/lineform-home.mp4`: the homepage block needs updating with it.

**Recapture with the fixed Debug build (2026-12-03).** Carlos saw two app bugs in the first v2 take: the quote bar sat too far in and was too thick (it should line up with the list dots), and the selection toolbar was see-through. He fixed both in the Lineform repo (PR #42, `48c6a63`), not in the App Store build, so the reel was recaptured from a local Debug build (`com.lineform.app.debug`).
- **Signing.** The project signs Debug builds ad-hoc (`CODE_SIGN_IDENTITY = -`). An ad-hoc, sandboxed build saves the AI key to the Keychain but cannot read it back: Connect Your AI shows "Connected" while every request answers "Connect your AI again". Build with Carlos's Apple Development certificate instead, with no account changes and no repo changes: `xcodebuild build -project Lineform.xcodeproj -scheme Lineform -configuration Debug -destination 'platform=macOS' -derivedDataPath <scratch>/dd2 CODE_SIGN_STYLE=Manual CODE_SIGN_IDENTITY="Apple Development" DEVELOPMENT_TEAM=TV4QZT7A7X PROVISIONING_PROFILE_SPECIFIER=`. Carlos then pastes the key once in that build (Lineform > Connect Your AI…); Claude never enters keys.
- **Debug settings are separate from the App Store app.** Paper in the first ad-hoc build had a 42pt font; set it to New York 15pt (Reading panel) to match. The demo Notes folder had to be added again (Change, ⌘⇧G, full-screen control) and the "Local · This Mac" group collapsed; both carried over to the signed build.
- **Takes.** Take A (typing, Read, Write) from the ad-hoc build (`lf/d2`), take B (the AI part) from the signed build (`lf/d4`); same commit, same window frame (1360×840 at 76,88), so the stills match. Before an AI take, test the AI on another note: a failed request stays in that note's drawer until the note is reopened.
- **Still visible in the app, left for Carlos:** when the AI drawer opens the text moves left but the selection toolbar stays put, over "Fix it later." While a suggestion is under review, the quote bar is not drawn and the quote line shifts in.

### Lineform reel v1 (superseded): write, read, preview, reading themes
Same capture method with no AI. Beats: type a line → Read → Preview → Aa panel → Paper → Quiet → Dyslexia → Paper → close (14s). Replaced at Carlos's request (above).

### Surface Camera reel v2 (superseded): creative controls, rejected lines
Recorded on the street photo, lines rejected as above. Its fingers were mis-scaled (see v3).

### Surface Camera reel v1 (superseded, kept for the method)
`src/Surface.tsx` now holds v2; v1 used `public/surface/raw.mp4`.
- `src/Surface.tsx`, 1376×722 (the Surface tile height), 30fps, 15.7s. Source `public/surface/raw.mp4` = `surface-2-cfr.mp4` (600×1304). Phone screen 280 wide.
- Timeline of the capture (seconds, CFR copy), found with a 1fps sheet then 0.25s strips:
  - 0–5.6 film menu open in color; **Selenium tapped at 5.6**, black and white from 5.75.
  - ~17.4 **Radian tapped** (view goes color, menu reopens with Radian checked at 18).
  - 23–31 paywall: **never use**. 48–51 home screen: cut. 52–66 trial "N/5" pill on the viewfinder: cut.
  - 33.5–36 clean viewfinder. 66.6–70 review screen (clean). 71–88 editor, exposure dial.
- Beats:

| Frames | Source | Tap (capture px) | Text |
|---|---|---|---|
| 0–120 | 3.5–9.5s at 1.5x | Selenium row (130,181) at frame 41 | "Pick a film stock." |
| 120–200 | 16.5–20.5s at 1.5x | Radian row (130,631) at frame 16 of the beat | "Each one has its own look." |
| 200–260 | 33.5–35.5s | shutter (454,1060) at frame 40, then a drawn white flash | "Shoot, then review the frame." |
| 260–350 | 66.6–69.6s | — | (same) |
| 350–470 | 74–82s at 2x | — | "Fine-tune the exposure." |

- The shutter moment is faked (tap + flash in code) because every real shutter press in the capture shows the trial pill.
- Verify taps by pulling frames just before and after each tap and checking the dot sits on the row and the screen changes after it.
- Web encode 151KB. Installed as `images/surface/surface-home.mp4`; on the homepage it is one video at `aspect-ratio: 1376/722` (`.media--reel-surface`), replacing the four-phone grid.

### Homepage pass, 2026-12-03 (Carlos's review)
- Order: AdaptiveShop, DDS, Surface Camera, Lineform, Agent Ring, Control, RankBee, Eloquii, LoCA, American Apparel.
- Content column max width 1096px (top bar too): reels are encoded 1032 wide, so they now show at their own size instead of being stretched soft.
- Hero: the highlighted "Since 2021…" line uses the same type as the two lines around it (18/24, 500). The review note's headline gets the same green marker.
- **American Apparel wall:** posters now keep their own proportions (a fixed 1:1.414 box with `objectFit: cover` cut off "Photo Booth", "Coming Soon" and similar). CRF 32, 640KB.
- **RankBee cursor:** moves now take about 14 + distance/110 frames (LoCA's pace), land 6 frames before each click and hold. Before, each move stretched across the whole gap between clicks. CRF 28, 295KB.
- **More-work previews:** all 1200×750 JPGs in `images/extra/*-preview.jpg`, plain page captures with no browser frame or backdrop. Live sites (Luz, APDI, Mood Atlas, Photography) are agent-browser viewport screenshots at 1440×900. Frank is cropped from the page area of `images/frank/frank-1.jpg` (`crop=1508:943:447:314`), because running Frank means `frank start`, which installs Claude Code hooks. Kikoff has no live site: `detail-kikoff-6.jpg` cropped to 16:10. Pulsar (added 2026-12-10) is the exception to "no backdrop": its README screenshot (`pulsar/docs/screenshot.png`, 1532×384, a short wide window) is scaled to 1040 wide and centered on #F2F2F2 with ffmpeg, since a 16:10 crop of it would show only a few words.

### Eloquii sources (2026-12-04)

- Carlos supplied higher-res Eloquii originals on 2026-12-04. A full copy is kept in `tools/portfolio-assets/eloquii-page/source-2026-12-04/` (banner comps, store photos, two iOS app screens, two out-of-home ads) so they don't depend on his Desktop.
- `banner/( 1200x ).png` and `( 1200x )-1.png` are the everyday and takeover desktop homepage comps at 1800 wide. The pink "Version !" label at top left is painted out. The everyday comp had placeholder copy "Fall Tktkt Collection" under the side image; `( 1200x ) Fall Collection.png` is a copy with "Tktkt" cut out and the words "Fall" and "Collection" moved together and re-centered over SEE MORE (the font isn't installed, so the original glyphs were reused). `banner/( 992px ) - CTAs Zones*.png` are the takeover comps with two, three and four shop links. The `( 320px ) Mobile Take Over` files have a gray placeholder where the photo goes, so they aren't used.
- Page tiles made from them are in `eloquii-page/tiles/`, saved at 2× display width. The homepage pair and shop-links row are separate framed tiles in Paper, not one composite image.
- The "Stores and advertising" section (store photos plus a billboard and a metro station ad) and the two extra iOS app screens were added as a mock-up for Carlos to judge.
