// @ts-check
// The files the site is built from, listed once. Read by:
// - js/features/offline.js: "Check for updates" compares them with the saved copy, and the offline badge waits for them;
// - sw.js (importScripts): the files saved on the phone for offline use;
// - tests/site-files.spec.mjs: checks this list against the <link> and <script> tags in index.html.
// When adding a file, add it here AND to index.html (the page loads files from its tags, not from this list).
// eslint-disable-next-line no-unused-vars, no-redeclare -- declared here, read as a global by the site script and sw.js
var SITE_PARTS = (function () {
  // The styles, in the order index.html loads them. The order matters: a later rule refines an earlier one.
  var css = [
    "00-fonts",
    "01-theme",
    "02-core",
    "03-menus-print-view",
    "04-columns-rail",
    "05-home-card",
    "06-help-polish",
    "07-bottom-bar-folds",
    "08-contents-book",
    "09-settings-page",
    "10-today",
    "13-library",
    "15-print",
    "16-floating-bars",
    "99-fallbacks",
  ].map(function (f) {
    return "css/" + f + ".css";
  });
  // The plain scripts, in load order: this list, the splash shown while the page starts, the code that builds the pieces
  var scripts = ["js/parts.js", "js/splash.js", "js/render.js"];
  // The site script: js/main.js (loaded with <script type="module">) and the parts it imports
  var modules = [
    "main",
    "text/load",
    "text/content",
    "text/format",
    "text/printed-solo",
    "text/outline",
    "core/page",
    "core/state",
    "core/words",
    "strings/en",
    "strings/mr",
    "strings/kn",
    "strings/te",
    "strings/gu",
    "core/strings",
    "core/wiki",
    "store/migrate",
    "core/features",
    "text/iast",
    "text/layout",
    "features/rail",
    "core/astronomy",
    "core/panchang-names",
    "core/panchang",
    "features/date-card",
    "text/dhrupad-markers",
    "text/stanza-numbers",
    "text/line-breaks",
    "text/autofit",
    "core/apply",
    "features/bottom-bar",
    "features/bars",
    "features/settings-panel",
    "features/dhrupad-button",
    "features/reading-sheet",
    "features/where",
    "features/who-sings",
    "features/wake-lock",
    "features/overlays",
    "features/history",
    "features/languages",
    "core/routine",
    "core/play-queue",
    "features/session-card",
    "features/play",
    "features/youtube",
    "core/pdfs",
    "features/pdfs",
    "features/print-book",
    "features/contents-list",
    "features/clicks",
    "features/pinch",
    "text/search-core",
    "features/search",
    "features/startup",
    "features/picture-viewer",
    "features/help",
    "print/compose",
    "print/pages",
    "print/what",
    "print/write",
    "features/print",
    "core/install-kind",
    "features/install-page",
    "features/share",
    "features/terms",
    "features/more-menu",
    "features/offline",
    "features/welcome",
    "features/launch",
  ].map(function (f) {
    return "js/" + f + ".js";
  });
  // The texts: the library (the reading page's sections, each with its texts), the site's settings and the evening
  // routine, then one file per text, as listed in content/library.json (js/text/load.js reads them;
  // tests/site-files.spec.mjs checks this list against it). The list of the Library's books (pdfs.json) is kept too,
  // not the PDFs themselves: sw.js keeps each one once it has been opened on the phone.
  var content = [
    "library.json",
    "wiki.json",
    "credits.json",
    "routines.json",
    "pdfs.json",
    "texts/vedic-chant-atharvashirsha.txt",
    "texts/aarti-sukhkarta.txt",
    "texts/aarti-shendur-laal-chadhayo.txt",
    "texts/aarti-devi.txt",
    "texts/aarti-shankar.txt",
    "texts/aarti-dattatreya.txt",
    "texts/aarti-dnyaneshwar.txt",
    "texts/aarti-vitthal.txt",
    "texts/aarti-ghalin-lotangan.txt",
    "texts/aarti-jai-ganesh-deva.txt",
    "texts/aarti-jai-jagdish-hare.txt",
    "texts/stotra-ganesha-pancharatnam.txt",
    "texts/stotra-vighneshvara-ashtottara-shatanamavali.txt",
    "texts/bhajan-ganapati-bappa-morya.txt",
    "texts/bhajan-vande-ganapati.txt",
    "texts/bhajan-gaiye-ganapati-jagvandan.txt",
    "texts/bhajan-ganapati-aaj-padharo.txt",
    "texts/bhajan-tu-sukhkarta.txt",
    "texts/bhajan-he-gaurinandan.txt",
    "texts/bhajan-gananayakaya.txt",
  ].map(function (f) {
    return "content/" + f;
  });
  // Font files kept for offline use: all of them, including the other text fonts (Modern, Bold, in Marathi, English
  // and Kannada), so a font picked in Settings shows at once, even with a weak signal or none
  var fonts = [
    "inter-latin",
    "inter-latin-ext",
    "noto-sans-deva-devanagari",
    "noto-sans-deva-latin",
    "noto-sans-deva-latin-ext",
    "tiro-marathi-devanagari",
    "tiro-marathi-latin",
    "tiro-marathi-latin-ext",
    "tiro-sanskrit-devanagari",
    "tiro-sanskrit-latin",
    "tiro-sanskrit-latin-ext",
    "noto-sans-kannada-kannada",
    // the text fonts' own files: Traditional's English and Kannada, Modern's English, Bold's
    "noto-serif-latin",
    "tiro-kannada-kannada",
    "noto-sans-latin",
    "noto-serif-deva-devanagari",
    "noto-serif-kannada-kannada",
    // the symbols (↻ ✕ ⋯ …), in none of the fonts above (css/00-fonts.css)
    "sc-symbols-math",
    "sc-symbols-2",
    "sc-symbols",
    // the printout's English (css/15-print.css), so printing works offline from the first time
    "eb-garamond-latin",
    "eb-garamond-italic-latin",
  ].map(function (f) {
    return "fonts/" + f + ".woff2";
  });
  // The pictures and icons kept for offline use: the app's picture, small (home card, splash) and full size
  // (full-screen view), the tab icon and the installed app icons. Not in "all": "Check for updates" compares text files only.
  var images = ["picture-360.webp", "picture.webp", "icon-32.png", "icon-180.png", "icon-192.png", "icon-maskable-192.png"];
  return {
    css: css,
    scripts: scripts,
    modules: modules,
    content: content,
    fonts: fonts,
    images: images,
    all: css.concat(scripts, modules, content),
  };
})();
