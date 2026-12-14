# Tests

Automated checks for the site. The site itself has no build step; everything here only **tests** the files at the repository root, served exactly as Cloudflare Pages serves them. All the tooling (including `package.json`) lives in this folder, so Cloudflare never installs or builds anything.

## Running

```sh
cd tests
npm ci                               # once
npx playwright install chromium      # once (add firefox webkit for the other engines)
npm run full                         # the full run, before every merge: lint, types, logic tests and every browser suite
npm test                             # Chromium only, the default on a computer
npm run lint                         # stylelint, eslint and the Prettier check, as CI runs it
npm run format                       # Prettier lays out the scripts, styles and tests (tests/prettier.config.mjs)
npm run unit                         # Vitest: the logic tests in unit/ (no browser, a second or two)
npm run types                        # TypeScript checks the JavaScript files that start with // @ts-check (nothing is compiled)
npm run engines                      # every engine, as CI runs it (PW_PROJECTS=chromium,firefox,webkit,iphone,ipad,pixel; install them first)
npx playwright test print.spec.mjs   # one suite
npx playwright test -g "kannada"     # tests whose name matches
SAVE_PDFS=1 npx playwright test print.spec.mjs   # also keep every printed PDF in tests/pdfs/ to look at
npm run lhci                         # Lighthouse CI: CLS and TBT (median of 3) fail the run; score and LCP warn
npm run sister                       # still in line with the sister app (Nitya Upasana, in the folder beside this one)?
npm run sizes                        # write DOWNLOAD-SIZE.md (how much a phone downloads); site-files.spec.mjs checks it and Help
npm run book                         # the printed book (पुस्तिका), Word file and PDF, in tools/book/out/ (a Mac with Word)
npm run book -- en                   # the same book in English letters (book-en.docx, book-en.pdf)
npm run pdfs                         # the Library's books: each PDF's pages and size into content/pdfs.json
```

`npm run sister` (`tools/sister-check.mjs`, the same file in both apps) compares every script, style and test the two apps share with `tools/sister-baseline.json`: how many lines differed when they were last brought in line. A file further apart than that has drifted, most often a fix made in one app only: bring it to the other, then `npm run sister -- --update` and copy the baseline to the other app.

`node tools/qr.mjs` makes the site's QR code (the address with `?add`, the Home button's Ganesha in a white circle in the middle, in maroon in a thin maroon ring since 2026-12-13, the squares black) and writes it into `index.html`; the QR pop-up, the install page and the printout's closing page all use that one. Run it again after the address or the Home icon changes; `interactions.spec.mjs` reads the code on the page, large and small, to be sure a phone can still scan it.

`npm test` starts a small static server (`serve.mjs`, port 4173) by itself. On a failure, `npx playwright show-report` opens the details, with a trace of every step.

