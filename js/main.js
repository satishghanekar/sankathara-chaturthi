// @ts-check
/* =====================================================================
   SITE SCRIPT: start-up order
   The behaviour is split into parts (ES modules), one per topic, in the
   folders core/ (settings and apply()), text/ (what happens to the
   verse text) and features/ (each menu, button and gesture).
   Settings live in P (core/state.js) and are saved on this device
   only (localStorage key "aarti2-prefs"); apply() (core/apply.js) turns
   P into the data-* switches on <html> that the styles react to.

   Loading a part only defines its functions. Its init() does what the
   part needs at start-up (reads the page, adds listeners), and the
   parts start in the order below, which is the order they ran in when
   they were one file. Moving a line changes which part is ready first.
   The pieces themselves are put into the page first: text/load.js
   fetches the text files (content/texts/) and has render.js (a plain
   script) build them, and only then do the parts start. The page is
   kept hidden until every part has started (data-ready, below), so it
   never jumps while settling.
   ===================================================================== */

import { load as loadTexts } from "./text/load.js";
import { init as startPage } from "./core/page.js";
import { init as startState } from "./core/state.js";
import { init as startFeatures } from "./core/features.js";
import { init as startIast } from "./text/iast.js";
import { init as startLayout } from "./text/layout.js";
import { init as startRail } from "./features/rail.js";
import { init as startAstronomy } from "./core/astronomy.js";
import { init as startDateCard } from "./features/date-card.js";
import { init as startDhrupadMarkers } from "./text/dhrupad-markers.js";
import { init as startStanzaNumbers } from "./text/stanza-numbers.js";
import { init as startLineBreaks } from "./text/line-breaks.js";
import { init as startAutofit } from "./text/autofit.js";
import { init as startApply } from "./core/apply.js";
import { init as startBottomBar } from "./features/bottom-bar.js";
import { init as startBars } from "./features/bars.js";
import { init as startSettingsPanel } from "./features/settings-panel.js";
import { init as startReadingSheet } from "./features/reading-sheet.js";
import { init as startWhere } from "./features/where.js";
import { init as startWhoSings } from "./features/who-sings.js";
import { init as startWakeLock } from "./features/wake-lock.js";
import { init as startOverlays } from "./features/overlays.js";
import { init as startHistory } from "./features/history.js";
import { init as startLanguages } from "./features/languages.js";
import { init as startSessionCard } from "./features/session-card.js";
import { init as startPlay } from "./features/play.js";
import { init as startPdfs } from "./features/pdfs.js";
import { init as startPrintBook } from "./features/print-book.js";
import { init as startContentsList } from "./features/contents-list.js";
import { init as startClicks } from "./features/clicks.js";
import { init as startPinch } from "./features/pinch.js";
import { init as startSearch } from "./features/search.js";
import { init as startStartup } from "./features/startup.js";
import { init as startPictureViewer } from "./features/picture-viewer.js";
import { init as startHelp } from "./features/help.js";
import { init as startPrint } from "./features/print.js";
import { init as startShare } from "./features/share.js";
import { init as startTerms } from "./features/terms.js";
import { init as startInstallPage } from "./features/install-page.js";
import { init as startMoreMenu } from "./features/more-menu.js";
import { init as startOffline } from "./features/offline.js";
import { init as startWelcome } from "./features/welcome.js";
import { init as startLaunch } from "./features/launch.js";
import { menuWords } from "./core/strings.js";

// One part that fails to start is reported and passed over, so the parts after it still start (a part that needs
// it may then fail too, but no more than that)
/** @param {() => void} init */
function run(init) {
  try {
    init();
  } catch (e) {
    console.error(e);
  }
}

