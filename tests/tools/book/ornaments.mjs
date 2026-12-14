// The book's ornaments, drawn from the Home button's Ganesha (#ash in index.html), as the QR code's middle is
// (tools/qr.mjs): rule.png, Ganesha between two gold lines and dots, under every title and on the contents and
// closing pages (in place of the lotus, Satish, 2026-12-13: "the lotus on the line can change to the app's home page
// ganesha", "make the ganesha bigger"); and qr.png, the site's QR code (#qrm, tools/qr.mjs) for the foot of the cover
// (Satish, 2026-12-13: "Scan to get the app" under it, and the address).
// The book's other pictures are not drawn here: seal.png (the temple's logo, taken from the Shivanjali PDF and trimmed to
// its circle), frame.jpg (the Shivanjali book's red border round a white A4 page, 300 dpi) and temple.jpg (the temple, from
// its Hindi booklet's back page), all 2026-12-13.
// Run from tests/: node tools/book/ornaments.mjs (after node tools/qr.mjs), then npm run book (and -- en).
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const HERE = new URL("./", import.meta.url);
const html = readFileSync(new URL("../../../index.html", import.meta.url), "utf8");
const ash = /<button type="button" id="ash"[^>]*><svg[^>]*>(.*?)<\/svg>/.exec(html);
if (!ash) throw new Error("index.html: no Home button (#ash) to take Ganesha from");
const qr = /<div class="qri">(<svg[\s\S]*?<\/svg>)/.exec(html);
if (!qr) throw new Error("index.html: no QR code (.qri)");
const MAROON = "#7b1113",
  GOLD = "#b5873a";
const ganesha = (x, y, s) =>
  `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="${MAROON}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ash[1]}</g>`;
// 600 × 100: the Ganesha 92 tall (the lotus was 68 in 600 × 76), the lines and dots as before, at its middle
const rule = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="100" viewBox="0 0 600 100">
  <line x1="20" y1="52" x2="228" y2="52" stroke="${GOLD}" stroke-width="4"/><circle cx="240" cy="52" r="5.5" fill="${GOLD}"/>
  <line x1="372" y1="52" x2="580" y2="52" stroke="${GOLD}" stroke-width="4"/><circle cx="360" cy="52" r="5.5" fill="${GOLD}"/>
  ${ganesha(255, 4, 3.75)}</svg>`;

const br = await chromium.launch({ channel: "chrome" });
const code = qr[1].replace('width="100%" height="100%"', 'width="300" height="300"').replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
for (const [name, svg, w, h] of [
  ["rule.png", rule, 600, 100],
  ["qr.png", code, 300, 300],
]) {
  const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 4 });
  await p.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
  await p.screenshot({ path: new URL(name, HERE).pathname, omitBackground: true });
  await p.close();
}
await br.close();
console.log("Written: tools/book/rule.png, tools/book/qr.png");
