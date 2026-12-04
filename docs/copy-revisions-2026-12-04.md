# Project page copy revisions (Carlos's walk-through, 2026-12-04)

Drafts to apply in Paper (Project – * artboards), then re-export and rebuild with
`tools/portfolio-assets/build-project-pages.py`. Not applied yet: Paper Desktop wasn't running.

## AdaptiveShop

Feature names from adaptiveshop.ai/pricing ("drop ship" = POD integration; "offline store" = in-person sales mode).
Dropped: security, legal pages, MFA, tests, the $30/month running cost (Stripe handles payments, refunds and payment security).

- **The premise:** A shop anyone can start without plugins or add-ons, with what a small seller needs already built in, for far less than the big platforms.
- **The reality:** About six months, on and off, one person, and an MVP I'm still refining.
- **How it went:**
  - Most store builders hand a first-time seller a pile of decisions, then an app store to fill the gaps. I wanted the opposite: a simple shop with the essentials built in, at a price well below the big platforms.
  - I built it myself with Claude Code. I started with the storefronts, the part shoppers see, because knowing the output first told me what everything behind it had to connect to. Then I worked backwards to what a seller needs: sign-in, products and inventory tracking, promo codes and automatic discounts, email capture, in-person sales, and print-on-demand integration. Payments and refunds run on Stripe, which I chose for its security.
  - It's live at adaptiveshop.ai, with plans from $7.99 a month.
- **Section heading** "A shop that looks good on day one" → **Simple to start, no plugins needed**

## DDS

Notes: the mandate was the team's, not Carlos's. The reality is the environment, not the security level.
The work spanned several security environments. Project teams varied (usually product, design, engineering; sometimes more or fewer).
Travel was overseas and in the US. Write out Defense Digital Service and CDAO at least once.

- **The premise:** DDS's mandate: bring private-sector product design and engineering into the Department of Defense.
- **The reality:** Building software in an organization built around hardware: limited tools, policy that had to change before people could get the software they needed, and careers tied to programs, so pointing out what could be better often met pushback.
- **How it went:**
  - The Defense Digital Service (DDS), part of the DoD's Chief Digital and Artificial Intelligence Office (CDAO), brought engineers, designers and product people from the private sector into the Department of Defense. I spent nearly four years there as a lead designer on AI, cyber, operational tooling and digital infrastructure. Every project had its own team, usually a product manager, a designer and an engineer, sometimes more or fewer.
  - Discovery meant going where the work happened. I traveled to military bases in the US and overseas to see how people worked, then wrote the 20 to 40 page reports that went to the leaders who brought us in, some as lead author. When a project went ahead, we built an MVP and helped the partner take it over.
  - I also led the design guild, the link between our designers and the DDS director. The work spanned several security environments, and DDS shut down in October 2025. Most of what I did can't be shown, so this page is the public part.
- **Type** (meta row): **Government**. Never label the work by security level anywhere; say the work spans secure or confidential systems.

## Surface Camera

Notes: not built in a month (July was the first big push; it has shipped steadily since, and the capture controls were redone in December 2026). No commit or test counts, anywhere. "How it went" should be a story, not a feature list.

- **The premise:** (keep) A camera that shows the film look in the viewfinder, before you take the photo.
- **The reality:** Since July, a steady run of releases, and I'm still refining it: in December I redid the camera's controls.
- **How it went:**
  - I wanted the film look to be the photograph, not a filter laid over one. So you choose the film before the shutter, it's locked to the photo, and edits afterwards adjust the picture rather than restyle it.
  - The first looks were close but invented. I rebuilt them from the film makers' own published response curves for each stock, then tuned them by eye until they held up on real photos.
  - The surface of the photo is the point: blur you place and set by hand, and light leaks you can randomize until one lands. Since launch I've kept going: a faster start, alternate app icons, and in December a redesign of the capture controls into two rows.
  - No accounts, ads or tracking, and it's on the App Store in eight languages.

### Image changes (need new Simulator captures)
- **Top three:** the same scene and profile with the light leak at 0%, 50% and 100%. (Now: two at 60% that look different, and a black-and-white shot between them.)
- **In the camera:**
  - Slow shutter: the photo with a little slow-shutter motion behind it, and the progress line partway around the shutter button.
  - Replace the two Randomizer shots (they repeat the top images) with three blur shots, each a different blur.
  - Keep the profiles menu and the blur-placement shot.
- **In the editor:** second image changes from Whites to Saturation turned down, so the color photo visibly becomes black and white.
- **App icons:** text no longer wraps (done: removed the 680px cap in `build-project-pages.py` and the page).

## Lineform

Notes: not "a week" (reads as vibe-coded). Mac app since May 2026, iPhone app this fall, refined steadily since (git: May–Dec). Built for himself, not for the Reddit readers. Apple Books themes are because it's a reader first (familiar Apple patterns reinforce usability), not for dyslexia. The focus never shifted to AI-written Markdown; that's a small part. Drop the "controls made for dyslexic readers…" line. Images are fine.

