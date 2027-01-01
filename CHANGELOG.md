# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versi mengikuti [SemVer](https://semver.org/).
Setiap tugas yang selesai menambahkan entri di bagian **Unreleased**. Saat sebuah fase ditutup, entrinya dipindah ke rilis bertanggal (`AGENTS.md` §2a).

## [Unreleased]

### Added

- Two journal articles: food component detection for the free nutritious meals programme (JITR, Vol. 31, No. 3) and the design and evaluation of Decklify (Buletin Poltanesa, Vol. 27, No. 2). They show on About, the CVs, the Portfolio PDF, and in the assistant; the Decklify case study links its article (T23.0).
- One-colour marks for LinkedIn, Instagram, GitHub, Medium, Google Scholar, ResearchGate, and email, beside their names in the contact section and the footer. In the footer they replace the "+" (T23.3, #44).

### Changed

- Decklify figures follow the published article: break-even at nine packages a month at the list price, and a load test limit of 150 simultaneous jobs instead of "200 generations with zero errors" (T23.0, D88).
- The AI/ML Engineer CV mentions three published journal articles. A few CV bullets are shorter, with the same facts, so the general CV stays within two pages (T23.0).

### Fixed

- A click on the toggle between EN and ID now switches the language, in the footer and in the menu; before, only the letters worked (T23.2).
- The scheduled deploy builds the site again every time. It reused the cached build while the commit was the same, so the year stayed at 2026 and the GitHub projects and expired certificates were only refreshed by a new commit (T23.4, #45).
- On Indonesian pages the chat button no longer covers part of the "ID" link of the language switch (T23.3).

### Removed

- The Google Scholar link at the end of the publications on the CVs; it stays in the contact section and the footer (T23.1).

## [2.4.0] - 2026-12-25

AI drafts now arrive with their pictures, and the site was tested in Firefox and WebKit, the engine of Safari.

### Added

- An AI case study draft includes `visuals.yaml` and its three pictures, so the pull request can be merged without manual work. Numbers and names in them must be in the README (T20.5, ADR 0028).
- The e2e suite runs in Firefox and in WebKit, desktop and iPhone size, with `E2E_ALL_BROWSERS=1` (T20.4).

### Fixed

- Safari lost a tap on a link or button while its label was still scrambling (T20.4).

## [2.3.0] - 2026-12-25

The scroll now behaves like lamalama.com: the info bar and the hero picture stay put on the screen, and the intro is short and smooth.

### Added

- Logos of Green Leadership Indonesia, GDG on Campus, Coding Camp powered by DBS Foundation, LePKom, Google, and Google Student Ambassador, in one colour, from files supplied by the owner (T22.4).
- An experience can name a `program`; its logo then stands for that role on About and joins the marquee (T22.4).

### Changed

- The bar with the location and the Jakarta clock stays at the foot of the screen. It shows on the first screen and at the end of every page, and leaves in between: the line shrinks and the text scrambles away (T22.1, ADR 0027).
- The hero picture fills the whole screen, does not move with the page, and dissolves along the edge of the hero (T22.2).
- The intro counts up smoothly and reaches 100% in about 2 seconds instead of 4; the whole intro takes about 3.3 seconds instead of 6 (T22.3).
- On desktop, the contact section and the footer fill the last screen of the home page (T22.6).
- Scripts that every page needs are one file, so pages load less JavaScript (T22.1).

### Removed

- The "Pause scrolling" button of the marquee; the pause button of the hero stops the marquee, too (T22.5).
- The replaced design prototypes in `docs/design/`; they are still in the tag `v2.2.0` (T22.7).

## [2.2.0] - 2026-12-25

Closer to lamalama.com: a longer intro, a halftone that moves, dots that follow the pointer, and more pictures and logos.

### Added

- The home hero fills the first screen with halftone dots and dissolves from below on scroll; "What I do" has a faint halftone picture that stays still behind the text (T21.2, T21.3).
- Pictures appear in steps: a grey box, then dots, then the full picture (T21.4).
- Logos of XLSMART, IDCamp, Universitas Gunadarma, Mitra Teknologi Gemilang, and Decklify in one colour, in the marquee and on About; other organisations stay as text (T21.6, T21.7).
- The halftone picture moves all the time: it drifts and zooms slowly, leans away from the pointer, and a wave of light runs across it. The pause button stops it (T21.11).
- Halftone dots light up behind the pointer on every page and die out within a second or two; not on touch screens or with reduced motion (T21.12).
- About opens with a full-screen living halftone and a large title in the middle, and shows a strip of project pictures under the summary (T21.13).
- About has a pixel icon for each section (T21.8).
- The CV and Portfolio cards preview the first page of their PDF on hover and keyboard focus; a page with a phone number never becomes an image (T21.9).
- Journey rows have a picture or an icon, including a screenshot of the Decklify home page (T21.10).

### Changed

- The intro loader takes about 6 seconds instead of at most 2.5: the count climbs in steps, holds at 100%, and the logo builds up square by square. It still shows once per session and any key or click skips it (T21.1, ADR 0026).
- The hero picture changes every 3 seconds instead of 5 (T21.11).
- The "I take…" intro and the Kind words quotes start flush left (T21.5).
- The case study of this site and the server status no longer say where the site is hosted (T20.1).

### Removed

- Unused components and the old sorting-line helper (T20.3).

### Fixed

- The info bar no longer covers the hero text on short screens, and the panel no longer covers the tagline there (T21.Z).
- Leukemia case study: the app runs a MobileNetV2 + CBAM model, separate from the three compared models; the diagram shows it too (T20.1).

## [2.1.0] - 2026-12-24

Closer to lamalama.com: motion, a halftone hero, and pictures for every case study.

### Added
- Home page in the v2.1 style: an indented intro, project rows that open in place with their pictures and a link to the case study, and a new "What I do" section with links to the matching project filter (T19.6, D63).
- The "AI & ML" chip opens all projects, because no single project category covers it (T19.6).
- A floating filter and search bar on the Projects page (T19.7).
- Case studies start with a "Back to work" link and a large title, and show their pictures in two columns (T19.8).
- About opens with a halftone portrait; experience, education, and awards are rows with drawn lines (T19.9).
- A test keeps the JavaScript of every page within its budget: 30 KB gzip on the home page, 20 KB elsewhere (T19.11).
- Pictures for every case study: a cover, a diagram, and a result with alt text in English and Indonesian; a test checks each number against its case study (T17.3).
- The Portfolio PDF shows the cover and result picture of every project (T17.4).
- An intro loader, once per session, at most 2.5 seconds, and skipped by any key or click; pages change with a pixel dither (T19.3).
- A new navigation pill whose icon and label follow the section, a menu that extends it, a cursor label, and an info bar that closes the first screen (T19.4).
- The home hero is a halftone portrait that alternates with two project pictures, reacts to the pointer, and can be paused; a still picture shows without JavaScript or with reduced motion (T19.5).
- A new logo: an H stacked on an M in an 8×8 pixel grid, with matching browser and home screen icons (the old green and gold ones are gone) and social preview cards (T19.1b, D59).
- A profile photo that fits the site: the same photo on a cream background in charcoal and cream, on the website only; the PDFs keep the original (#43, D61).
- `bun run visuals` draws the three pictures of a case study (cover, diagram, result) from a `visuals.yaml` whose numbers must name their source; first two sets: Aksara Jawa YOLO and BCA Stock LSTM (T17.2).
- Motion core (`src/lib/motion/`): line and fade reveals, drawn lines, mono text scramble, media fade-in, and Lenis smooth scrolling for mouse users; everything stays readable without JavaScript and still under reduced motion. New `Button` and `MediaFrame` components and a link variant of `Chip` (T19.2).

### Changed
- The side panel no longer groups everything under "Downloads": Get in touch, This is me, Download CV, Portfolio PDF, Ask Harry, and Leave a message are separate cards (T19.4).
- New v2.1 look: warmer charcoal and cream, a 12/6-column page grid, a calmer type scale (72 px hero title instead of 176 px, 20 px project names), Host Grotesk for all text, Sometype Mono for labels, and red only on the clock dot; the PDFs are unchanged (T19.1).
- Statistics, the message pages, CVs by role, and 404 follow the v2.1 style; their buttons are the shared `Button` (T19.9).
- The case study of this site describes its own motion modules instead of the removed 3D scenes.
- The statistics beacon no longer pulls Zod into every page: about 24 KB gzip less JavaScript on all pages except Statistics (T19.2).

### Fixed
- The side panel no longer covers the text while reading: past the first screen of the home page, and on every other page, its cards fold into "Get in touch" and open on hover or keyboard focus (T19.10).
- Sticky bars no longer hide a focused project row, long links and page names no longer widen the Statistics and message review pages on phones, and the page behind the open menu stays still (T19.11).
- The project search box stays on screen when nothing matches, and the picture strips swipe on phones and are no longer cut at 1024 px (T19.10).
- Blurred bars and overlays also work in Safari 16 and 17, and the menu stays closed in browsers without the Popover API (T19.11).
- The Portfolio PDF cut off most of the Decklify case study, including its results; long case studies now continue on a second page (T17.4).

## [2.0.0] - 2026-12-20

Version 2: a new look inspired by lamalama.com, case study images, and no 3D.

### Removed
- The 3D room, `three`, and its inline CSP hash; the home page no longer ships about 158 KB of 3D JavaScript (T18.7, D44).

### Added
- v2 home page: dot-field hero with an aksara detection box, About with stats, selected work rows, an organizations marquee, journey rows, kind words, and a contact section (T18.3).
- v2 social preview cards (T18.5).
- v2 frame: a fixed navigation pill with section labels and a menu, a top-right panel (Get in touch, downloads, Ask Harry, Leave a message), and an info-bar footer with a live Jakarta clock (T18.2).
- v2 Projects: rows with filter chips and an underline search, and a new case study layout with a facts list, a captioned gallery, and a link to the next project (T18.4).
- v2 look for About, Statistics, CV, the message pages, and 404 (T18.5).
- v2 foundation: charcoal/cream tokens with a signal-red accent, Host Grotesk display face (self-hosted), type scale, `Label` and `Chip` components; the site is dark by default for everyone and no longer follows the OS theme (T18.1).
- Case study images: up to three per project (cover, diagram, result) in the frontmatter and the browser editor; the cover opens the case study page, the other two follow the text, and the Projects cards show a thumbnail. The Reclaimyt and Dompet Juara pictures moved from the text into this field, so the Portfolio PDF shows no Reclaimyt pictures until T17.4 adds images to it (T17.1).
- Google Scholar and ResearchGate profiles in the contact section, footer, and structured data; the CVs link Google Scholar (T17.0e, #36).
- Current role: AI Product Intern at XLSMART (since 2026-11), on the About page and every CV (T17.0f).

### Changed
- The XLSMART role uses the company's legal name, PT XLSMART Telecom Sejahtera Tbk, and three clearer highlights written from the same facts (T17.0g, #38).
- Green Leadership Indonesia is hidden from the CVs (still on the website) so the general Indonesian CV stays at two pages (T17.0f).
- Deployment moved to `decklify-server`, a shared Docker host: separate compose project `harry-portfolio` in `/opt/portfolio`, web on `127.0.0.1:8082`, its own Cloudflare Tunnel as a container (`compose.override.yml`, server-only). No code change; `docs/07` and `docs/10` updated (D37).
- Housekeeping: the finished task lists of Phases 0–16 and older session logs moved from `PROGRESS.md` to `docs/progress-archive.md` (442 → ±190 lines); the 14 merged `drafts/case-study-*` branches were deleted from GitHub.
- The number format test parses YAML with `js-yaml`, the parser the site uses, instead of the unlisted `yaml` package.

### Fixed
- Every scheduled deploy failed since December: an end-to-end test still expected the Alibaba Cloud certificate, which expired in 2026-11 and is hidden by design. The test now checks a certificate valid until 2029 and that both expired ones stay hidden.

## [1.7.3] - 2026-11-09

### Fixed
- The JSCE article's DOI does not resolve yet (doi.org answers "not found"), so every link to the paper (About, CVs, the Javanese script case study) now opens the journal's article page; the DOI is still written out, and clicking it opens that page too. A publication's `url` now takes precedence over its DOI (T17.0d).

### Changed
- CVs list a publication without its author names, at the owner's request (T17.0d).

## [1.7.2] - 2026-11-09

Academic credentials: a publications section, the BNSP certification, and the scientific paper.

### Added
- Publications: `content/publications.yaml` (title, authors, venue, date, status, DOI, related case study), editable in Pages CMS, shown on About, in the general CV and all seven CVs by role, on the profile page of the portfolio PDF, and in the assistant's knowledge. First entry: the thesis article in the Journal of System and Computer Engineering (JSCE), Vol. 7, No. 4, October 2026, DOI 10.61628/jsce.v7i4.2904, also linked from the Javanese script case study (T17.0b).
- BNSP certification "Associate Data Scientist (Ilmuwan Data Madya)", valid July 2026 to July 2029, with its certificate number; mentioned in the AI/ML Engineer and Data Scientist CV summaries (T17.0c).
- The scientific paper (Penulisan Ilmiah, 2025) on a RAG academic chatbot under Education and in the Chatbot RAG case study; CVs note "Transcript and diploma available on request" next to the GPA (T17.0c).

### Changed
- The general CV stays within two pages: the thesis and scientific paper lines are shorter, two awards already stated under Education and Training are left off the CV (still on the website), a long CV entry may continue on the next page between bullets, and the contact line shows the site's domain (T17.0c).

### Fixed
- The number-format check (D16) no longer reads a DOI inside a link as a decimal number (T17.0b).

## [1.7.1] - 2026-11-09

Hotfix: the site deploys again, so the 14 case studies merged since 2026-11-04 go live.

### Fixed
- Every deploy since 2026-11-04 stopped at the assistant's knowledge step: the 14 new case studies pushed the compact knowledge for the backup provider (Groq) to about 5,100 tokens, over its 5,000 budget. Case studies that are not featured now appear there as a short line (title, year, tags) instead of their full summary; the full knowledge keeps every summary, and the budget is unchanged (ADR 0024, T17.0).

## [1.7.0] - 2026-10-30

Phase 16: fixes and content on the way to version 2.

### Added
- A **Permintaan / update** issue form on GitHub for the owner's requests (also from the GitHub app on a phone); agents triage every `inbox` issue into a planned task or a question first (`AGENTS.md` §2b) (T16.3).
- CVs by role now have a **Selected projects** section with two or three case studies that back the role's skills (AI/ML Engineer, Data Scientist, Data Engineer, Data Analyst, Product Manager), chosen in `content/cv-variants.yaml` (T16.5).

### Changed
- Kind words pull requests are prepared by an AI editor: it detects the language a message is written in (not the form page's language), tidies typos in the role and relationship, translates the message, suggests fixes without applying them, and flags spam, profanity, personal data, prompt injection, or off-topic text in a table for the owner. If the AI fails, the message still arrives, marked for a manual check (T16.4, ADR 0023).
- Every CV was reviewed against what recruiters look for in each role (`docs/cv-evaluation.md`): each role's summary now opens with the role and its main tools, claims match their sources, and the Decklify entry has one idea per line with the team and the PIMNAS finals first (T16.5).
- Decklify, told in full from the PKM-K reports and with Harry's actual role: he designed the system, ran the evaluation and the self-hosted server, and handled the business, finance, and legal work, while the team's CTO wrote the code. New facts: live since 27 August 2026, a load test of 200 concurrent generations with zero errors, 45 paid transactions in October 2026 (mostly with launch vouchers), an IDR 8,125,000 grant fully spent and reported, copyrights, a business license, and a trademark filing. Older claims now match the reports (8.39 is the ease-of-use score, the +45 NPS comes from a 38-respondent survey). The PKM-K award is now **Finalist, PIMNAS 2026** (T16.2).
- The "Ask Harry" assistant's knowledge keeps case study bodies in English only (it still answers in Indonesian) with a 30,000-token budget, and its compact version for the backup model is leaner, so new case studies no longer stop the build (T16.2, ADR 0022).

### Fixed
- In every CV PDF, a hyphen after a number ("F1-score", "5-person") was copied out as a minus sign, so applicant tracking systems could miss those keywords (T16.5).

## [1.6.1] - 2026-10-30

Hotfix: the site deploys again, so the first Kind words message and seven new case studies go live. (The 1.6.1 deploy itself then stopped at the assistant's knowledge budget; these changes went live with the first change of 1.7.0, T16.2.)

### Fixed
- Deploys had failed since 2026-10-26: a unit test read the real `content/messages.yaml` and assumed its list was empty, so the first published message broke it. The test now keeps only the file's header comments, and checks the same thing (T16.1).
- The first Kind words message had Indonesian text in its English version, because the form records the language of the page it was sent from, not the language it was written in. The entry now has a proper English translation and a tidied role and relationship; the message itself is the writer's own words. Detecting the written language is planned for the AI editor (T16.4) (T16.1).

## [1.6.0] - 2026-10-13

Phase 14: the home page as a full-screen 3D room with a moving camera, as in the approved preview.

### Added
- A seventh CV by role, **Data Scientist** (EN/ID PDF on `/cv/`), built from existing content: modeling and research results first, then the data and AI skill groups.

### Changed
- Polish for the full-screen room: on phones and tablets the headings' font is preloaded, so nothing shifts when it arrives (the hero name used to rewrap); room panels are a little more opaque (92%) and the detected project's tint lighter, so every text keeps 4.5:1 whatever 3D is behind it; the 3D JavaScript budget (180 KB gzip, now about 158 KB) is checked by a test; the room is built one part at a time with the images decoded off the main thread, so it no longer blocks the page for long. Lighthouse on phones: 99 performance without 3D, 90–91 with the room running on a GPU, 100 for the rest (T14.5).
- The homelab laptop's screen now shows the home page in small with live numbers: the role line, the name, the CV button, the photo, and "Online · Visitors in the last 30 days: N" from the site's own public status and statistics (left out when the server does not answer; nothing new is stored). The Kind words notes are taped to a wall, and the laptop's caption sits under the contact links (T14.4).
- The sorting line's bins stand behind the belt and its pushers in front, as in the preview; whichever project the line's camera detects is marked in the selected projects above it, with a log line "Title → Field" (T14.3).
- The hero prints hang from clothespins on a clothesline, and the same line becomes the journey thread: one thread from the hero down to the projects. The room opens dim; the lamp above the prints flickers on, then the face and the Javanese sheet are detected (once, at the top of the page; with reduced motion the lamp is simply on). The prints are larger, like the preview, with paper fibers and soft contact shadows, and the light follows the cursor a little (T14.2).
- The home page's 3D is now one room with a moving camera, like the approved preview: the hero prints and the journey thread hang on a wall, the sorting line, the Kind words notes, and the homelab laptop stand on the floor, and the camera travels from one to the next as you scroll, beside the copy on wide screens and above it on phones. The light follows the camera, and the walls shift from jade to indigo with it. The journey becomes a tall section whose heading and milestones stay on the left while the camera follows the thread; the selected projects sit three to a row on a panel above the sorting line; the Kind words list sits beside paper notes that carry each writer's name (T14.1, ADR 0020).
- On devices that run the 3D room, the home page is laid out as full-screen rooms from the first paint: every section fills the screen without dividing lines, the copy sits on the left over a soft scrim (or on its own panel under the 3D on phones and tablets), and nothing shifts once the 3D appears. The 3D decision now runs in the page head (an inline script, allowed by hash in the CSP). Without 3D the home page keeps its plain layout (T14.0, ADR 0020).
- Kind words: the invitation to leave a message now sits under the heading, before the messages (T14.0).

### Fixed
- If the room's own script cannot load, the home page falls back to its plain layout instead of keeping the empty full-screen sections; with reduced motion, the camera cuts from room to room instead of flying; printing the home page no longer gives blank pages (T14.6).
- Journey milestones the reader has not reached yet keep their card background, so the 3D thread behind them no longer runs through the year on phones (T14.0).
- The project cards on the home page's sorting line now show their title (up to three lines, long words broken at hyphens) instead of placeholder lines, are larger, and their detection labels are never hidden behind the camera arm.

## [1.5.0] - 2026-10-10

Phase 13: the "Giok → Nila" look and the one-room 3D home page.

### Fixed
- The hero's photo caption and "Play again" button get a solid background while the 3D runs, since the journey thread passes behind them (T13.7).

### Added
- The "one room" 3D core: a single fixed canvas behind the page whose objects are anchored to the page's HTML, cast shadows on the page, re-color with the theme, render only when something changes, and turn off on devices that should not run 3D (T13.3, ADR 0019).
- Feature inventory end-to-end test: every feature the site had before the Phase 13 redesign (downloads, language and theme switches, chatbot, journey stories, kind words, contact, project search and filters, CVs by role, statistics, message form, 404, PDFs) is checked in English and Indonesian, on desktop and phone (T13.0).

### Changed
- The rest of the home page joins the room: under Selected projects, a sorting line (after the owner's Reclaimyt conveyor) carries the selected projects first, then other case studies; a camera labels each with its field and a pusher drops it into that field's bin; hover or tap a card for its title, click to open its case study. Kind words sit on paper notes taped to the wall, and beside Contact stands the homelab laptop that serves this site, its screen showing the home page. Without 3D, these bands take no space and everything stays plain HTML (T13.6).
- The journey is now a thread that leaves the hero's aksara sheet and runs through a bead beside each milestone card; a ball follows your reading position, passed milestones light up, and clicking a bead opens the same story as its card. The cards stay plain HTML in place; on phones the thread goes around the section heading and stays inside the screen (T13.5).
- The hero's photo card is now two prints: the owner's photo in front of a ruled sheet with his name in Javanese script, both with detection boxes. With 3D, they float above the page and cast shadows on it; the face is detected first, then the owner's thesis model reads the sheet syllable by syllable ("Play again" replays it). Without 3D or JavaScript, the same prints and boxes are plain HTML (T13.4).
- The home page leads with the owner's name as its title, followed by the role and city, the headline as a plain sentence, and the three highlights with their full context; selected projects are an index of rows instead of cards; the contact section shows the e-mail address large with a copy button and the profiles as plain links. Accent-colored words, the role pill, and all-caps monospace labels are gone from the site (PDFs unchanged) (T13.2).
- New colors, "Giok → Nila": every page is a softly lit room whose walls shift from jade at the top to indigo at the bottom, pale in the light theme and deep in the dark one, with a fine paper grain; the home page walks the whole gradient, About stands at the jade end, Statistics and 404 at the indigo end. The hero and contact sections now sit in the room instead of on dark green bands. Text contrast is checked at every point of the gradient. PDFs keep their original colors (T13.1, ADR 0018).

## [1.4.0] - 2026-10-09

Phase 12: the moderated kind words form.

### Added
- `kind-words.yml` workflow: every hour, each approved message is translated into the other site language by AI (checked: plain text, no contact details), added to `content/messages.yaml`, checked by the content tests, and committed to the one open pull request (branch `kind-words/queue`; merging publishes them), then deleted from the server; every day at 08:07 WIB, an issue with only the number of messages waiting (GitHub e-mails the owner), closed once all are reviewed (T12.4).
- Private review page for the owner (`/messages/review/`, EN/ID): opens the queue with the owner token (kept for the tab only), shows each message as plain text with its writer, role, relationship, time, language, and profile link, and approves or rejects it after a confirmation; kept out of search engines, robots, and the site statistics (T12.3).
- "Leave a message" page (`/messages/`, `/id/messages/`) with a form that works without JavaScript, marks each refused field, counts characters, and explains what is stored and for how long; thank-you and not-sent pages (kept out of search engines); the home page's "Kind words" now always invites visitors to the form, and the footer links to it (T12.2).
- "Kind words" message API in the stats service, closed until `MESSAGES_ADMIN_TOKEN` is set: visitors' messages wait in a private queue (its own SQLite file, never backed up, no address or e-mail stored) until the owner approves or rejects them; rejected ones are deleted at once, unreviewed ones after 90 days, approved ones once their pull request opens (30 days at most); deleted text leaves no readable copy on disk. Checks: the site's origin, honeypot, bots, 3 messages per visitor per day, at most 100 waiting, no phone number, e-mail, or web address in the text, consent required; plain form posts work without JavaScript. Caddy route `/api/messages*` (never cached, bodies up to 8 KiB) (T12.1, ADR 0017).

### Fixed
- Kind words: translations of a message without a role were all refused (found by the first live run); the check now names the failing field in the workflow log, never the text (T12.4).

## [1.3.0] - 2026-10-09

Phase 11: the "Ask Harry" chatbot.

### Added
- The "Ask Harry" chatbot is live on the site (2026-10-09): service running with its own keys and the kill switch on, corner chat built in (T11.6).
- Manual quality and safety evaluation of the assistant with the real models (`assistant-eval.yml`, 30 graded cases: facts in English and Indonesian, off-topic, personal data, prompt injection, markup); 30/30 passed on 2026-10-09 after prompt fixes (answers always JSON, numbers in the answer's language) (T11.5).
- "Ask Harry" corner chat on every page (not print pages): appears only when the assistant service is on, loads on the first click, keeps the conversation for the tab, answers as plain text with links to site pages, offers the CV and email when it cannot answer, and works as a bottom sheet on phones; the private stats report counts questions by outcome, never their text (T11.4).
- Docker image `portfolio-assistant` (built and published with every deploy), its compose service (128 MB, read-only, no volume, off until `ASSISTANT_ENABLED=true`, its own `ASSISTANT_*` keys), and the Caddy route `/api/ask*` (never cached, bodies over 8 KB refused); deployment tests cover its health check (T11.3).
- "Ask Harry" assistant service (`services/assistant`): answers questions from the site's knowledge with Gemini, or Groq as a fallback; plain-text answers whose links must exist on the site, no phone numbers, per-visitor and daily limits, a kill switch that is off by default, and nothing stored (T11.2, ADR 0014).
- Knowledge for the "Ask Harry" chatbot, built with every deploy from the public site content only (no drafts, hidden items, or phone numbers): a full English and Indonesian version for Gemini and a compact English one for Groq, with link, phone-number, and size checks that stop the build (T11.1, ADR 0014).

### Changed
- AI case study drafts are per project: a group of repositories in `content/github.yaml` gets one draft written from all its READMEs, titled and named after the group, and its members are never drafted on their own (T11.6b, ADR 0016).
- The chat's privacy notice now sits behind a small "Privacy" toggle under the question box (still one tap away, no JavaScript needed), so the panel is less crowded (T11.6).
- AI keys renamed per feature, the same everywhere (GitHub, server, compose, code): `ASSISTANT_GEMINI_API_KEY`/`ASSISTANT_GROQ_API_KEY` for the chatbot and `DRAFT_GEMINI_API_KEY`/`DRAFT_GROQ_API_KEY` for the case study drafts; the chatbot now uses Gemini 3.5 Flash Lite (500 free requests a day instead of 20), the drafts keep Gemini 3.5 Flash; provider errors name the exhausted quota (T11.5b, ADR 0015).
- The Gemini and Groq clients moved to a shared module (`src/lib/ai`) used by the AI case study drafts and the assistant; the drafts behave as before (T11.2).

## [1.2.0] - 2026-10-08

Phase 10: CVs by role.

### Added
- CVs by role (AI/ML Engineer, Data Engineer, Data Analyst, Product Manager, Project Manager, Management Trainee) in English and Indonesian: built at deploy time into `/downloads/cv/` and listed on the page `/cv/`, linked from the footer ("Resumes" / "Resume") next to the site statistics (kept out of search results); each stays within two ATS-friendly pages (T10.2, T10.3).
- CV variant model: `content/cv-variants.yaml` (role line, summary, focus, section order, skill groups per variant) and optional focus labels on highlights, with schema, CMS menu "Varian CV", and tests; variants only select and order existing content (T10.1, D10).

### Changed
- AI case study drafts run twice a day (09:41 and 21:41 WIB) because GitHub sometimes skips a scheduled run; the first daily run on 2026-10-08 never started (T8.2).
- Phase 10 close-out: README, roadmap, content guide, and SRS match the code; the main CV link on `/cv/` takes its role line from `profile.yaml` instead of a fixed UI string.

## [1.1.0] - 2026-10-08

Phase 9: personal branding and content.

### Added
- Medium profile (https://medium.com/@harrymardika) in the footer, the contact section, the portfolio PDF, and structured data; clicks are counted like the other social links.
- "Kind words" / "Kesan & pesan" on the home page: messages people left for Harry, from `content/messages.yaml` (editable in the CMS), shown only with the writer's permission and hidden while the list is empty (T9.4, D15).
- Indonesian case studies: all 11 case study bodies are translated (`content/projects/id/`), shown on `/id/` pages and in the Indonesian Portfolio PDF, editable in the CMS, with tests that keep sections and images in step with the English version; AI drafts now include the Indonesian body (T9.3, D12).

### Changed
- Contributor workflow: every phase now ends with a close-out task (tidy unused code and branches, check docs against code, phase summary, dated CHANGELOG release, final verify and live check), listed in `AGENTS.md` §2a.
- Plans: phase 11 is a floating "Ask Harry" chatbot (separate assistant service, no stored conversations, Gemini with Groq fallback), and phase 13 adds four 3D scenes off the home page (project map, 404, skill constellation, visitor globe); not built yet.
- Skills regrouped into eight groups (AI & ML, LLM & generative AI, Data, Cloud & MLOps, Web & product, Product & project management, Leadership, Languages) with the skills the owner confirmed (SQL, Pandas/NumPy, scikit-learn, Airflow, Spark, Google Cloud, LangChain, BI tools, Figma, Jira, Notion, Scrum, Git, Linux); CV variants pick the relevant groups, and the general CV leaves out the Web & product and Leadership groups to stay at two pages (T9.2, D11).
- Contributor workflow: `docs/06-development-workflow.md` has ready-to-copy prompts for each kind of AI agent session (continue, a specific task, resume interrupted work, a new request, close the session, review) and habits for Claude Code.
- Contributor workflow: older session log entries move from `PROGRESS.md` to `docs/progress-archive.md`, AI agents read only the docs a task needs, and project Claude Code settings (`.claude/settings.json`) allow the verification commands and block reading the private `CV/` folder and `.env`.
- Award titles: "Finalist" / "Finalis" everywhere, with team context in parentheses (Neurontara Data Clash is now "Finalist (Top 5 of 40 Teams)"; Gunadarma Business Idea Competition drops "Team").
- New positioning: the role line is now "AI Product Manager" on the site, CV, Portfolio PDF, and structured data; the tagline, summary, and the three hero numbers lead with product outcomes (launch in 3 months, +45 NPS) and keep AI engineering as the differentiator (T9.1).
- Phase 9 close-out: README, architecture, roadmap, and docs index match the code; an unused UI string is removed.

### Fixed
- Numbers follow each language's rules everywhere: Indonesian pages and PDFs now show headline numbers as `92,5%` instead of `92.5%`, and a test rejects mixed decimal separators in content and UI text (T9.5, D16).

## [1.0.0] - 2026-10-07

Phases 0–8: the site, PDFs, statistics, deployment to the home server (live since 2026-10-06), quality checks, the CMS, and AI case study drafts.

### Added
- Search and field filters on the Projects page (Computer Vision, NLP & Generative AI, and more, set in profile.yaml), with result counts and shareable links such as `/projects/?filter=computer-vision`.
- A case study about this site itself (Projects → Self-hosted portfolio platform).
- Owner operations guide (`docs/10-operations.md`): accounts and secrets, routine tasks, maintenance checklists, troubleshooting, and recovery; the README now describes the live site.
- AI case study drafts: tag a repository `portfolio` and a daily workflow drafts its case study (English and Indonesian) from the README with Gemini, or Groq as a fallback, as a pull request for review (T8.2, ADR 0013).
- Two more case studies: Reclaimyt (with design sketches and prototype photos) and Dompet Juara (with its dashboard); Decklify gains a "What I learned" section and Aksara Jawa its test accuracy.
- The site stays available from Cloudflare's cache when the home server is down; each deploy purges that cache so updates still show at once (ADR 0012).
- The site is live at https://harry.mardika.my.id on the home server (Debian 13), with an A+ security header grade on Mozilla HTTP Observatory (T7.3).
- Edit the site's content from the browser with Pages CMS: every save is a commit that is validated before it goes live (T8.1, ADR 0011).
- End-to-end tests for the main journeys with a keyboard only, language switching that keeps the current page, and the journey section without WebGL (T7.4).
- Lighthouse CI on every pull request and before every deploy: performance, accessibility, best practices, and SEO budgets for six key pages (T7.2).
- Search and sharing: sitemap with language alternates, robots.txt, a generated 1200×630 preview image for every page in both languages, and structured data for the person, the website, and each case study (T7.1).
- Production Docker images (Caddy web + Bun stats) built and published to GHCR by GitHub Actions on every push to `main`, every 6 hours (fresh GitHub projects and PDFs), and on demand; pull requests run the full verify suite (T6.1–T6.3, T3.3).
- Production compose stack for the home server with memory limits, read-only containers, a systemd update timer instead of Watchtower (ADR 0010), and a daily SQLite backup script (T6.4, T5.2).
- Hash-based Content Security Policy generated from each build, plus security and cache headers; text files are compressed at build time so the server never compresses on request.
- Live server status on the Homelab page (T6.5).
- Deployment tests that run against the real containers (`bun run test:e2e:docker`).
- Owner-only tracking-link report: `bun run stats:report` shows which `?ref=` links were opened and whether the CV was downloaded (T5.5).
- Live site statistics on the Homelab page, formatted per language, with a graceful fallback when the service is down (T5.4).
- Statistics beacon: page views (with private tracking ref), downloads, and social link clicks; respects DNT/GPC, never sends from localhost or print pages (T5.3).
- Built-in stats service (Bun + SQLite): privacy-preserving event recording, public summary, token-protected tracking-link report (T5.1).
- Download CV and Portfolio PDF buttons on the home hero and About page, in both languages (T4.4).
- Automatic PDF generation at build time: CV and portfolio in English and Indonesian, tagged, with size budgets (T4.3).
- Visual portfolio print pages (A4 landscape, 8 pages) in English and Indonesian (T4.2).
- Indonesian translations for all experience, education, and training highlights (draft, pending owner review); translatable skill items and award issuers.
- ATS-friendly CV print pages in English and Indonesian that fit on two A4 pages (T4.1).
- Curated GitHub projects: owner descriptions (EN/ID) and multi-repo project groups in `content/github.yaml`; four more case studies linked to their repos.
- Selected GitHub repositories appear on the Projects page (GitHub badge, language, stars, topics); case studies linked to a repo show its stars (T3.2).
- GitHub sync: choose repos in `content/github.yaml` or with the `portfolio` topic; REST client with retries; never breaks the build when GitHub is unreachable (T3.1).
- MIT license for the code; server specs on the Homelab page; site-wide link crawler test; ADR 0009 (built-in stats shown on the site) replacing the Umami plan; GitHub repo selection via `content/github.yaml` planned for Phase 3.
- Homelab page (deployment pipeline and stack from `content/homelab.yaml`) and a bilingual 404 page (T2.7).
- Contact section with email (copy button), LinkedIn, Instagram, and GitHub; no phone number (T2.6).
- Mobile navigation menu built on the Popover API (works without JavaScript) (T2.8).
- About page with summary, experience, leadership and teaching, education, training, awards, active certifications, and skills (T2.5).
- Projects list with tag filter, case study pages, and selected projects on the home page (T2.4).
- Journey section: 3D career path driven by scroll with milestone labels and no-JS detail popovers; accessible HTML timeline fallback (T2.3).
- Home hero with headline, stats, and a 3D photo card with a face-detection frame; static HTML card as LCP image and fallback; three.js loaded only after page load on capable devices (T2.2).
- 3D scene core: capability decision (off / still / animated), clamped frame loop that pauses off-screen, theme palette from CSS tokens, pointer tracking, and resource disposal (T2.1).
- Docker development environment with hot reload (`docker/compose.dev.yml`, Node 22 + Bun) and `.dockerignore` (T1.8).
- Page layout with skip link, header (home link, language switch, theme toggle), footer with social icons from `profile.yaml`, Open Graph meta, and automated axe accessibility and keyboard tests (T1.7).
- Design tokens with light/dark themes, Tailwind 4, self-hosted Latin fonts, theme toggle without flash, raw-hex guard (`lint:tokens`), and an automated WCAG contrast test for token pairs (T1.6).
- Bilingual routing (English at `/`, Indonesian at `/id/`), typed UI dictionary, locale URL helpers, base layout with canonical and hreflang, and a no-JS language switch (T1.5).
- Pure content helpers (localization fallback, date formatting, certification expiry, ordering, visibility, headline emphasis, project ordering) with 100% unit coverage, and typed data queries (T1.4).
- Zod content schemas for every `content/` file, Astro content collections, and a content integrity test suite (T1.3).
- Quality tooling: ESLint (strict TS, Astro, a11y), Prettier, `bun run check`, Bun unit tests, Playwright e2e smoke tests on desktop and mobile (T1.2).
- Astro 7 + Bun + TypeScript (strictest) scaffold with `@/` path alias, folder skeleton, placeholder home page, and favicon (T1.1).
- Project foundation (Phase 0): README, AGENTS.md, CLAUDE.md, PROGRESS.md, full documentation in `docs/`, ADR 0001–0008.
- Content source in `content/` extracted from the owner's CV (profile, experience, education, awards, trainings, certifications, skills, journey, projects).
- Theme prototypes (`docs/design/theme-prototypes.html`); chosen theme: F + E, green palette.
- Reviewer subagent for Claude Code (`.claude/agents/reviewer.md`).

### Changed
- The CV is printed in black, lists Education and Skills right after the Summary, and shows key results in bold; mark a phrase `**like this**` in content/ to make it bold on the CV, the portfolio PDF, and the About page.
- The Homelab page is replaced by a site statistics page at `/stats/`, linked from the footer instead of the main menu; the footer no longer says how the site is built.
- Merging an AI draft pull request now publishes the case study directly; no separate publish step.
- AI drafts retry a busy Gemini once before falling back to Groq, and use plain hyphens and spaces.
- Indonesian translations reviewed by the owner; the undergraduate thesis now appears under its official title.
- Devices that render WebGL on the CPU (no GPU) keep the static photo card instead of a 3D scene that blocked the page for seconds; Lighthouse now holds every page to performance ≥ 90.
- The Homelab page lists the server's new operating system, Debian 13.
- The journey 3D scene starts only when scrolled near, and shaders compile ahead of the first frame, cutting main-thread blocking on the home page by about three quarters.

### Fixed
- The server status badge no longer makes the statistics page scroll sideways on phones.
- Hoax and BCA case study metrics now say they are training values and show the validation values from the repos.
- E2E builds use a separate GitHub cache and output directory, so test fixtures never appear in dev or production (T3.2).
- E2E tests always build and start a fresh server instead of reusing a possibly stale one (T2.8).
- Type error in `ProjectGrid` optional prop that slipped into T2.4; added `bun run verify` to gate commits (T2.4).
- Journey and skills keep file order (Astro sorts collection entries by id) (T2.3).
- Light-theme `amber-deep` text color darkened to meet WCAG AA contrast (T1.6).
- YAML label in the multimodal crisis-detection project split by an unquoted comma (T1.3).

### Removed
- The Homelab page (`/homelab/` now returns 404) with `content/homelab.yaml` and its Pages CMS editor; its deploy story lives on as the new case study.
- Previous "Temporal Portal" React/Vite codebase (fresh start).
