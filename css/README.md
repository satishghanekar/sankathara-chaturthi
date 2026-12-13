# Styles

The site's styles are plain CSS files, with no build step. `index.html` loads them with one `<link>` tag each, in number order. The same list is in `js/parts.js`, which is used for the offline copy and for Check for updates. A test (`tests/site-files.spec.mjs`) checks that the two lists match.

## The one rule to know: order matters

Rules are in the order they were added, and a later rule for the same element refines an earlier one. To change a look:

1. Search all of `css/` for the selector, for example `.rftop` or `#home`.
2. Edit the **last** rule that sets the property. That is the match in the highest-numbered file, and the lowest one in that file.

The files are cut from what used to be one `site.css`, at its section boundaries and without reordering anything. Moving rules between files changes which one wins, so new rules go at the end of the file that fits them, or in a new numbered file.

Each file starts with a comment that lists its sections. Every section begins with `/* ==== Title ==== */`.

| File | What is in it |
|---|---|
| `00-fonts.css` | `@font-face` rules for `fonts/`. `unicode-range` makes the browser download only the parts a page uses. Traditional's family (`SC Classic`) has a face for each weight: Tiro for regular Devanagari, Noto Serif Devanagari for its bold, Noto Serif for its English (declared per weight, or Chrome passes the whole family by). Last, `SC Symbols`: the ↻ ✕ ⋯ … no text font has (`fonts/README.md`). |
| `01-theme.css` | Colour and font variables on `:root` for the light, sepia and dark themes and high contrast (`--head` and `--body` start with `SC Symbols` and `--sc`, the chosen script's face, set in `09-settings-page.css`, so every place the words appear is drawn in the site's fonts); the six sizes of the menus and labels (`--fz-c` 11px for the tiniest cells only, `--fz-xs` 12, `--fz-s` 13, `--fz-m` 15, `--fz-l` 17, `--fz-xl` 20, `--fz-xxl` 24), times `--ts`, the reader's own text size, as in Nitya Upasana. |
| `02-core.css` | The first full set of rules for the reading page: page, top bar, contents, pieces, language switching, search, phones held sideways, section headings, and the splash shown while the page starts (`#spl`), with the launch animation of the first opening of the day (`#spl.launch`). Also the first print rules. |
| `03-menus-print-view.css` | Top-bar title, the top bar's Share menu (App, Share, QR, Print book, Print texts, Help), Terms of use (`#terms`, the QR pop-up's look, wider), the Print pop-up (`#prm`; the recommended choices' star `.prbest` in `--star`, the hints `.prhint`, a step larger from 760px), the Add to Home Screen buttons and the install page (`#install-page`: the picture, icon and name, one way to install as `.install-go` or `.install-steps`, the arrow `#install-arrow` in the first step, pointing to the browser's button), the piece header card, and the dhrupad at the top of a piece. The Print pop-up's Cover and closing page switch (`.prchk`). Print book (`#bkm`, at the end): the QR pop-up's look with the print builder's title row, one row per book (`.bkr`, its small cover `.bkcv`). |
| `04-columns-rail.css` | Wide screens: two stanza columns, piece and stanza numbers, both languages side by side, the left contents menu (`#rail`), and in one column on a computer the dhrupad's rule beside its centred lines; who sings (Solo \| Group and My part under the heading, the group view's turns: a chorus line stepped in with its rule, together labelled, my part's dot; in Solo the chorus's lines left out, except in a text with `solo: every-line`, `.solo-all`, where every line shows unmarked; `--chorus` from `01-theme.css`). |
| `05-home-card.css` | The home page "paper sheet", the next Sankashti card, the offline cloud, the lotus ornament and the dhrupad markers; at the end, the session's name as a quiet line while the tabs show (`#tsc[data-kinds] #tsh`). |
| `06-help-polish.css` | Help, the review rounds after 1.0, folding the Ganesha card, and folding the Pooja / Aarti sections. |
| `07-bottom-bar-folds.css` | Bottom bar, bars tucking away while reading (the pill left at the top, `#tuck`, `#tkb`, saying where the reading is in a long text and opening Go to, whose card drops from the top), folding each piece, fold headings, bigger tap areas, the home card in one piece (the picture in its countdown ring; beside it the date, the month line, the moonrise and the place; the foot with Add all while More dates is open; the dates in a strip on phones, a row a year from 600px and beside the card from 1100px; its last rules) and the reading sheet (Aa).; Go to: opened from the pill, large and bold, two lines in a long text or a session (`#tkt` the text, `#tkw` the place; the top bar's title stays the site's name), and its sheet (`#goto`, sharing the reading sheet's card), as in Nitya Upasana; who sings while the page scrolls (the pill as the singing choices, `#tks`) and in the Reading sheet. |
| `08-contents-book.css` | Author lines, Both languages with English first, and a two-language heading's lines each centred in its card. |
| `09-settings-page.css` | The Settings page and Kannada, Telugu and Gujarati letters (each script's faces as `--ks`, `--kf`: Noto Sans in Modern, Tiro in Traditional, Noto Serif in Bold).; About's version line (`#upr`: the state under the version, the round button `#upd` with an icon for each state, `.vli`) and Finish the update (`#upm`: a sheet at the foot on phones, a card from 760px); from 760px wide and 521px high the title beside Back, the tabs at the other end, Reading's choices on the left and the preview on the right, a tab of one card in the middle (`.sp-one`); the preview's lines in the middle of their window; on a phone held sideways a row's label beside its choices on Screen and About; a fade under Back and the tabs as the cards scroll under (`.sp-hd::after`); the maker's line at the foot of About (`.sp-by`: the app's name, the offering, Contact and Terms of use as two rounded buttons, `.sp-by-button`) |
| `10-today.css` | As in Nitya Upasana's file of the same name, the parts this site has: Home's Morning \| Afternoon \| Evening switch (`#tss`) and the All \| Pooja \| Bhajan \| Aarti tabs in the same style (`#text-kinds`, four, each icon above its word), a session being read (`data-run`) and one text at a time (`.solo`), the bottom bar on Home (`data-home`), and the Library page (`#jump`).; at the end, the welcome (`#wlc`): two full-screen steps over Home and its bars, one column at most 440px wide, z-index 40, under the splash only, as in Nitya Upasana's `11-profiles.css` |
| `13-library.css` | As in Nitya Upasana's: the search results' groups, the search box at the foot of the Library on phones (`#qbar`), Recent, the list following the text size, and the tabs Chants \| Books (`#jtb`) with the books' clouds (`.pst`: online only, or saved on this phone). The rest of the Library's look sits in the same files as Nitya's (02, 03, 06, 07, 08, 10, 99). |
| `15-print.css` | The printout: the whole look of the print view (`#pv`) and the rules by which the browser breaks its pages (from Nitya Upasana). As a book (2026-11-17, as in Nitya Upasana): every long text on a new page, a short one (`.pvshort`) kept whole and following on where it fits; the ornaments (`.pvorn`), a heading of the text's own (`.pvhd`), the English in EB Garamond with small capitals and old-style figures, the cover (`.pvcover`, a frame as tall as what is in it) and the closing page (`.pvclose`; its list of sources, `.pvsrc`, may run on to a second page between rows, its heading kept with the first), the page number between dashes and a 25mm left margin on every page, for punching holes; every rule a border or a drawing, never a background (Safari prints no backgrounds). A bhajan marked with who sings prints whole, as its solo singer sings it, numbered, its lines sung by everyone red (`.pvall`, `js/text/printed-solo.js`). The dhrupad as the PDF book prints it (2026-12-11): in a box between gold lines, cream where the browser prints backgrounds (Safari keeps only the lines), no label over it; after each verse its opening words between ॥ … ॥ (`.pvcue`), and side by side each language's centred in its own column (`tr.pvcuerow`); Ganesha under the title, between gold lines, and in rings on the cover (since 2026-12-13; a lotus before) (`.pvorn-rule`); page numbers in the original's numerals when only it prints (named pages from `#pv[data-digits]`; Safari prints no page numbers). |
| `16-floating-bars.css` | The top bar and the bottom bar as floating pills: one rounded, solid pill each (`--pill`, `css/01-theme.css`) with a shadow, their buttons without boxes, Prev and Next round, Home's three buttons in a pill only as wide as they need, the text fading out before it reaches a pill (`body::before`, `body::after`), and the room the bottom pill takes at the page's foot (`--pill-foot`). Only the look: what the bars do is in `02-core.css` and `07-bottom-bar-folds.css`. The same file in both apps. While a page is open over a text, the text behind the top pill is covered whole (`[data-menu] body::before`). On computers (`data-rail`): Home, Library and Reading in the top bar with their words (`#bar-nav`), the search box's stand-in (`#bar-find`), Prev and Next each a pill at the text's two sides, the reading sheet dropping under its button (`--rsx`). |
| `99-fallbacks.css` | Plain colours for browsers without `color-mix()` (iOS 15). **Keep it last**, because it replaces colours set in every file above. |

## Switches the styles read

- **Themes** are sets of colour variables (`--bg`, `--ink`, `--accent`, …) on `:root`. Light is the default. Dark follows the device unless a theme is picked in Settings (`data-pref="light|sepia|dark"`). `data-hc="1"` turns on high contrast.
- **`data-lang`** (`mr|en|both`) is set on each region, not on `<html>`:
  - The pieces, section headings, printout and contents lists carry the text language.
  - The bar, Settings, date card, buttons and dialogs carry the menu language (`en|mr`).
- **Other switches on `<html>`:**
  - `data-ref`: the dhrupad, `1` = once, `0` = after every stanza.
  - `data-cols`: `1` or `2` columns.
  - `data-rail`: the left menu is shown.
  - `data-print`: `one` or `side`, only while printing; then `data-font` and `data-ref` take the Print pop-up's font and dhrupad.
  - `data-land`: the printout is on sideways pages, only while printing (and in the pop-up's preview): set a little tighter.
  - `data-font`: the text font: `classic` (Traditional, the default), `std` (Modern) or `bold` (Bold), as in Nitya Upasana.
  - `data-tuck`: the bars are tucked away.
  - `data-hv`: Home on its own (no text open); the texts below it are not shown.
  - `data-home`: Home is on screen: the bottom bar keeps only the Library and Reading, and the bars never tuck away.
  - `data-run`: a session from Home is being read: only its texts (`.inrun`), in session order, in one scroll, each numbered by its place in the session (`.rno`, the Library's number hidden). Otherwise one text at a time (`.solo`), as in Nitya Upasana.
  - `data-lead="en"`: English is the main language; `data-scr`: Kannada, Telugu or Gujarati letters (`kn`, `te`, `gu`).
  - `data-ready`: the site script has started. Until then the page is hidden, so it never shows half set up.

## Breakpoints

These are the only screen sizes the styles switch at. A test (`tests/edge.spec.mjs`) fails on any other, so a new one is added here first.

| Query | What changes |
|---|---|
| `(max-width: 359px)` | The smallest phones: Settings tightens; the top bar shows the picture without the app's name; the bottom bar's Home, Library and Reading are icons alone |
| `(max-width: 379px)` | Narrow phones: the Print pop-up's hints a step smaller, so each keeps to one line (as in Nitya Upasana) |
| `(max-width: 399px)` | Phones up to 399px: the bottom bar shows only the arrows of Prev and Next (as in Nitya Upasana) |
| `(max-width: 439px)` | Phones: the bottom bar's five buttons (Prev, Home, Library, Reading, Next) close their gaps (as in Nitya Upasana); the Print pop-up's font tiles a little narrower at the sides |
| `(max-width: 420px)` | Phones: Prev / Next at the end of a piece take a narrower middle column |
| `(min-width: 600px)` | Large phones and tablets: a larger home-page text limit; the text column at its tablet width, 46rem (upright iPads are 744 to 834px wide, so the 820px step missed most of them; as in Nitya Upasana) |
| `(min-width: 760px) and (min-height: 521px)`, `(max-width: 759.98px)` | The print builder (as in Nitya Upasana): below, What and How one step at a time (Next and back); from 760px (iPads upright too) side by side, the list scrolling on its own. Settings: below, the tabs; from 760px (iPads upright and sideways, desktops) the same tabs, at the end of the row beside the title, Reading in two columns (the preview on the right). A phone held sideways (at most 520px high) keeps the phone's row (the 521px height) |
| `(min-width: 820px)` | Tablets and up: two-column contents, wider spacing |
| `(min-width: 600px) and (orientation: portrait)` | Tablets held upright, of every size: the Library in two columns (`13-library.css`, as in Nitya Upasana) |
| `(min-width: 1024px)` | Without the side list (`:not([data-rail])`): large tablets upright (the 13-inch iPad), any iPad held sideways, monitors turned upright: the text 60rem wide (as in Nitya Upasana) |
| `(min-width: 1024px) and (orientation: landscape)` | With the wide layout on (`data-rail`, 1100px and wider here): the Library's search box at the top, not the foot (`13-library.css`, as in Nitya Upasana) |
| `(min-width: 1100px)` | A computer: the left contents menu (`#rail`; not on a touch tablet, which reads sideways as upright, `js/features/bars.js`); the text beside it up to 60rem, or 76rem in two columns (`04-columns-rail.css`) |
| `(orientation: landscape) and (max-height: 520px)` | Phones held sideways: tighter line spacing and headers; Settings keeps the phone's tabs, with Reading's preview on the left beside its choices; Settings and the Library take the whole screen (the top bar steps aside); the Library's Back and search box share one row and its list is in two columns; the bottom bar's buttons are words alone |

The same test keeps the number of `!important` (47) and `:root:root` (11) from growing: they only win over earlier rules, and each new one makes the next change harder.

Hover colours go inside `@media (hover: hover)`, so they show with a mouse and never stick after a tap on a phone or iPad.

## Checks

- `npm run lint` in `tests/` runs stylelint. It flags any CSS feature that the oldest supported browsers (`tests/.browserslistrc`, iOS 15.4 and up) lack.
- The screenshot and print tests catch visual changes.
- When files were split, every element's computed style was compared before and after the split in 34 page, dialog and print states.