- **The premise:** (keep) A Mac and iPhone app for reading and editing Markdown that feels fast and calm, and leaves files where they are.
- **The reality:** Months of steady work since May, and still going: the Mac app first, then the iPhone app this fall, refined release after release.
- **How it went:**
  - I wasn't happy with TextEdit and wanted a Markdown app that felt fast and easy to use, so I built one for myself: a reader first, then an editor. Lineform opens ordinary .md and .txt files and leaves them in Finder, iCloud Drive or Git. There is no account, no upload and no analytics.
  - Because it's a reader first, the reading view borrows from Apple Books, its themes and its calm page. Patterns people already know from Apple's own apps make a new one feel familiar and easy to trust. A Reddit thread from dyslexic readers about fonts and editor friction also shaped the reading controls: Atkinson Hyperlegible and OpenDyslexic, a reading ruler, line focus and spacing.
  - Then came the iPhone app, and I've kept refining both since. There's a small AI feature now, but the focus has always been reading and writing.

## Control

Notes: premise is right. No commit counts. The reality is how limited small models are (quantized by hobbyists to fit on phones, rarely updated, knowledge often from 2023–24). Why: learning on-device AI, privacy concerns. Avatars still ship (three cosmetic ones in Appearance, per FAQView.swift); what was cut is voice-reactive avatars. OCR exists for images (FileProcessingService.swift), but PDFs and summarizing uploads stayed hard. llama.cpp was chosen as the most stable route, which limited which models could run. 24-hour reset because saving history and recall slowed performance; it also helps privacy.

- **The premise:** (keep) An AI app that runs open-source models on the phone itself. No account, no server, nothing sent anywhere.
- **The reality:** Small models can do far less than I hoped. Many are quantized by hobbyists to fit on a phone, they're rarely updated, and their knowledge often stops in 2023 or 2024.
- **How it went:**
  - I wanted to learn about on-device AI firsthand. Privacy is going to matter more as people worry about where their information goes, and a model on the phone keeps it there. Most AI apps needed an account and sent conversations to a server, and none were simple, free and fully on the phone.
  - It started bigger: speech input, avatars that reacted to your voice, and reading whole PDFs. Speech-to-text was unreliable at small model sizes, and reactive avatars took processing the phone needed for the model, so the avatars became a cosmetic choice. Summarizing PDFs and uploads stayed hard; text from images comes through on-device OCR.
  - Underneath is a bridge to llama.cpp, the most stable way I found to run models on iPhone, though it limits which models can run. Gemma 3 and Qwen3 handle conversation well; deep reasoning and long context break down fast. Saved history and recall slowed the app, so conversations reset within 24 hours, which also helps privacy. The source is public, so the privacy claim can be checked.

### Image change (needs a Simulator capture)
- **Control units and colors, second image:** replace Whopper (too close to the third, the circle line) with **Mycroft**, with the appearance color set to **#6E5DF5** in Settings → Appearance, so the color change is visible and ties to the first image.

## RankBee

Notes: rankings still matter; AI answers draw on the same articles and search results, so it's a different approach, not a replacement. Be sensitive about the team: no "now it's the founder and me", no "profitable / works well enough to keep pushing". Carlos is a part-time design advisor. Early on: Figma back-and-forth, ideas shown and discussed, not yet in front of users. The images are attribute analysis (keyword-like) and competitor analysis (coverage %). The chat image is RankBee AI: asking questions and getting overviews instead of digging in yourself (keep the image, fix the heading). Billing is for agencies billing *their* clients (credits and spend per client), not RankBee billing its customers.

- **The premise:** AI assistants are a new way people search. Rankings still matter, since the models draw on the same articles and search results, but how a brand shows up in an AI answer needs its own approach.
- **The reality:** (keep) There was never data to go on. We tried things quickly and kept what held up.
- **How it went:**
  - I started with RankBee in 2024, when it was a small, angel-backed team in London. I advise on design part-time, alongside the founder.
  - Early on we worked in Figma: I'd try ideas, show them, and we'd talk them through, before they went in front of users. Now that AI does more of the building, it's mostly talking ideas through every so often.
  - The hard part was making dense information make sense: prompts, keywords and attributes, how a brand comes across in several AI models, and how it compares with competitors. Then giving people the tools to write content that means something for their own goals. These screens are the latest iteration.
- **Section headings:**
  - "Coverage and competitors" → **Attributes and competitors** (attribute analysis, and competitor coverage)
  - "What to do about it" → **Recommendations, and asking RankBee AI** (keep both images)
  - "One bill, a limit for each client" → **Credits and spend for each client** (an agency sets credits and spend for each of its own clients and bills each one separately)

## LoCA