On GitHub every pull request and every push to `main` runs everything (`.github/workflows/tests.yml`, in the `mcr.microsoft.com/playwright:v1.64.1-noble` image, kept in step with `@playwright/test` in `package.json`): lint, Chromium, Firefox, WebKit (Safari's engine), iPhone, iPad and Pixel emulation, and Lighthouse. **Not every suite runs in every engine** (`playwright.config.mjs`, as in Nitya Upasana, 2026-11-11): Chromium runs them all, in two jobs; the suites where engines differ, how the page is drawn and printed (smoke, layout, text size, edge cases, compatibility, print view, fonts), run in every engine; interactions, accessibility and offline in WebKit too, as most readers are on iPhones; the iPhone runs every `@mobile` test; the Library's list, the texts' words and the site's files, plain JavaScript, run once. A new suite goes into `ENGINE` or `FLOWS` there if an engine could change what it checks. That is 803 runs a pass, from 961.

## The suites

| File | What it protects |
|---|---|
| `fonts.spec.mjs` | The text fonts as drawn: Chrome's own report of the fonts each element is drawn in, for every text font (Modern, Traditional, Bold), every script, with the English in IAST, on screen and in print: each column mostly in its font, Traditional's bold dhrupad in its own bold, nothing from the phone's fonts (as in Nitya Upasana). |
| `smoke.spec.mjs` | The site opens with no script errors in every language set-up. |
| `content.spec.mjs` | Every line of every piece, exactly, in Marathi, English (both spellings), Kannada and Both; the home page text; every line has a unique id and a partner in the other language. |
| `print.spec.mjs` | **Print and PDF** (see below). Chromium only: no other engine makes a PDF. |
| `print-view.spec.mjs` | The printout in every engine (Firefox and WebKit too): after Print, in print media only the print view shows, with every text and its contents, each long text on a new page, a short one kept as one inline box, and no block left splittable. |
| `print-pages.spec.mjs` | Every text's page count, alone, in nine combinations, against `tools/print-pages.json` (`npm run print-pages`, on a Mac only: skipped unless `PRINT_PAGES` is set; see Print tests). |
| `layout.spec.mjs` | 13 screens from a 320 px phone to a 2560 px monitor, portrait and landscape, × 3 language set-ups: no sideways scroll, bars on screen, readable text, no line wider than the screen; 44 px tap targets; the bars' words keep their contrast on the pills in every theme. |
| `visual.spec.mjs` | 42 screenshots compared pixel by pixel: home, pieces, two columns on wide screens, side menu, Settings, search, Help, dialogs, every theme, font and language arrangement, and the print layouts. |
| `interactions.spec.mjs` | Go to (the title saying where in the Atharvashirsha and a session, its sheet, Back; a short aarti keeps the Home link), the top bar (Share, Settings), the Share menu (Print book and Print texts are in it), Settings' tabs and Show / Dhrupad, the Library, search (Marathi and English letters, forgiving spelling), Settings (theme, contrast, font, size, languages, IAST), folds remembered, line highlight, Prev / Next, dialogs, picture viewer, date card, reopening where you were. The version line: its state under the version and the 44px round button beside them. |
| `a11y.spec.mjs` | axe-core (WCAG 2.2 A/AA + best practice) on 16 screen states; every dialog fully usable with Tab and Escape; skip link; accessible names contain the visible label (WCAG 2.5.3, by our own test; axe's rule is off because it counts letters drawn inside icons); reduced motion; languages marked for screen readers. |
| `offline.spec.mjs` | The site works with no internet after one visit; "Offline ready" only once every file is saved; a repeat launch comes wholly from the saved copy without asking the network; Check for updates saves a changed file and reloads with it (on WebKit, asks to close and reopen the app instead, and How? opens the steps over Settings: this device's first, Escape closing only them); the splash shows until the page is ready; the version in `index.html` and `sw.js` match. |
| `text-size.spec.mjs` | The text's size, as in Nitya Upasana: the default on a small phone, an iPhone, an iPad, a computer and a large screen; every text at the same size whichever opens first (100% that size); a chosen size kept; the reader's own larger text size enlarging the text and the menus alike; a long line wrapping with its rows closer than two lines. |
| `edge.spec.mjs` | The Phase 3 audit's edge cases: the menus' sizes only from the six in `css/01-theme.css`; an iPhone 16 Pro notch upright and sideways; pressed and hovered text readable in all 5 themes; keyboard focus never hidden behind the bars; layout shift after the page appears; 360 to 7680 px wide; what screen readers are told (size, search results, notes); Windows High Contrast focus rings; WCAG text spacing; printing with the keyboard alone; limits on `!important` and breakpoints. |
| `compat.spec.mjs` | The oldest supported browsers (iOS 15.4): fallbacks for `color-mix()` and what a linter can't check. |
| `install.spec.mjs` | The install page, as in Nitya Upasana, each device played by its user agent: the shared link (`?add`) opening it (the mark taken out of the address), iOS 26 Safari's four steps with the arrow at ⋯ and older Safari's three at Share, I've added it, Not now, App in the Share menu, Escape and Back; Instagram's browser (Open in Safari, Copy link) and Facebook's on Android (Open in Chrome); Chrome on Android (the menu's steps until the prompt, then Chrome's box, then It's on your home screen); a computer (Install and the QR code); opened from the icon (no page, no App); Share sending `?add`; Marathi menus; axe in every theme. |
| `welcome.spec.mjs` | The welcome on a new phone, as in Nitya Upasana: two full-screen steps over Home, the first reading language (English the second), the town guessed from the time zone with its next date and moonrise, a city picked, Use my exact location, Back, Escape, Yes, start, not when opened at a text, axe in every theme, and on the screen whole, with 44px targets, on a 320px phone, a phone, an iPad and a computer. Every other suite opens a phone that has seen it (`openSite`'s `welcome` option). |
| `play.spec.mjs` | Play mode: ▶ Play all plays the evening's recordings in turn, passing over the texts with none; ⏮ ❚❚ ⏭ and ■ Stop; the end of the list; a Listen card's ▶ and Back; a video that can't be played; Marathi menus; nothing reaches YouTube before a tap. YouTube's script is a stand-in (`page.route`), so the tests never reach YouTube |
| `who-sings.spec.mjs` | Who sings, as in Nitya Upasana (the printout of one text by `pskip`), in a text marked with it (Vande Ganapati): Group by default, a chorus line stepped in with its rule, the stanza centred with its lines from one edge, together labelled, a screen reader told who sings where each turn starts, the line holding only its own words; My part: its lines named so and dotted, the other part muted, tapped again none; Solo: as one person sings it; English and Kannada letters' own words; side by side on a computer the chorus steps away from the middle; axe in every theme. While the page scrolls the pill at the top is the singing choices (one tap; the chosen ones with their word; a tap leaves the bars tucked; another text keeps its name); the Reading sheet has them in a marked text only. Printed in the group view: the key under the title, a chorus line stepped in with its rule (side by side too, a border, never a background), together labelled once per turn; in the solo view none of it. `WHO_SHOTS=<folder>` saves phone, iPad, computer and printout pictures to look at. |
| `wiki.spec.mjs` | Wikipedia links, as in Nitya Upasana: a credit opens the person's page on the Marathi Wikipedia, and in Kannada, Telugu or Gujarati letters that language's (Samarth Ramdas has no Gujarati page: English, said so); the site's words around a text in Kannada letters are Kannada's own, and Marathi's again after; Home names a text's language in the menu language's words. |
| `site-files.spec.mjs` | `js/parts.js` matches the page's own `<link>` and `<script>` tags, and every listed file exists, so the offline copy is never missing a file; and the size budget: the scripts, styles and `index.html`, gzipped, under their limits (raise one only in the change that needs it); and every script starts with `// @ts-check`, so `npm run types` checks it. |
| `library.spec.mjs` | The Library, as in Nitya Upasana (its tests): the search box at the foot of the screen on phones and tablets with no scroll between them (at the top on wide screens), each search's best results at the top and above the keyboard, and Recent (a text, then a line, × and Clear, kept after a reload). |
| `print-book.spec.mjs` | Print book in the Share menu (`js/features/print-book.js`): above Print, named Print texts; its sheet with both books from `content/pdfs.json`, their titles and pages in English and in Marathi menus, each opening in a new tab as from the Books tab, the sheet then closing; ✕, Escape, a tap outside and Back close it, focus back on Share; no book listed, no Print book. |
| `perf.spec.mjs` | How many times the page is laid out during load, for each language-button tap and when Settings closes (4× slowed CPU). Layout counts are the same on every machine, so this never fails because a computer was busy; the milliseconds and the tap response time are attached to the result for comparison. |

### Print tests

Printing is checked the way a reader does it: the site's own Print button, then a choice in the pop-up. The test stops the real print dialog, prints the page to PDF in Chromium at the reader's paper size (Letter in the US, Canada, Mexico and the Philippines, A4 elsewhere), and reads the PDF back. Before printing it adds invisible markers at the start and end of every unbroken block, so it can see exactly where each piece and block landed.

The grid is every **Portrait** printout (Marathi, English) × every **text font** (Traditional, Modern, Bold) × **Letter and A4**: 12 PDFs. **Landscape** (Marathi, English, Marathi and English side by side, Kannada and English side by side) × every text font, on Letter or A4 by turns, with the same checks. On top of that: the scholarly spelling (IAST), English as the main language, Kannada (single column, also on A4 and sideways), dhrupad after every verse, Marathi menus, everything folded on screen, printing from the browser's own menu (Ctrl/⌘ P), and Safari's page plan. In each PDF:

- every text chosen is printed, in reading order, listed in the contents and starting on a new page, even when folded on screen;
- no block (a heading with its dhrupad and first stanza, a stanza with its marker or repeat) is split across pages; a Vedic paragraph may run on between lines;
- every block of every text is printed;
- every page has its "N / total" footer;
- screen-only controls (Open all, Settings, …) never print;
- every English line is in the PDF, read against the texts themselves (Devanagari and Kannada text can't be read back reliably from a PDF, so for those the block markers show nothing was lost);
- the page count matches the recorded baseline;
- the print builder (as in Nitya Upasana): What then How on a phone, side by side on a wide screen; only the texts ticked print, one alone without contents, none ticked waits; a group's Select all and Clear; Marathi menus; the printout's language; the preview and the paper; the star on the recommended choices, the hints under Dhrupad and Page, and "about N pages", which must be the pages of the PDF (the count's rules are unit-tested in `unit/pages.test.mjs`); Open in Safari carries the texts ticked.


The book printout (2026-11-18, as in Nitya Upasana): a printout of more than one text has a cover, the contents and a closing page (where each text comes from, the site's QR code), in that order; "Cover and closing page" leaves them out; the print CSS draws nothing with a background colour (Safari leaves backgrounds off the paper); and every page keeps a 25mm left margin for punching holes (`checkPages`).

#### Two more checks, run by hand on a Mac after any change to the printout

- **`npm run print-pages`** prints every text alone in nine combinations and compares each page count with `tools/print-pages.json`: a text that takes a page more fails; `npm run print-pages -- --update` records new counts (commit the file). Chrome's counts on a Mac, so CI doesn't run it.
- **`npm run book`** builds the printed book (संकटहर चतुर्थी पुस्तिका): the evening's texts in Devanagari, A4 pages (since 2026-12-11; 25 mm on both sides of every page, room for punched holes however it is printed), as a Word file (to open in Google Docs) and a PDF, in `tools/book/out/` (not committed). It reads the texts from `content/texts/`, so after a text changes run it again. Its ornament, the app's Ganesha between gold lines (`tools/book/rule.png`), is drawn by `node tools/book/ornaments.mjs` from the Home button's drawing; run it again if that drawing changes. The cover and the last page have the Shivanjali books' look, the temple's own (Satish, 2026-12-13): a red border round the page (`tools/book/frame.jpg`) and the temple's logo (`seal.png`, the one in the Shivanjali PDF, trimmed to its circle). The cover has the logo, the title and the picture, and at its foot the temple's address, the book's language and the site's QR code (`tools/book/qr.png`, drawn by `ornaments.mjs` from `index.html`'s, so run `node tools/qr.mjs` first) with "Scan to get the app" under it, a link to the page that adds the app. Aarti Jai Jagdish Hare, the evening's last text, is the last page, as on the temple's booklets: each verse on two lines ending with the refrain, the logo at both top corners, the temple's photo (`temple.jpg`) and the foot line (`FOOT`: the suggested donation, the month, the edition); a notes page (`NOTES`) comes before it, so that printed on both sides the last page is the back of the last sheet (the build stops on an odd page count), and the contents list the aarti at that page. `unit/pdfs.test.mjs` checks the cover's link and the last page. Word for Mac renders the PDF (`tools/book/topdf.sh`), so it needs a Mac with Word. The contents' page numbers are read back from the PDF and kept in `tools/book/starts.json`; when they moved, the book is built once more. It stops when a bhajan's file no longer matches the book's simplified bhajan (`SIMPLE` in `tools/book/build.mjs`) or a line of a text would be left out. Every text is 14 pt in both books on the half-letter page they were first set on, as in the Shivanjali books (Satish, 2026-12-09), every size 1.25 times that on A4 (`S`): both books are 30 pages (twenty texts, 2026-12-13; bhajans printed whole); a text that no longer fits its pages simply runs on. **`npm run book -- en`** builds the same book from each line's English letters (the app's English lines and titles, page numbers in digits), as `book-en.docx` and `book-en.pdf`, its page numbers kept in `tools/book/starts-en.json`. Each then copies its PDF into the app, for the Library's Books
tab: `content/pdfs/sankatahara-chaturthi.pdf` and `content/pdfs/sankatahara-chaturthi-en.pdf`, with their pages and size
in `content/pdfs.json` (`tools/pdf-info.mjs`, as `npm run pdfs`; `tests/unit/pdfs.test.mjs` fails while they don't
match). Commit them with a new version; a phone that kept the old PDF downloads the new one the next time it is opened
(`sw.js` `keepPdfs`, by size). The fonts are Tiro Devanagari and, for the English book, EB Garamond (`EBGaramond-Regular.ttf`, the site's own font at its regular weight; both SIL Open Font License); `cover.png` is the cover picture.
- **`npm run safari-print`** has real Safari (`safaridriver`) print five combinations from the Print pop-up, with its dialog stubbed out, and saves each part of the printout in `tests/safari-prints/`; it fails on a script error, parts out of order, or EB Garamond not loaded. Once on the Mac: Safari → Settings → Advanced → "Show features for web developers", Settings → Developer → "Allow remote automation", and `safaridriver --enable`.
## Baselines

Text, screenshots and print summaries are kept in `__snapshots__/`. They are the accepted look of the site (first recorded before the 2026-10 refactor, to prove it changed nothing a reader can see). When you change something on purpose (a new line, a new colour), update them and check the diff in the pull request. The text snapshots can be updated on your computer; on a Mac the pictures and print summaries are skipped, so this leaves them alone (they come from CI, below):

```sh
npx playwright test --update-snapshots
```

Screenshots and print summaries depend a little on the machine (font smoothing, and the odd line that lands one page later in a PDF), so they are kept for one machine type: `ci/`, in `__snapshots__/visual.spec.mjs/chromium/` and `__snapshots__/print.spec.mjs/chromium/`. The text snapshots are the same everywhere and are shared.

- **`ci/`** is used by the GitHub test run, which runs in Playwright's Docker image, and by any other Linux machine (a Claude session in the cloud). To refresh it, push a commit to a branch with `[update-snapshots]` in its message. The *Update CI snapshots* workflow (`.github/workflows/update-snapshots.yml`) then takes new screenshots on GitHub and commits them to that branch. Look at the changed pictures in the pull request before merging. Never run `--update-snapshots` on your own machine: its pictures would replace CI's.
- **On a Mac** the screenshots are skipped and the print summaries are not compared (`MAC_SKIPS_PIXELS` in `helpers.mjs`): a Mac's text is drawn a little differently, so they could never match. Everything else in those tests still runs, and CI compares them on every push. (A Mac's own set, `local/`, was kept until 2026-11-02; nothing used it, so it went out of date and was removed.)
- The print tests check where every text starts and that no block is split, against the PDF on every machine, so a summary that differs between machines is still a correct printout.
- `SNAPSHOT_ENV=ci` compares on a Mac anyway (expect differences).

## What automation can't cover

Real devices and screen readers: see [MANUAL.md](MANUAL.md), a short checklist for each release.
