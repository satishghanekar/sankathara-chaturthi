// The site's QR code (#qrm in index.html; the printout's closing page uses the same one): the address with ?add, at
// the highest error correction, with the Home button's Ganesha (#ash) drawn in a white circle in the middle, in black
// and white (Satish, 2026-12-09, mock-up B); since 2026-12-13 larger and in the title's maroon, in a thin maroon ring
// ("can the ganesha in the QR code be made bigger and more prominent", mock-up D). The circle covers about 11% of the
// code, well inside the 30% that level H can lose; tests/interactions.spec.mjs reads the code on the page to be sure it
// still scans, and the printed book's cover has the same code (tools/book/ornaments.mjs).
// Run from tests/: node tools/qr.mjs. It writes the code into index.html in place of the one there.
import { readFileSync, writeFileSync } from "node:fs";
import QR from "qrcode";

const ADDRESS = "https://sankathara-chaturthi.pages.dev/?add";
const page = new URL("../../index.html", import.meta.url);
let html = readFileSync(page, "utf8");
const ash = /<button type="button" id="ash"[^>]*><svg[^>]*>(.*?)<\/svg>/.exec(html);
if (!ash) throw new Error("index.html: no Home button (#ash) to take Ganesha from");

const q = QR.create(ADDRESS, { errorCorrectionLevel: "H" }),
  n = q.modules.size,
  dark = (x, y) => q.modules.data[y * n + x];
const c = n / 2,
  hole = 7, // the cleared circle's radius, in squares
  MAROON = "#7b1113",
  g = 2 * hole - 2.2; // Ganesha's width, in squares, inside the ring
const cleared = (x, y) => Math.hypot(x + 0.5 - c, y + 0.5 - c) < hole + 0.5;
// each row's dark squares as runs, as the code was written before
let d = "";
for (let y = 0; y < n; y++)
  for (let x = 0; x < n; x++) {
    if (!dark(x, y) || cleared(x, y) || (x && dark(x - 1, y) && !cleared(x - 1, y))) continue;
    let w = 1;
    while (x + w < n && dark(x + w, y) && !cleared(x + w, y)) w++;
    d += `M${x} ${y}h${w}v1h-${w}z`;
  }
const r = (v) => +v.toFixed(2);
const svg =
  `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" width="100%" height="100%" role="img" aria-label="QR code for ${ADDRESS}">` +
  `<rect x="-4" y="-4" width="${n + 8}" height="${n + 8}" fill="#fff"/><path fill="#000" shape-rendering="crispEdges" d="${d}"/>` +
  `<circle cx="${r(c)}" cy="${r(c)}" r="${hole}" fill="#fff"/>` +
  `<circle cx="${r(c)}" cy="${r(c)}" r="${hole - 0.45}" fill="none" stroke="${MAROON}" stroke-width="0.5"/>` +
  `<g transform="translate(${r(c - g / 2)} ${r(c - g / 2 + 0.2)}) scale(${r(g / 24)})" fill="none" stroke="${MAROON}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${ash[1]}</g></svg>`;
const old = /(<div class="qri">)<svg[\s\S]*?<\/svg>/;
if (!old.test(html)) throw new Error("index.html: no QR code (.qri) to replace");
html = html.replace(old, (_, a) => a + svg);
writeFileSync(page, html);
console.log(`QR code ${n}×${n}, written into index.html`);