Notes: premise line is right, but LoCA is multi-sided: buyers (support local artists, buy in non-traditional spaces), artists (galleries are closed; LoCA sets up approved spaces for shows and sales, plus a place on LoCA's store; artists keep the majority, about 70/30 per Carlos, not stated as a number until confirmed; tools, community, artist talks), spaces (free plan brings artists and visitors in; a managed plan where LoCA curates higher-end art and runs everything). "Three people had to say yes" is confusing: replace. Story: started with the easiest way to sell art in a room (QR codes); limited engineering for years, so the live site is weak; the new site is much better because AI lets the team build more, and there are real engineers now. Seattle-based; footholds in Chicago and Portland (Austin/DC only possible, leave out). Carlos also did the brand (logo, social style), posters and flyers, and how the sides communicate (invites, automation). The rest of the page is right.

- **The premise:** See a piece you like in a coffee shop, scan its code, and buy it right off the wall. Behind that, three sides: buyers find local art, artists show and sell outside the gallery system, and spaces get art on their walls and people through the door.
- **The reality:** For years we built a three-sided marketplace with very little engineering, so the product lagged behind the idea.
- **How it went:**
  - Buying art can be intimidating, and the gallery system is hard for artists to get into. LoCA connects artists with approved spaces, like coffee shops, where they can hang a show and sell, with a place on LoCA's own store as well. Artists keep most of each sale and get tools and community, like artist talks. Spaces can join free to bring in artists and visitors, or choose a plan where LoCA curates and manages everything.
  - I've worked with LoCA since 2020 as a design advisor. We started with the simplest way to sell art in a room: a QR code on each piece that links to its listing. I designed the purchase flow and onboarding, how the three sides talk to each other (invites and automated messages), and the brand: the logo, the look on social, posters and flyers.
  - For years the engineering was thin, and the live site shows its age. The new site shown here is far better, because AI lets us build more ourselves and there are now real engineers on the team. LoCA is based in Seattle and growing slowly, with footholds in Chicago and Portland.

## American Apparel

Notes: "we made the print for them" sounds weird; they were the in-house design team and designed everything. Otherwise fine.

- **Body, first paragraph:** For four years I was a graphic designer on American Apparel's small in-house team. At its height the company had more than 280 stores in 20 countries, and we designed everything they needed: posters, flyers, catalogs, packaging, in-store signs and advertising.
- **Subtitle** (also the homepage/meta/"Next" link text): "Print for stores worldwide" → **In-house design for stores worldwide**? (to confirm)

## Frank

Notes: premise and reality are right. Story: lots of localhost work, needed a better way to share. Share = enter the address, click, it uploads to Vercel; recent shares list on the right of the home screen, the inputs on the left; visitors see the page and comment; links have an expiry and can be deleted. PDFs and images were an extra; it's about sharing websites. It grew too big: the canvas (notes, flow charts AI could read) is rarely used now that Paper and Figma's MCP do it better. The rest is right.

- **The premise / The reality:** keep.
- **How it went:**
  - I was building a lot on localhost and wanted a better way to share it. In Frank you enter the address and click, and the page goes up on Vercel with an expiry date; you can take it down anytime. People open the link, look around and leave comments on the page. PDFs and images work too, but sharing websites is the point.
  - Each comment gets approved or dismissed, and a project brief tells the AI what you're trying to build, not just a list of notes. Feedback goes to Claude or Cursor over MCP, as a prompt on the clipboard, or as an export. Everything stays in ~/.frank on your machine: no accounts, no telemetry, and Frank makes no AI calls of its own.
  - Then it grew, honestly too much. I added a canvas for notes and flow charts that AI could read, but Paper and Figma's MCP now do that better, so I rarely use it.
- **Images:** the canvas sections stay (they show what was built), unless Carlos wants them cut back given the note above.

## Kikoff

Notes: "builds credit through small purchases" was true then; not sure it still is (use past tense). He didn't lead discovery: the team shared it evenly. Weekly rhythm: several interviews a week, synthesis at week's end, prototypes reworked for the next week, hypotheses refined until the MVP direction felt right. Prototypes started wide, narrowed to three, then to one; the three were mostly the same thing (largely AI-driven, quizzes etc.) positioned three ways, and the positioning changed each one's approach. Images are right.

- **The premise:** At the time, Kikoff built credit through small digital purchases. The store behind them should be worth buying from.
- **The reality:** (keep) 40% of new users dropped off at the store. They found the ebooks boring and had no time to read.
- **How it went:**
  - Kikoff let people build credit through low-cost purchases that counted as recurring payments. The ebook store existed mostly to make that work. I was one of two designers; we each owned different concepts and compared them together.
  - Discovery was a shared effort. Each week we ran several user interviews, synthesized what we heard at the end of the week, and reworked the prototypes to put in front of people the next week, refining our hypotheses until we trusted a direction for an MVP. People wanted answers that applied to them, not general knowledge, and a sense of progress reading didn't give them.
  - We started wide and narrowed to three directions: a conversational guide, quizzes, and modular content. By then they were close to the same thing, mostly AI-driven, positioned three different ways, and each positioning changed the approach. We narrowed to one that combined the guide with quizzes and multi-format modules. The project was paused before shipping because of payment infrastructure. The Kikoff Store has since grown from ebooks into e-courses.
