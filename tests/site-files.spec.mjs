// The file list in js/parts.js is shared by the page ("Check for updates") and the service worker (the
// offline copy), but the page itself loads files from its own <link> and <script> tags. These checks keep
// the two in step, so a new style or script file is never missing from the offline copy.
// Also the size budget: what a first visit downloads.
import { firstDownload, mb } from "./tools/download-size.mjs";
import { test, expect } from "@playwright/test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { siteParts } from "./helpers.mjs";
import { IDS } from "./content-files.mjs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const parts = siteParts();

test("index.html loads the styles listed in js/parts.js, in the same order", () => {
  const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]);
  expect(links).toEqual(parts.css);
});

test("index.html loads the scripts listed in js/parts.js, in the same order", () => {
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  expect(scripts).toEqual(parts.scripts);
  const modules = [...html.matchAll(/<script type="module" src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  expect(modules).toEqual(["js/main.js"]);
  const preload = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((m) => m[1]);
  expect(preload, "modulepreload links").toEqual(parts.modules);
});

test("js/parts.js lists every part of the site script, and main.js imports each one", () => {
  const files = ["core", "text", "features", "print", "store", "strings"].flatMap((d) =>
    readdirSync(new URL(`../js/${d}/`, import.meta.url))
      .filter((f) => f.endsWith(".js"))
      .map((f) => `js/${d}/${f}`),
  );
  expect([...parts.modules].sort()).toEqual(["js/main.js", ...files].sort());
  const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
  const imported = [...main.matchAll(/from "\.\/([^"]+)"/g)].map((m) => "js/" + m[1]);
  // every part with start-up work is imported by main.js (the others are imported by the parts that use them)
  for (const f of imported) expect(parts.modules).toContain(f);
});

test("every file in js/parts.js exists", () => {
  const missing = [...parts.css, ...parts.scripts, ...parts.modules, ...parts.content, ...parts.fonts, ...parts.images].filter(
    (f) => !existsSync(new URL("../" + f, import.meta.url)),
  );
  expect(missing).toEqual([]);
});

test("js/parts.js lists the texts in content/library.json, so every text is kept for offline use", () => {
  // and the list of the Library's books (content/pdfs.json), not the books themselves (each is kept once opened), as in
  // Nitya Upasana
  expect(parts.content).toEqual([
    "content/library.json",
    "content/wiki.json",
    "content/credits.json",
    "content/routines.json",
    "content/pdfs.json",
    ...IDS.map((id) => "content/texts/" + id + ".txt"),
  ]);
  for (const f of parts.content) expect(parts.all).toContain(f);
});

test("js/parts.js keeps every picture the page shows for offline use", () => {
  // the pictures and icons named in index.html (link previews' https addresses aside)
  const named = [...html.matchAll(/(?:src|href|data-src)="([^":]+\.(?:png|webp))"/g)].map((m) => m[1]);
  expect(named.length).toBeGreaterThan(3);
  for (const f of named) expect(parts.images).toContain(f);
  // the manifest's app icons exist
  const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8"));
  for (const i of manifest.icons) expect(existsSync(new URL("../" + i.src, import.meta.url)), i.src).toBe(true);
});

// What a first visit downloads, compressed as a server sends it (gzip, file by file). Each limit is a little above the
// size when it was set, so the site can't grow by much unnoticed: when a change needs more, raise the limit in the same
// change and say why. (Set 2026-10-29: scripts 138 KB, styles 49 KB, index.html 19 KB. Then the menu words moved to
// js/strings/ in both languages: scripts 145 KB, index.html 18 KB. Scripts raised 2026-10-30 to 170 KB for the
// Kannada, Telugu and Gujarati menus, js/strings/kn.js, te.js and gu.js: 163 KB then. Raised 2026-10-30 to 185 KB for
// the month line on the date card, js/core/panchang.js and panchang-names.js from Nitya Upasana: 178 KB then. Raised
// 2026-10-31 to 195 KB for the Print pop-up's hints and page count in five languages, js/print/pages.js: 189.2 KB
// then; 200 KB since 2026-11-10: the JSDoc types the type checks need, in every script: 196.8 KB then; 211 KB since
// 2026-11-14: Go to, js/text/outline.js and js/features/where.js from Nitya Upasana, their words in five languages:
// 210.6 KB with them on a Mac; 212.5 KB since 2026-11-14: the tucked bars' pill saying where the reading is and
// opening Go to, as in Nitya Upasana: 211.54 KB then on a Mac (211.27 KB on CI). Styles
// raised 2026-10-30 to 55 KB for More dates a row a year on iPads and beside the card on desktops: 52.3 KB then; on
// 2026-10-31 to 58 KB for Nitya Upasana's three text fonts (their faces in every script, Bold's weights): 55.2 KB then.
// index.html raised 2026-11-01 to 22 KB, as it had reached 20.0 KB as CI's Node 22 compresses it (some 70 bytes more
// than Node 25 on a Mac).)
test("the scripts, styles and page stay within their size budget", () => {
  const parts = siteParts();
  const gz = (files) => files.reduce((n, f) => n + gzipSync(readFileSync(new URL("../" + f, import.meta.url))).length, 0);
  // (213 KB since 2026-11-15: the shared js/text/content.js and js/text/load.js read the library as categories with their
  // texts and each text's facts from its own file, 212.7 KB then; 217 KB since 2026-11-15: Wikipedia links in every
  // language, js/core/wiki.js and Wikipedia's names in five languages, 216.3 KB then; 220 KB since 2026-11-15: the
  // credits written from content/credits.json and the site's words around a text in each language's own, 219.9 KB then;
  // 222 KB since 2026-11-15: a text's credit in one line, checked by js/text/format.js, and the page's language in the
  // code (PAGE_LANGUAGE), 220.2 KB then; 223 KB since 2026-11-15: a text's versions (the shared parts) and English's
  // two spellings named in five languages, 222.15 KB then on a Mac; 224 KB since 2026-11-15: the keyboard's / and ← → and the dhrupad's label in two
  // parts, as in Nitya Upasana: 223.2 KB then on a Mac; 225 KB since 2026-11-15: as in Nitya Upasana, on a
  // computer Home, Library and Reading moved into the top bar, and the session title's two lines: 224.46 KB then on a Mac;
  // 230 KB since 2026-11-18: as in Nitya Upasana, the printout as a book, its cover, closing page and ornaments, and
  // their words in five languages: 229.19 KB then on a Mac; 232 KB since 2026-11-18: as in Nitya Upasana, Check for
  // updates waiting for the new version and saying why one could not be saved, in five languages: 230.57 KB then; 239 KB
  // since 2026-11-19: as in Nitya Upasana, the install page (the one way to install for each device and browser) and its
  // words in five languages: 238.16 KB then; 240 KB since 2026-11-19: the label beside its arrow, 239.02 KB then; 243 KB
  // since 2026-11-19: the launch animation, js/features/launch.js and the splash's part, 242.5 KB then; 244 KB since
  // 2026-11-20: Terms of use, js/features/terms.js, in five languages, 243.2 KB then; 250.5 KB since 2026-11-21: as in
  // Nitya Upasana, the welcome, js/features/welcome.js, its town step and its words in five languages, 249.6 KB then; 252
  // KB since 2026-11-22: Home's All | Pooja | Bhajan | Aarti tabs over the evening, in five languages, 251.6 KB then; 257
  // KB since 2026-11-24: who sings, js/features/who-sings.js, the switch, the turns and the printout's key, in five
  // languages, 256.1 KB then; 259 KB since 2026-11-26: as in Nitya Upasana, the Listen card at the top of a text with a
  // recording, and its word in five languages, 258.08 KB then; 270 KB since 2026-11-26:
  // Play mode, js/features/play.js, js/features/youtube.js and js/core/play-queue.js, and its words in five languages,
  // 268.63 KB then; 272 KB since 2026-12-09: Play in the app as a setting (#168) and the Vighneshvara Ashtottara's file
  // in js/parts.js, 270.26 KB then on a Mac; 277 KB since 2026-12-09: as in Nitya Upasana, the Library's Books tab with
  // the printed book, js/core/pdfs.js and js/features/pdfs.js, and its words in five languages, 276.08 KB then on a Mac; 280 KB since 2026-12-09:
  // a bhajan printed each line once, js/text/printed-once.js, 278.92 KB then on a Mac; 281 KB since 2026-12-11: as in
  // Nitya Upasana, the printout as the printed book, the dhrupad's opening words after each verse, 280.31 KB then; 283 KB
  // since 2026-12-13: Print book in the Share menu, js/features/print-book.js, and its words in five languages, 281.70 KB
  // then on a Mac)
  expect(gz([...parts.scripts, ...parts.modules]), "scripts, gzip bytes").toBeLessThanOrEqual(283_000);
  // (58.5 KB since 2026-11-11: the symbols' face and the chosen script's at the head of every font list, Traditional's
  // English and bold faces, as in Nitya Upasana: 58.09 KB then on a Mac; 60.5 KB since 2026-11-13: the bars as floating
  // pills, css/16-floating-bars.css, as in Nitya Upasana: 59.95 KB then; 62 KB since
  // 2026-11-14: Go to, the title saying where and its sheet: 61.35 KB then on a Mac; 63 KB since 2026-11-14: the tucked
  // bars' pill, Go to's card from the top and its title in the middle of a tablet's bar: 62.22 KB then on a Mac;
  // 63.5 KB since 2026-11-15: Settings as in Nitya Upasana (the text behind the top pill covered while a page is open,
  // About under both columns, the preview centred, a sideways phone's rows on one line): 63.22 KB then on a Mac; 64.5 KB
  // since 2026-11-15: the phone and iPad review, as in Nitya Upasana: the bottom bar's words, a sideways phone's Library,
  // the centred two-language title: 64.2 KB then on a Mac; 66 KB since 2026-11-15: as in Nitya Upasana, a
  // computer's top bar holding Home, Library and Reading, and Prev and Next at the text's sides: 65.59 KB then on a Mac;
  // 69 KB since 2026-11-18: as in Nitya Upasana, the printout as a book, css/15-print.css, and the Print pop-up's Cover
  // switch: 68.08 KB then on a Mac; 70 KB since 2026-11-19: as in Nitya Upasana, the install page: 69.19 KB then; 71 KB
  // since 2026-11-19: the launch animation and the maker and version at the splash's foot, 70.19 KB then; 72 KB since
  // 2026-11-21: as in Nitya Upasana, the welcome's two full-screen steps, 71.45 KB then; 74.5 KB since 2026-11-24: as in
  // Nitya Upasana, who sings, the switch, the group view's turns and their printout, 73.92 KB then on a Mac; 75.5 KB since
  // 2026-11-24 too: the pill shown while the page scrolls as the singing choices and the Reading sheet's rows, 74.8 KB
  // then on a Mac)
  // (76.5 KB since 2026-11-26: as in Nitya Upasana, the Listen card at the top of a text with a recording, 75.83 KB then
  // on GitHub's; 78 KB since 2026-11-26: Play mode, its button, video and bar, 77.02 KB then on a Mac; 79 KB since
  // 2026-12-11: as in Nitya Upasana, the printout as the printed book, 78.42 KB then on a Mac)
  expect(gz(parts.css), "styles, gzip bytes").toBeLessThanOrEqual(79_000);
  // (22.5 KB since 2026-11-19: as in Nitya Upasana, the install page and Help's iOS 26 picture: 22.04 KB then; 23 KB
  // since 2026-11-20: the maker's line with Contact and Terms of use, and the Terms dialog, 22.68 KB then; 24 KB since
  // 2026-11-21: the welcome's two steps and Help on them, 23.4 KB then; 25 KB since 2026-11-24: as in Nitya Upasana, who
  // sings, the pill's singing choices with their drawings and the Reading sheet's rows, 24.2 KB then)
  // 25.5 KB since 2026-12-09: the QR code at the highest error correction, with Ganesha in its middle (tools/qr.mjs);
  // 26 KB since 2026-12-09: the Library's tabs Chants | Books and Help on the printed book, 25.64 KB then; 26.5 KB since
  // 2026-12-13: Print book in the Share menu, its sheet and Help on it, 26.07 KB then; 27 KB since 2026-12-13 too: Help
  // brought up to date (recordings, who sings, the printout), 26.68 KB then
  expect(gz(["index.html"]), "index.html, gzip bytes").toBeLessThanOrEqual(27_000);
});

// The Content-Security-Policy in _headers (Cloudflare Pages sends it; tests/serve.mjs too, so every test runs under it):
// files from this site only, and never an inline script
test("every file carries the Content-Security-Policy: this site only, no inline scripts", async ({ request }) => {
  for (const path of ["./", "sw.js", "js/main.js"]) {
    const csp = (await request.get(path)).headers()["content-security-policy"] || "";
    expect(csp, path).toContain("default-src 'self'");
    // two exceptions: YouTube's player for Play mode (Satish, 2026-11-26: js/features/youtube.js), its script from
    // www.youtube.com and the player on youtube-nocookie.com, and Cloudflare Web Analytics, which counts visits
    // (2026-12-26); nothing else from elsewhere
    expect(csp, path).toMatch(/script-src 'self' https:\/\/www\.youtube\.com https:\/\/static\.cloudflareinsights\.com(;|$)/);
    expect(csp, path).toMatch(/connect-src 'self' https:\/\/cloudflareinsights\.com(;|$)/);
    expect(csp, path).toMatch(/frame-src 'self' blob: https:\/\/www\.youtube-nocookie\.com(;|$)/);
  }
});

// Type checks (npm run types) cover only the files that start with "// @ts-check" (tests/tsconfig.json). Every script
// has it now; a new file starts with it too (CLAUDE.md). The list of files waiting for it stays empty.
const UNCHECKED = [];

test("every script is type-checked", () => {
  const all = readdirSync(new URL("../js/", import.meta.url), { recursive: true })
    .map(String)
    .filter((f) => f.endsWith(".js"))
    .map((f) => "js/" + f.split("\\").join("/"));
  const unchecked = all.filter((f) => !readFileSync(new URL("../" + f, import.meta.url), "utf8").startsWith("// @ts-check")).sort();
  expect(unchecked, "files without // @ts-check on their first line").toEqual(UNCHECKED);
});

// The layers (js/README.md): core, text and store are the ground the features stand on, so they never import a feature
// or the printout; a feature that needs to know is told through a page event ("nitya-fold"). The parts that only
// start things up or show things are features.
test("core, text and store import no feature", () => {
  const low = readdirSync(new URL("../js/", import.meta.url), { recursive: true })
    .map((f) => String(f).split("\\").join("/"))
    .filter((f) => /^(core|text|store)\/.*\.js$/.test(f));
  const up = low.flatMap((f) =>
    [...readFileSync(new URL("../js/" + f, import.meta.url), "utf8").matchAll(/^import [^;]*? from "([^"]+)";/gms)]
      .map((m) => m[1])
      .filter((m) => /\/(features|print)\//.test(m))
      .map((m) => f + " → " + m),
  );
  expect(up).toEqual([]);
});

// Every script, style file and test suite is described in its README (2026-11-11: a test suite had gone undescribed),
// so a new file comes with its line there (CLAUDE.md: "When a part or a file changes, update js/README.md or
// css/README.md in the same change")
test("every script, style file and test suite is named in its README", () => {
  const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
  // (the test suites sit at the top of tests/, which the test runner also writes into while it runs: no deeper there)
  const list = (dir, re) =>
    readdirSync(new URL("../" + dir, import.meta.url), { recursive: dir !== "tests/" })
      .map(String)
      .filter((f) => re.test(f));
  const missing = (doc, dir, re) => list(dir, re).filter((f) => !read(doc).includes(f.replace(/\\/g, "/")));
  expect(missing("js/README.md", "js/", /^(?!strings\/).*\.js$/), "js/README.md").toEqual([]);
  expect(missing("css/README.md", "css/", /\.css$/), "css/README.md").toEqual([]);
  expect(missing("tests/README.md", "tests/", /^[^/]+\.spec\.mjs$/), "tests/README.md").toEqual([]);
});

// The suites the other engines run are named in playwright.config.mjs (ENGINE, FLOWS): a suite renamed there would
// quietly stop running outside Chromium, so every name must be a suite that exists (2026-11-11)
test("every suite the other engines are given exists", () => {
  const config = readFileSync(new URL("./playwright.config.mjs", import.meta.url), "utf8");
  const names = [...config.matchAll(/\/\(([a-z|-]+)\)\\\.spec/g)].flatMap((m) => m[1].split("|"));
  expect(names.length).toBeGreaterThan(10);
  const suites = readdirSync(new URL("./", import.meta.url)).filter((f) => f.endsWith(".spec.mjs"));
  expect(names.filter((n) => !suites.includes(n + ".spec.mjs"))).toEqual([]);
});

// CI's jobs all run at once only while there are at most 20 (a free account's limit, .github/workflows/tests.yml);
// each browser's shards numbered 1/n … n/n, none left out, so every test still runs
test("CI's test jobs fit in the jobs run at once, and each browser's shards cover all its tests", () => {
  const ci = readFileSync(new URL("../.github/workflows/tests.yml", import.meta.url), "utf8");
  const shards = [...ci.matchAll(/projects: "?([a-z,]+)"?, shard: (\d+)\/(\d+)/g)].map((m) => [m[1], +m[2], +m[3]]);
  const others = [...ci.matchAll(/^ {2}[a-z-]+:\n {4}runs-on/gm)].length - 1;
  expect(shards.length + others).toBeLessThanOrEqual(20);
  for (const [p, , n] of shards)
    expect(
      shards
        .filter((s) => s[0] === p)
        .map((s) => s[1])
        .sort((a, b) => a - b),
      p,
    ).toEqual(Array.from({ length: n }, (_, i) => i + 1));
});

// DOWNLOAD-SIZE.md and Help say how much a phone downloads (tests/tools/download-size.mjs, npm run sizes): still true,
// within 5%, so a change that makes the site much bigger or smaller says so there too
test("DOWNLOAD-SIZE.md and Help still give the download size", () => {
  const { total } = firstDownload();
  const written = readFileSync(new URL("../DOWNLOAD-SIZE.md", import.meta.url), "utf8");
  const md = Number((/## The first time: about ([\d.]+) MB/.exec(written) || [])[1]);
  expect(Math.abs(md * 1e6 - total) / total, "DOWNLOAD-SIZE.md is out of date: cd tests && npm run sizes").toBeLessThan(0.05);
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const help = Number((/<span data-size="first">([\d.]+)<\/span>/.exec(html) || [])[1]);
  expect(Math.abs(help * 1e6 - total) / total, "Help's download size (index.html, data-size) is out of date: " + mb(total) + " MB").toBeLessThan(0.05);
});

// The developer files are not handed out by the site (Satish, 2026-11-20): Cloudflare Pages serves every file in the
// repository, so each document, dotfile and test is sent to the app by _redirects, and nothing the app loads is
const repoFiles = (dir = "") =>
  readdirSync(new URL("../" + dir, import.meta.url), { withFileTypes: true }).flatMap((e) => {
    const p = dir + e.name;
    if (e.name === ".git" || e.name === ".DS_Store" || p === "tests") return p === "tests" ? ["tests/"] : [];
    return e.isDirectory() ? repoFiles(p + "/") : [p];
  });
test("_redirects keeps the documents, dotfiles and tests off the site, and nothing the app uses", () => {
  const rules = readFileSync(new URL("../_redirects", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => l.trim().split(/\s+/));
  for (const r of rules) expect(r.slice(1), r[0]).toEqual(["/", "301"]);
  const covered = (p) => rules.some(([from]) => (from.endsWith("/*") ? p.startsWith(from.slice(1, -1)) : p === from.slice(1)));
  const files = repoFiles();
  const dev = files.filter((f) => f.endsWith(".md") || /(^|\/)\./.test(f) || f === "tests/");
  expect(
    dev.filter((f) => !covered(f)),
    "not in _redirects",
  ).toEqual([]);
  expect(
    files.filter((f) => covered(f) && !dev.includes(f)),
    "the app's own files",
  ).toEqual([]);
});
