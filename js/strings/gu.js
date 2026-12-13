// @ts-check
// The menu words in Gujarati (ગુજરાતી), every part's under its name, as in js/strings/en.js (js/core/strings.js).
// Digits stay as they are (1, 2, 3): Gujarati menus on phones write them so.

import { DAYS, MONTHS } from "../core/words.js";

/** "1 પાઠ", "3 પાઠ" (one word for both) @param {number} n */
function texts(n) {
  return n + " પાઠ";
}

export default {
  // The print builder's What step: Texts, Today, Routine (js/print/what.js)
  printWhat: {
    what: "શું છાપવું",
    search: "પાઠમાં શોધો",
    all: "બધા પાઠ",
    selectAll: "બધું પસંદ કરો",
    clear: "સાફ કરો",
    none: "કોઈ પાઠ મળતો નથી",
    texts: texts,
    pick: "ઓછામાં ઓછો એક પાઠ પસંદ કરો",
  },
  // The session on Home: its names, how many texts it has, its end (js/features/session-card.js)
  session: {
    sessions: { morning: "સવાર", afternoon: "બપોર", evening: "સાંજ" },
    kinds: { all: "બધું", pooja: "પૂજા", bhajan: "ભજન", aarti: "આરતી" },
    texts: texts,
    ended: "આ સમય પૂરો થયો",
  },
  // The top bar (js/features/bars.js)
  bar: {
    /** @param {string} t */
    home: function (t) {
      return "મુખ્ય પાનું: " + t;
    },
    find: "પાઠ કે લીટી શોધો",
  },
  // The bottom bar's Prev and Next (js/features/bottom-bar.js)
  bottomBar: {
    prev: "‹ પાછળ",
    next: "આગળ ›",
  },
  // A piece's fold button (js/core/apply.js)
  fold: {
    open: "આ ભાગ બતાવો",
    fold: "આ ભાગ વાળી દો",
  },
  // The reading sheet (js/features/reading-sheet.js) and Settings → Languages (js/features/languages.js)
  languages: {
    both: "બંને",
    second: "+ બીજી ભાષા",
    none: "કોઈ નહીં",
    simple: "સરળ",
    scholarly: "શાસ્ત્રીય",
    refrain: "↻ ધ્રુવપદ",
    close: "બંધ કરો",
    reset: "અક્ષરનું કદ મૂળ કરો",
    /** @param {string} pct */
    size: function (pct) {
      return "અક્ષરનું કદ " + pct + "%";
    },
  },
  // Dhrupad once or after every verse (js/features/dhrupad-button.js)
  dhrupad: {
    once: "ધ્રુપદ એક વાર બતાવ્યું",
    every: "દરેક કડી પછી ધ્રુપદ",
  },
  // Settings (js/features/settings-panel.js)
  settings: {
    /** @param {string} why */
    failed: function (why) {
      return "ફેરફાર પૂરો થઈ શક્યો નહીં (" + why + ")";
    },
  },
  // The full-screen picture (js/features/picture-viewer.js)
  pictureViewer: {
    hint: "મોટું કરવા બે આંગળીથી પહોળું કરો અથવા બે વાર દબાવો",
  },
  // Offline use and Check for updates (js/features/offline.js): Settings → About
  offline: {
    state: { idle: "ઑફલાઇન માટે તૈયાર", save: "ઑફલાઇન માટે સાચવે છે…", off: "સાચવેલી નકલ વપરાય છે" },
    // the version line in Settings → About: what Check for updates found (under the version), and the round
    // button's name in each state
    update: {
      check: "અપડેટ માટે તપાસો",
      busy: "નવી આવૃત્તિ શોધે છે…",
      ok: "તમારી પાસે સૌથી નવી આવૃત્તિ છે",
      off: "ઇન્ટરનેટ નથી · ફરી પ્રયત્ન માટે દબાવો",
      restart: "સચવાઈ ગઈ. ઍપ બંધ કરીને ફરી ખોલો",
      failed: "નવી આવૃત્તિ સચવાઈ નહીં · ફરી પ્રયત્ન માટે દબાવો",
    },
    button: {
      check: "અપડેટ માટે તપાસો",
      busy: "તપાસે છે…",
      ok: "ફરી તપાસો",
      off: "ફરી પ્રયત્ન કરો",
      restart: "અપડેટ કેવી રીતે પૂરું કરવું",
      failed: "ફરી પ્રયત્ન કરો",
    },
    version: "આવૃત્તિ",
    how: "કેવી રીતે?",
    // How? after an update saved on Safari, iPhone or iPad: how to close the app and open it again, for each device
    finish: {
      title: "અપડેટ પૂરું કરો",
      /** @param {string} v the new version ("1.39.3") */
      saved: function (v) {
        return "આવૃત્તિ " + v + " આ ઉપકરણ પર સચવાઈ ગઈ";
      },
      device: "તમારું ઉપકરણ",
      kept: "તમારી સેટિંગ્સ જેમ છે તેમ રહેશે.",
      ok: "સમજાયું",
      close: "બંધ કરો",
      iphone: {
        s1: "સ્ક્રીનના તળિયેથી ઉપર સરકાવીને થોભો",
        h1: "ખુલ્લી ઍપ બાજુબાજુમાં દેખાશે.",
        s2: "આ ઍપને ઉપર સરકાવીને બંધ કરો",
        h2: "અથવા સાઇટ ત્યાં ખુલ્લી હોય તો Safari. કંઈ ખોવાતું નથી.",
        s3: "હોમ સ્ક્રીન પર તેનું આઇકન દબાવો",
        h3: "તે નવી આવૃત્તિ સાથે ખૂલશે.",
      },
      ipad: {
        s1: "સ્ક્રીનના તળિયેથી ઉપર સરકાવીને થોભો",
        h1: "હોમ બટનવાળા iPad પર તેને બે વાર દબાવો.",
        s2: "આ ઍપને ઉપર સરકાવીને બંધ કરો",
        h2: "અથવા સાઇટ ત્યાં ખુલ્લી હોય તો Safari. કંઈ ખોવાતું નથી.",
        s3: "હોમ સ્ક્રીન પર તેનું આઇકન દબાવો",
        h3: "તે નવી આવૃત્તિ સાથે ખૂલશે.",
      },
      mac: { s1: "બંધ કરવા ⌘Q દબાવો", h1: "Safari, અથવા Dock માં ઉમેરી હોય તો આ ઍપ.", s2: "તેને ફરી ખોલો", h2: "Dock માંથી, અથવા Safari ખોલીને આ સાઇટ." },
    },
    usingSaved: "ઇન્ટરનેટ નથી. સાચવેલી નકલ વાપરીએ છીએ.",
    loading: "નવી આવૃત્તિ, ખૂલે છે…",
    notSaved: "નવી આવૃત્તિ સચવાઈ શકી નહીં. આ જ આવૃત્તિ વપરાશમાં રહેશે.",
    notSavedWhy: "અપડેટ સચવાયું નહીં",
    /** @param {string} v the new version ("v1.37.17") */
    reopen: function (v) {
      return "આવૃત્તિ " + v + " સચવાઈ ગઈ. પૂરું કરવા ઍપ બંધ કરીને ફરી ખોલો.";
    },
  },
  // Search and Recent (js/features/search.js)
  search: {
    /** @param {string} name */
    remove: function (name) {
      return "કાઢો: " + name;
    },
    nothing: "કંઈ મળ્યું નહીં",
    /** @param {number} n -1: 40 or more */
    lines: function (n) {
      return (n < 0 ? "40 કે વધુ" : n) + " પરિણામ";
    },
    /** @param {number} t @param {number} n the lines; -1: 40 or more */
    both: function (t, n) {
      return texts(t) + " અને " + (n < 0 ? "40 કે વધુ" : n) + " લીટી";
    },
    texts: "પાઠ",
    linesHead: "લીટીઓ",
  },
  install: {
    what: "સંકષ્ટ ચતુર્થીની પૂજા અને આરતીઓ, આગલી તારીખ અને ચંદ્રોદય સાથે. ઇન્ટરનેટ વિના પણ ચાલે છે.",
    install: "ઍપ ઇન્સ્ટોલ કરો",
    installDesk: "આ કમ્પ્યુટર પર ઇન્સ્ટોલ કરો",
    oneTap: "એક ટૅપમાં બીજી ઍપની જેમ હોમ સ્ક્રીન પર આવી જાય છે. મફત: ઍપ સ્ટોર નહીં, સાઇન-ઇન નહીં.",
    orMenu: "અથવા બ્રાઉઝરના મેનુમાંથી",
    add: "હોમ સ્ક્રીન પર ઉમેરો",
    addMac: "Dock માં ઉમેરો",
    steps: {
      ios26: [
        'નીચે સરનામાં પટ્ટીમાં {more} દબાવો (અથવા {share} <b lang="en">Share</b> દેખાય તો તે)',
        '{share} <b lang="en">Share</b> દબાવો',
        'નીચે સરકાવી <b lang="en">Add to Home Screen</b> દબાવો (અથવા પહેલાં <b lang="en">View More</b>)',
        '<b lang="en">Open as Web App</b> ચાલુ રાખી <b lang="en">Add</b> દબાવો',
      ],
      ios: ["સ્ક્રીનની નીચે {share} દબાવો", 'નીચે સરકાવી <b lang="en">Add to Home Screen</b> દબાવો', 'ઉપર જમણે <b lang="en">Add</b> દબાવો'],
      ipad: ["ઉપર જમણે {share} દબાવો", '<b lang="en">Add to Home Screen</b> દબાવો', '<b lang="en">Add</b> દબાવો'],
      iosBrowser: ["ઉપર જમણે, સરનામા પાસે {share} દબાવો", '<b lang="en">Add to Home Screen</b> દબાવો (ન દેખાય તો નીચે સરકાવો)', '<b lang="en">Add</b> દબાવો'],
      android: ["ઉપર જમણે {menu} દબાવો", '<b lang="en">Install app</b> કે <b lang="en">Add to Home screen</b> દબાવો', '<b lang="en">Install</b> દબાવો'],
      samsung: ["નીચે જમણે {lines} દબાવો", '<b lang="en">Add page to</b>, પછી <b lang="en">Home screen</b> દબાવો', '<b lang="en">Add</b> દબાવો'],
      androidFirefox: ["ઉપર જમણે {menu} દબાવો", '<b lang="en">Add app to Home screen</b> દબાવો', '<b lang="en">Add</b> દબાવો'],
      desktop: ["સરનામા પટ્ટીના જમણા છેડે ઇન્સ્ટોલ ચિહ્ન ક્લિક કરો, અથવા બ્રાઉઝરનું મેનુ ખોલો", '<b lang="en">Install</b> ક્લિક કરો'],
      mac: ['મેનુ બારમાં <b lang="en">File</b> અથવા Safari ટૂલબારમાં {share} ક્લિક કરો', '<b lang="en">Add to Dock…</b>, પછી <b lang="en">Add</b> ક્લિક કરો'],
    },
    safariFirst: "પહેલાં આ પાનું Safari માં ખોલો",
    safariWhy: "આ ઍપનું પોતાનું બ્રાઉઝર હોમ સ્ક્રીન પર ઍપ ઉમેરી શકતું નથી. Safari થોડા ટૅપમાં ઉમેરે છે.",
    safariOld: '⋯ કે હોકાયંત્ર ચિહ્ન દબાવી <b lang="en">Open in Safari</b> પસંદ કરો. અથવા લિંક કૉપિ કરી Safari માં પેસ્ટ કરો.',
    openSafari: "Safari માં ખોલો",
    chromeFirst: "પહેલાં આ પાનું Chrome માં ખોલો",
    chromeWhy: "આ ઍપનું પોતાનું બ્રાઉઝર ઍપ ઇન્સ્ટોલ કરી શકતું નથી. Chrome એક ટૅપમાં કરે છે.",
    openChrome: "Chrome માં ખોલો",
    copy: "લિંક કૉપિ કરો",
    copied: "લિંક કૉપિ થઈ: બ્રાઉઝરની સરનામા પટ્ટીમાં પેસ્ટ કરો",
    firefox: "Firefox ઍપ ઇન્સ્ટોલ કરી શકતું નથી. આ પાનું Chrome, Edge કે Safari માં ખોલો, અથવા નીચેના કોડથી ફોનમાં લો.",
    phone: "ફોનમાં જોઈએ છે?",
    phoneHow: "ફોનનો કૅમેરા આ કોડ સામે ધરો: એ ફોન માટેનાં પગલાં સાથે આ જ પાનું ખૂલશે.",
    done: "હોમ સ્ક્રીન પર આવી ગયું",
    doneHow: "ત્યાંથી ખોલો: ઇન્ટરનેટ વિના પણ ચાલે છે.",
    added: "મેં ઉમેર્યું",
    addedHow: "હવે હોમ સ્ક્રીન પરના તેના ચિહ્નથી ખોલો: ઇન્ટરનેટ વિના પણ ચાલે છે.",
    later: "હમણાં નહીં, બ્રાઉઝરમાં જ વાંચો",
    close: "બંધ કરો",
  },
  // Share (js/features/share.js): the message for the group chat
  share: {
    tip: "\nલિંક ખોલો: ઍપ ફોનમાં કેવી રીતે લેવી તે ત્યાં જ બતાવે છે.",
    /** @param {string} title */
    plain: function (title) {
      return title;
    },
    temple: " · પૂજા સાંજે 7:00–8:30, ભારતીય હિંદુ મંદિર, પૉવેલ",
    /** @param {string} ang @param {string} date @param {string} temple @param {string} rise */
    next: function (ang, date, temple, rise) {
      return ang + "Sankathara Chaturthi: " + date + temple + (rise ? " · ચંદ્રોદય " + rise : "");
    },
    /** @param {string} url */
    link: function (url) {
      return "\nઆરતીઓ: " + url;
    },
    copied: "સંદેશની નકલ થઈ",
  },
  // Print (js/features/print.js): the Print pop-up in the menu language, the printout's own words in its language
  print: {
    langs: { mr: "મરાઠી", kn: "કન્નડ", te: "તેલુગુ", gu: "ગુજરાતી", en: "અંગ્રેજી" },
    portrait: "ઊભું",
    landscape: "આડું",
    both: "બંને",
    /** @param {string} l1 @param {string} l2 */
    stacked: function (l1, l2) {
      return "ઊભું: ઉપર " + l1 + ", નીચે " + l2;
    },
    side: "આડું, બાજુ બાજુમાં",
    preview: "પહેલા પાનાની ઝલક",
    /** @param {string} paper */
    use: function (paper) {
      return paper + " વાપરો";
    },
    cancel: "રદ કરો",
    linkCopied: "લિંકની નકલ થઈ: તેને Safari માં ચોંટાડો",
    pick: "ઓછામાં ઓછો એક પાઠ પસંદ કરો",
    /** @param {number} n */
    about: function (n) {
      return "આશરે " + n + (+n === 1 ? " પાનું" : " પાનાં");
    },
    onceHint: "સૌથી ઓછાં પાનાં: ધ્રુપદ ઉપર એક વાર.",
    /** @param {number} n */
    everyHint: function (n) {
      return +n > 0 ? "ગવાય તેમ: ‘એક વાર’ કરતાં આશરે " + n + (+n === 1 ? " પાનું" : " પાનાં") + " વધુ." : "ગવાય તેમ દરેક કડી પછી ધ્રુપદ.";
    },
    upHint: "એક ભાષા માટે શ્રેષ્ઠ: પાને સૌથી વધુ લખાણ.",
    /** @param {number} n */
    landHint: function (n) {
      return +n > 0 ? "મોટી પંક્તિઓ: આશરે " + n + (+n === 1 ? " પાનું" : " પાનાં") + " વધુ." : "મોટી, પહોળી પંક્તિઓ.";
    },
    /** @param {string} l2 */
    sideHint: function (l2) {
      return "દરેક પંક્તિની બાજુમાં તેની " + l2 + " પંક્તિ, મેળમાં.";
    },
    // the cover and the closing page of a printout of more than one text (js/print/write.js)
    /** How many texts @param {number} n */
    texts: function (n) {
      return n + " પાઠ";
    },
    sources: "સ્ત્રોત",
    /** The day it was printed @param {string} d */
    printed: function (d) {
      return "મુદ્રણ: " + d;
    },
  },
  // The page's own words (index.html: data-w="page.…"); {icon} is the icon written in the page
  // Go to (js/features/where.js): the top bar's title in a long text or a session, and its sheet (#goto)
  goto: {
    title: "અહીં જાઓ",
    here: "તમે અહીં છો",
    /** @param {string} where  the text and the places the reading is in */
    open: function (where) {
      return "અહીં જાઓ: " + where;
    },
    /** @param {string} name  a heading or a text of the session */
    more: function (name) {
      return name + " માંનાં સ્થાનો બતાવો";
    },
    /** @param {string} n  the verse number typed */
    none: function (n) {
      return "શ્લોક " + n + " અહીં નથી";
    },
  },
  page: {
    appAddToHomeScreen: 'ઍપ<span class="sr"> (હોમ સ્ક્રીન પર ઉમેરો)</span>',
    share: "શેર કરો",
    qrCode: 'QR<span class="sr"> કોડ</span>',
    help: "મદદ",
    back: "પાછળ",
    recent: "તાજેતરના",
    clear: "સાફ કરો",
    nothingFound: "કંઈ મળ્યું નહીં",
    nothingHint: "ઓછા અક્ષરો અથવા જુદી જોડણી અજમાવો. મરાઠી અને અંગ્રેજી, બંને અક્ષરો ચાલે છે.",
    reading: "વાંચન",
    goTo: "અહીં જાઓ",
    verseNumber: "શ્લોક ક્રમાંક",
    go: "જાઓ",
    screen: "પડદો",
    more: "વધુ",
    preview: "ઝલક",
    languageAndText: "ભાષા અને પાઠ",
    mainLanguage: "મુખ્ય ભાષા",
    largeText: "મોટા અક્ષર",
    secondLanguage: "બીજી ભાષા",
    smallerUnderEachLine: "નાના, દરેક લીટી નીચે",
    show: "બતાવો",
    textSize: "અક્ષરનું કદ",
    textFont: "અક્ષરની શૈલી",
    traditional: "પરંપરાગત",
    modern: "આધુનિક",
    bold: "ઘાટા",
    dhrupad: "ધ્રુપદ",
    once: "એક વાર",
    everyVerse: "દરેક કડી",
    layout: "ગોઠવણ",
    n1Column: "1 સ્તંભ",
    n2Columns: "2 સ્તંભ",
    menusAndButtons: "મેનુ અને બટન",
    theme: "થીમ",
    auto: "આપમેળે",
    light: "આછું",
    sepia: "સેપિયા",
    dark: "ઘેરું",
    highContrast: "વધુ કૉન્ટ્રાસ્ટ",
    // Settings → Reading: a recording played here or in YouTube (js/features/play.js)
    recordings: "રેકોર્ડિંગ",
    playInApp: "ઍપમાં જ વગાડો",
    playInAppHint: "રેકોર્ડિંગ અહીં જ, રચનાની ઉપર વાગે છે. બંધ હોય તો રેકોર્ડિંગ દેખાતાં નથી",
    keepScreenOn: "પડદો ચાલુ રાખો",
    afterLastTouch: "છેલ્લા સ્પર્શ પછી, મિનિટ",
    off: "બંધ",
    about: "વિશે",
    contact: "સંપર્ક",
    termsOfUse: "ઉપયોગની શરતો",
    helpAndHowToUse: "મદદ અને વાપરવાની રીત",
    addToHomeScreen: "હોમ સ્ક્રીન પર ઉમેરો",
    sankatharaChaturthi: "સંકટહર ચતુર્થી",
    scanWithTheCameraTo: "ખોલવા કૅમેરાથી સ્કૅન કરો",
    close: "બંધ કરો",
    whatToPrint: "‹ શું છાપવું",
    printPdf: "છાપો / PDF",
    printBook: "પુસ્તિકા છાપો",
    printTexts: "પાઠ પસંદ કરીને છાપો",
    printBookIntro: "તૈયાર પુસ્તિકા: બધા પાઠ, મુખપૃષ્ઠ અને અનુક્રમણિકા સાથે. તે PDF તરીકે ખૂલે છે; ત્યાંથી છાપો કે મોકલો.",
    printBookOwn: "પોતાના પાઠ પસંદ કરવા <b>પાઠ પસંદ કરીને છાપો</b> વાપરો.",
    whatToPrint2: "શું છાપવું",
    howToPrint: "કેવી રીતે છાપવું",
    language: "ભાષા",
    dhrupad2: 'ધ્રુપદ (<span lang="mr">धृ</span>)',
    once2: "એક વાર",
    page: "પાનું",
    printFont: "છાપવાની અક્ષર શૈલી",
    everyTextStartsOnA: 'લાંબા પાઠ નવા પાને શરૂ થાય છે; ટૂંકા પાઠ એ જ પાને આગળ ચાલે છે. કાગળ: <b class="prpaper">Letter</b>',
    coverAndClosingPage: "મુખપૃષ્ઠ અને છેલ્લું પાનું",
    forLandscapePickItIn: "આડા માટે, Safari ના સંવાદમાં પણ તે જ પસંદ કરો.",
    pickA4PaperInSafari: 'Safari ના સંવાદમાં પણ <span class="przp">A4</span> કાગળ પસંદ કરો.',
    chromePrintsItBest: "Chrome તેને પાન નંબર સાથે સૌથી સારું છાપે છે.",
    safariPrintsSmaller: "Safari થોડું નાનું અને પાન નંબર વગર છાપે છે.",
    recommended: "ભલામણ",
    readyPrintNow: "તૈયાર: હમણાં છાપો",
    openInSafari: "Safari માં ખોલો",
    copyLink: "લિંકની નકલ કરો",
    printingDoesNotOpenFrom:
      "iPhone પર હોમ સ્ક્રીન ઍપમાંથી છાપવાનું ખૂલતું નથી. <b>Safari માં ખોલો</b> દબાવો: તમારી પસંદગીઓ સાથે જશે અને છાપવાનું ત્યાં તૈયાર થશે. Safari ન ખૂલે તો, લિંકની નકલ કરી Safari માં ચોંટાડો.",
    thisBrowserDidNotOpen:
      'આ બ્રાઉઝરે છાપવાનો સંવાદ ખોલ્યો નહીં. બ્રાઉઝરનું <b lang="en">Share</b> બટન દબાવી <b lang="en">Print</b> પસંદ કરો. આ પાનું બીજી ઍપની અંદર ખૂલ્યું હોય તો, <b>Safari માં ખોલો</b> દબાવો: તમારી પસંદગીઓ સાથે જશે.',
    nextHowToPrint: "આગળ: કેવી રીતે છાપવું ›",
    print: "છાપો",
    home: "મુખ્ય પાનું",
    library: "સંગ્રહ",
    chants: "પાઠ",
    books: "પુસ્તકો",
    smaller: " નાનું",
    larger: " મોટું",
    allSettings: "બધી સેટિંગ્સ",
    settings: "સેટિંગ્સ",
    fontThemeLayout: "અક્ષર શૈલી, થીમ, ગોઠવણ",
    defaultSize: "↺ મૂળ કદ",
  },
  // The launch animation (js/features/launch.js): the first opening of the day
  launch: {
    skip: "આગળ વધવા ટૅપ કરો",
  },
  // The language's own name, in its own letters: Settings → Menus and buttons (js/features/settings-panel.js)
  language: {
    name: "ગુજરાતી",
  },
  // Print book, from the Share menu (js/features/print-book.js): each book's pages, and its close button
  printBook: {
    /** @param {number} n */
    pages: function (n) {
      return n + (n === 1 ? " પાનું" : " પાનાં");
    },
    close: "બંધ કરો",
  },
  // The Sankashti line on Home, its place and its dates (js/features/sankashti.js)
  // the Library's Books tab: each book's cloud, for screen readers (js/features/pdfs.js)
  pdfs: {
    saved: "આ ફોનમાં સાચવ્યું",
    online: "ફક્ત ઑનલાઇન",
  },
  sankashti: {
    /** @param {number} wd @param {number} d @param {number} m @param {number} y */
    day: function (wd, d, m, y) {
      return DAYS.gu[wd] + ", " + d + " " + MONTHS.gu[m] + (y ? " " + y : "");
    },
    /** @param {number} h @param {string} mi */
    time: function (h, mi) {
      return (h >= 20 || h < 4 ? "રાત્રે " : h >= 16 ? "સાંજે " : "") + (((h + 11) % 12) + 1) + ":" + mi;
    },
    late: " (મધરાત પછી)",
    yourPlace: "તમારું સ્થાન",
    /** @param {string} place */
    near: function (place) {
      return place + " નજીક";
    },
    noGeo: "આ બ્રાઉઝરમાં સ્થાન મળતું નથી",
    noPlace: "તમારું સ્થાન મળ્યું નહીં",
  },
  welcome: {
    title: "સંકટહર ચતુર્થીમાં સ્વાગત",
    app: "સંકટહર ચતુર્થી",
    points: ["આગામી સંકષ્ટી ચતુર્થી અને આગળની બધી તારીખો", "ઉપવાસ છોડવા માટે તમારા શહેરમાં ચંદ્રોદય", "સાંજના પાઠ: અથર્વશીર્ષ, સ્તોત્રો અને આરતીઓ"],
    facts: ["ઇન્ટરનેટ વિના ચાલે છે", "માહિતી તમારા ફોનમાં જ રહે છે", "ખાતું ખોલવાની જરૂર નથી"],
    first: "પાઠ",
    second: "અને અંગ્રેજી",
    next: "આગળ",
    back: "પાછળ",
    place: "શું આ તમારું શહેર છે?",
    placeNote: "ઉપવાસ છોડવાનો સમય, એટલે કે ચંદ્રોદય, તમે ક્યાં છો તેના પર આધાર રાખે છે. તમારા ફોનના સમય ક્ષેત્ર પરથી અંદાજ કર્યો છે.",
    noPlace: "હજી શહેર નક્કી નથી: નીચેથી પસંદ કરો.",
    /** The next date and its moonrise, as the card writes them @param {string} day @param {string} time */
    nextLine: function (day, time) {
      return "આગામી ચતુર્થી: " + day + " · ચંદ્રોદય " + time;
    },
    mine: "મારું ચોક્કસ સ્થાન વાપરો",
    mineNote: "ચંદ્રોદયનો વધુ ચોક્કસ સમય. ફોન એક જ વાર પૂછશે.",
    city: "અથવા શહેર પસંદ કરો",
    change: "ગમે ત્યારે બદલો",
    changeTip: "ચોક્કસ સ્થાન વાપરવા ચતુર્થીના કાર્ડ પરના શહેર પર ટૅપ કરો.",
    start: "હા, શરૂ કરો",
  },
  // The Sankathara card on Home (js/features/date-card.js)
  card: {
    next: "હવે પછીની સંકટહર ચતુર્થી",
    useLocation: "તારીખ અને ચંદ્રોદય જોવા મારું સ્થાન વાપરો",
    heads: {
      today: "આજે સંકટહર ચતુર્થી",
      tomorrow: "આવતીકાલે સંકટહર ચતુર્થી",
      next: "હવે પછીની ચતુર્થી",
      previous: "પાછલી સંકટહર ચતુર્થી",
      upcoming: "આવનારી સંકટહર ચતુર્થી",
    },
    /** @param {string} t */
    angaraki: function (t) {
      return t.indexOf("સંકટહર") >= 0 ? t.replace("સંકટહર", "અંગારકી સંકટહર") : t.replace("ચતુર્થી", "અંગારકી ચતુર્થી");
    },
    /** @param {string} date */
    today: function (date) {
      return "આજે: " + date;
    },
    /** @param {number} wd @param {number} d @param {number} m @param {number} y */
    fullDate: function (wd, d, m, y) {
      return DAYS.gu[wd] + ", " + d + " " + MONTHS.gu[m] + " " + y;
    },
    monthsShort: MONTHS.gu,
    /** @param {number} d @param {number} m @param {number} y @param {number} wd */
    chip: function (d, m, y, wd) {
      return d + " " + MONTHS.gu[m] + " " + y + ", " + DAYS.gu[wd];
    },
    chipAng: ", અંગારકી",
    more: "વધુ તારીખો",
    dates: "સંકટહર ચતુર્થીની તારીખો",
    back: "↩ હવે પછીની તારીખ",
    addAll: "બધી કૅલેન્ડરમાં ઉમેરો",
    older: "‹ ગયા વર્ષની તારીખો",
    addOne: "કૅલેન્ડરમાં ઉમેરો",
    // the count under the card's ring (js/features/date-card.js): how far the date shown is from today
    /** @param {number} n */
    ringDays: function (n) {
      return n + " દિવસ";
    },
    ringToday: "આજે",
    ringTomorrow: "આવતીકાલે",
    /** @param {number} n */
    ringAgo: function (n) {
      return n === 1 ? "ગઈકાલે" : n + " દિવસ પહેલાં";
    },
    /** @param {number} n */
    inDays: function (n) {
      return n + " દિવસમાં";
    },
    /** @param {string} time */
    moonrise: function (time) {
      return "ચંદ્રોદય " + time;
    },
    useMy: "મારું સ્થાન વાપરો",
    updateMy: "મારું સ્થાન તાજું કરો",
    open: "કાર્ડ ખોલો",
    fold: "કાર્ડ વાળી દો",
    /** the time left before the moonrise, in the moonrise chip on the day @param {number} h @param {number} m */
    moonLeft: function (h, m) {
      return (h > 0 ? h + " કલાક " : "") + m + " મિનિટમાં";
    },
    downloadedOne: "કૅલેન્ડર ફાઇલ ડાઉનલોડ થઈ; ઘટના ઉમેરવા તેને ખોલો",
    downloadedAll: "કૅલેન્ડર ફાઇલ ડાઉનલોડ થઈ; ઘટનાઓ ઉમેરવા તેને ખોલો",
  },
  // Wikipedia, named for screen readers (js/core/wiki.js wikiLabel)
  wiki: {
    mr: "મરાઠી વિકિપીડિયા",
    hi: "હિન્દી વિકિપીડિયા",
    en: "અંગ્રેજી વિકિપીડિયા",
    kn: "કન્નડ વિકિપીડિયા",
    te: "તેલુગુ વિકિપીડિયા",
    gu: "વિકિપીડિયા",
    tab: "નવા ટૅબમાં ખૂલશે",
  },
  // The words the site adds to a text (js/strings/en.js)
  text: {
    refrainWord: "ધ્રુપદ",
    refrainHow: "(દરેક કડી પછી ગાવું)",
    version: "પાઠભેદ",
    // who sings, in a text marked with it: the switch under the heading (solo or group), the part this person sings,
    // and each turn's label (js/features/who-sings.js)
    who: {
      sing: "ગાયન",
      solo: "સોલો",
      group: "સમૂહ",
      part: "મારો ભાગ",
      lead: "ગાયક",
      chorus: "કોરસ",
      together: "સર્વ",
    },
    refrainNote: "↻ ધ્રુપદ",
    prev: "પાછલું",
    next: "આગલું",
    by: "રચના :",
    // a name in a sentence, at {name}, so each language puts it where it goes
    attributed: "{name} ની રચના મનાય છે",
    also: "(આમની રચના પણ મનાય છે : {name})",
    compiledBy: "સંકલન :",
    traditional: "પરંપરાગત",
    // the card at the top of a text with a recording: "Listen: Jagjit Singh" (js/text/content.js listenCards())
    listen: "સાંભળો",
    lang: { sa: "સંસ્કૃત", mr: "મરાઠી", hi: "હિન્દી" },
  },
  // Play mode (js/features/play.js), as in js/strings/en.js
  play: {
    playAll: "બધું સાંભળો",
    /** @param {string} n @param {string} all */
    playAllNote: function (n, all) {
      return all + " માંથી " + n + " નું રેકોર્ડિંગ છે · બાકીના છોડી દેવાશે";
    },
    bar: "પ્લેયર",
    /** @param {string} i @param {string} n */
    playing: function (i, n) {
      return n + " માંથી " + i + " વાગી રહ્યું છે";
    },
    /** @param {string} i @param {string} n */
    paused: function (i, n) {
      return "અટકાવ્યું · " + n + " માંથી " + i;
    },
    /** @param {string} name */
    next: function (name) {
      return "પછી: " + name;
    },
    last: "છેલ્લું",
    prev: "પાછલું",
    pause: "અટકાવો",
    resume: "વગાડો",
    nextButton: "આગળનું",
    stop: "બંધ કરો",
    /** @param {string} who */
    here: function (who) {
      return "અહીં જ સાંભળો: " + who;
    },
    stopped: "બંધ કર્યું · આગળ સાંભળવા ▶ દબાવો",
    /** @param {string} names */
    skipped: function (names) {
      return "રેકોર્ડિંગ નથી, છોડ્યું: " + names;
    },
    /** @param {string} name */
    cant: function (name) {
      return name + " અત્યારે વાગતું નથી: આગળનું વગાડે છે";
    },
    locked: "ફોન લૉક થતાં અટક્યું · આગળ સાંભળવા ▶ દબાવો",
    tap: "શરૂ કરવા ▶ દબાવો",
    /** @param {string} n */
    done: function (n) {
      return "બધાં " + n + " રેકોર્ડિંગ પૂરાં થયાં";
    },
    noYouTube: "YouTube ખૂલ્યું નહીં: ઇન્ટરનેટ ચાલુ છે?",
  },
};