function start() {
  try {
    run(startPage); // Page basics: the <html> element, the language button icons, the short message (flash)
    run(startState); // Settings (P), loaded from this device
    run(startFeatures); // Features held back for a later release
    run(startIast); // IAST transliteration (Devanagari → Latin with diacritics, Vedic accents as marks)
    run(startLayout); // Layout helpers that run once
    run(startRail); // The contents rail on wide screens: Home and every text by section
    run(startAstronomy); // Astronomy for the Next Sankathara Chaturthi card
    run(startDateCard); // Next Sankathara Chaturthi card (computed on this device; works offline)
    run(startDhrupadMarkers); // Tappable dhrupad markers (every text with refrain: every-verse)
    run(startStanzaNumbers); // Stanza numbers
    run(startLineBreaks); // Preferred line breaks
    run(startAutofit); // Auto-fit text size
    run(startApply); // Current piece, menus and apply()
    run(startBottomBar); // Bottom bar (#asc): ‹ Prev, Home, Library, Aa, Next ›
    run(startBars); // Bars tuck away while reading (CSS: "Bars tuck away while reading")
    run(startSettingsPanel); // Settings panel
    run(startReadingSheet); // Reading sheet: Aa in the bottom bar slides up language, text size and dhrupad
    run(startWhere); // Where am I, and Go to: in a long text or a session the top bar's title says where and opens #goto
    run(startWhoSings); // Who sings, in a text marked with it: Solo or Group, and my part (data-sing, data-part)
    run(startWakeLock); // Keep the screen on (Wake Lock). Browsers drop the lock when the page is hidden, so it is re-requested.
    run(startOverlays); // The pages over the page: which button opened one, for focus to go back to (Safari focuses none)
    run(startHistory); // Back button
    run(startLanguages); // Settings page: languages
    run(startSessionCard); // Home: the evening's texts (content/routines.json), as Nitya Upasana's Today card
    run(startPlay); // Play mode: ▶ Play all over Home's list and ▶ on a Listen card play the recordings one after another
    run(startPdfs); // The Library's books (content/pdfs.json): the printed book, in its Books tab
    run(startPrintBook); // Print book in the Share menu (#menu-book, #bkm): the same books, opened from there
    run(startContentsList); // Contents list inside the contents + search overlay (built from the home page contents)
    run(startClicks); // Clicks: contents links (data-go) jump to a piece; tapping a verse line highlights it
    run(startPinch); // Pinch with two fingers to change the text size (the page itself never zooms)
    run(startSearch); // Search: every Marathi line with its English line; matches ignore svara marks and punctuation
    run(startStartup); // Start-up
    run(startPictureViewer); // Full-screen picture (#pzv): pinch or double-tap to zoom (1x to 5x), drag to move
    run(startHelp); // Help: opens over the page; the phone's Back button closes it
    run(startPrint); // Print
    run(startShare); // Share and the QR code
    run(startTerms); // Terms of use (#terms), from the maker's line in Settings → About
    run(startInstallPage); // The install page (#install-page): the shared link (?add), App in the Share menu, Add to Home Screen in Settings
    run(startMoreMenu); // Share in the top bar: App, Share, QR, Print and Help in a small menu
    run(startOffline); // Offline use: home-screen app details and the service worker (sw.js)
    run(startWelcome); // Welcome (#wlc): once, on a new phone, what the app is and the town for the moonrise
    run(startLaunch); // The launch animation, the first opening of the day: the next date, then the letters (last: it reads Home)
  } finally {
    // Show the page (see "data-ready" in css/02-core.css), even if a part failed to start
    document.documentElement.setAttribute("data-ready", "");
  }
}

// The texts first (the parts read them from the page), then the parts. If the texts can't be loaded, the parts
// still start, so the home page, Settings and Help work.
// (the site's words around a text, its credit's and Wikipedia's names are the menu words, which only this part can give
// the texts)
loadTexts(function (/** @type {string} */ part, /** @type {string} */ l) {
  return menuWords(/** @type {any} */ (part), l);
})
  .catch(function (e) {
    console.error(e);
  })
  .then(start);
