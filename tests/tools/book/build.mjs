// The printed book (पुस्तिका): the evening's texts in Devanagari only, A4 pages, as a Word file (for Google
// Docs) and a PDF (Word on a Mac renders it, ./topdf.sh). Satish, 2026-12-08/09: the Atharvashirsha set as the
// Shivanjali book is; the bhajans each line once, as printed bhajan books are and as the app prints them
// (js/text/printed-solo.js, one rule for both); a footer on every page with the text's name
// and credit and the page number in Devanagari; a contents page with page numbers; the Vighneshvara Ashtottara two
// names a line, just before the first aarti; no leading spaces. Satish, 2026-12-13 ("make the ganesha bigger and do
// all of them"): the app's Ganesha, larger, in place of the lotus (ornaments.mjs), the Atharvashirsha's lines no longer
// stretched edge to edge, the Ashtottara's names in two even columns where they fit the page (the Devanagari book), the
// footer a little larger with the page number between gold dots. Later that day the cover and the last page took the
// Shivanjali books' look (the temple's red border and logo), Aarti Jai Jagdish Hare moved to the last page as on the
// temple's booklets, with a notes page before it.
// Run from tests/: npm run book. It writes tools/book/out/book.docx and book.pdf. The English book, the same texts in
// their everyday English lines (EB Garamond, page numbers in digits): npm run book -- en, book-en.docx and book-en.pdf.
// The contents' page numbers are read back from the PDF (each text's first page has its large title) and, when they
// changed, the book is built once more with them.
// The PDF is then copied into the app, content/pdfs/sankatahara-chaturthi.pdf (or -en.pdf), with its pages and size in
// content/pdfs.json, for the Library's Books tab (js/features/pdfs.js); commit both, with a new version.
import * as D from "docx";
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { pdfInfo } from "../pdf-info.mjs";

const HERE = new URL("./", import.meta.url);
const R = new URL("../../../", import.meta.url);
const OUT = new URL("out/", HERE);
mkdirSync(OUT, { recursive: true });
const file = (name) => readFileSync(new URL(name, HERE));
const { parseText } = await import(new URL("js/text/format.js", R).href);
const { marked, printedSolo } = await import(new URL("js/text/printed-solo.js", R).href);
const J = (f) => JSON.parse(readFileSync(new URL("content/" + f, R), "utf8"));
const credits = J("credits.json");
const EN = process.argv[2] === "en";
const SUFFIX = EN ? "-en" : "";
// the book's own words in each language
const W = EN
  ? {
      om: "|| Om Gam Ganapataye Namah ||",
      title: "Sankatahara Chaturthi",
      kinds: "Mantra · Stotra · Bhajan · Aarti",
      contents: "Contents",
      page: "Page",
      times3: "3 times",
      singer: "Singer: Jagjit Singh (Shri Ganesh, 2005)",
      cover: "Shri Ganesha and the fifteen phases of the moon",
      rule: "ornament",
      scan: "Scan to get the app",
      qr: "QR code: the app's address",
      notes: "Notes",
      edition: "English",
      seal: "Bharatiya Hindu Temple, Columbus, Ohio",
      temple: "Bharatiya Hindu Temple",
      refrain: "|| Om Jai Jagdish Hare ||",
    }
  : {
      om: "॥ ॐ गं गणपतये नमः ॥",
      title: "संकटहर चतुर्थी",
      kinds: "मंत्र · स्तोत्र · भजन · आरती",
      contents: "अनुक्रम",
      page: "पान",
      times3: "३ वेळा",
      singer: "गायक : जगजीत सिंह (श्री गणेश, २००५)",
      cover: "श्री गणेश आणि चंद्राच्या पंधरा कला",
      rule: "नक्षी",
      scan: "ॲपसाठी स्कॅन करा",
      qr: "QR कोड: ॲपचा पत्ता",
      notes: "टिपा",
      edition: "Marathi",
      seal: "भारतीय हिंदू मंदिर, कोलंबस, ओहायो",
      temple: "भारतीय हिंदू मंदिर",
      refrain: "॥ ॐ जय जगदीश हरे ॥",
    };
// the temple's details, as on its own books (the Shivanjali book's first page), and the last page's foot line, the
// same in both books (Satish, 2026-12-13: "January 2027", "keep the donation line")
const ADDRESS = ["Bharatiya Hindu Temple", "3671 Hyatts Road, Powell, OH 43065", "www.columbushindutemple.org", "bht@bhtohio.org · (740) 369-0717"];
const FOOT = ["Suggested donation $10", "January 2027", W.edition + " edition"];
// a line's end marks and a stanza's number, as each language writes them
const END = EN ? /\s*\|{1,2}\s*$/ : /\s*[।॥]\s*$/;
const BAR = EN ? "||" : "॥";

// the evening's texts in the routine's order, the Ashtottara moved to just before the first aarti
const ASHTOTTARA = "stotra-vighneshvara-ashtottara-shatanamavali";
const ids = J("routines.json").evening.texts.filter((x) => x !== ASHTOTTARA);
ids.splice(ids.indexOf("aarti-sukhkarta"), 0, ASHTOTTARA);
// Aarti Jai Jagdish Hare, the evening's last, is the book's last page, as on the temple's own booklets (Satish,
// 2026-12-13), not among the texts inside; the contents list it there
const BACK = "aarti-jai-jagdish-hare";
if (ids.at(-1) !== BACK) throw new Error(`the evening no longer ends with ${BACK}: look at the last page`);

const dn = (n) => (EN ? String(n) : String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]));
const MAROON = "7B1113",
  GOLD = "8A6320",
  INK = "1F1714",
  CREAM = "FBF3E2";
const FONT = EN
  ? { mr: "EB Garamond", hi: "EB Garamond", sa: "EB Garamond", en: "EB Garamond", head: "EB Garamond" }
  : { mr: "Tiro Devanagari Marathi", hi: "Tiro Devanagari Hindi", sa: "Tiro Devanagari Sanskrit", head: "Tiro Devanagari Marathi" };
const FONT_FILES = EN
  ? [["EBGaramond-Regular.ttf", "EB Garamond"]]
  : [
      ["TiroDevanagariMarathi-Regular.ttf", FONT.mr],
      ["TiroDevanagariHindi-Regular.ttf", FONT.hi],
      ["TiroDevanagariSanskrit-Regular.ttf", FONT.sa],
    ];
const LANG = EN ? "en-US" : "mr-IN";
// A4 pages (Satish, 2026-12-11: "make it A4", printed at home on both sides and punched): the book first set on
// half-letter pages, every size and gap here as it was there, times S, so a page reads as before, only larger
const S = 1.25;
const z = (n) => Math.round(n * S);
/** a paragraph's spacing, its gaps and line height scaled @param {{ before?: number, after?: number, line?: number }} o */
const zs = (o) => ({ ...o, ...Object.fromEntries(["before", "after", "line"].filter((k) => typeof o[k] === "number").map((k) => [k, z(o[k])])) });
const C = D.AlignmentType;
const f = (n) => ({ ascii: n, hAnsi: n, cs: n, eastAsia: n });
const run = (text, font, pt, color = INK) =>
  new D.TextRun({ text, font: f(font), size: Math.round(pt * 2 * S), color, language: { value: LANG, bidirectional: LANG } });
const img = (name, w, h, alt) =>
  new D.ImageRun({ type: "png", data: file(name), transformation: { width: z(w), height: z(h) }, altText: { name: alt, title: alt, description: alt } });
const para = (children, o = {}) => new D.Paragraph({ children, alignment: C.CENTER, spacing: zs({ before: 0, after: 0 }), ...o, keepLines: true });

// a line as printed: " // " always breaks; a long one breaks at its own marked places (¦)
const seg = new Intl.Segmenter("hi", { granularity: "grapheme" });
const len = (s) => [...seg.segment(s)].length;
function rows(orig, max, hard = true) {
  const out = [];
  for (const part of hard ? orig.split(/\s*¦?\s*\/\/\s*/) : [orig.replace(/\s*¦?\s*\/\/\s*/g, " ")]) {
    if (len(part.replace(/¦/g, "")) <= max) {
      out.push(part.replace(/¦/g, "").trim());
      continue;
    }
    let cur = "";
    for (const p of part.split("¦")) {
      if (cur && len(cur + p) > max) {
        out.push(cur.trim());
        cur = p;
      } else cur += p;
    }
    out.push(cur.trim());
  }
  return out.filter(Boolean);
}
// the credit in Marathi or English, as the app writes it (content/credits.json)
function credit(raw) {
  if (EN) return creditEn(raw);
  const m = /^credit: (.*)$/m.exec(raw);
  if (!m) return [];
  const [main, also] = m[1].split(", also ");
  const [who, det] = main.split(" | ");
  const [role, key] = who.split(" ");
  const full = (p) => p.name.mr + (p.time ? ` (${p.time.mr})` : "");
  if (role === "traditional") return ["पारंपरिक"];
  if (role === "source") return [credits.sources[key].name.mr + (det ? ` (${det})` : "")];
  const p = credits.people[key];
  const out = [role === "author" ? "रचना : " + full(p) : role === "attributed" ? p.name.mr + " यांचे मानले जाते" : "संकलन : " + p.name.mr + " " + (det || "")];
  if (also) out.push(`(अशीही मान्यता : ${credits.people[also].name.mr})`);
  return out;
}
function creditEn(raw) {
  const m = /^credit: (.*)$/m.exec(raw);
  if (!m) return [];
  const [main, also] = m[1].split(", also ");
  const [who, , det] = main.split(" | ");
  const [role, key] = who.split(" ");
  const full = (p) => p.name.en + (p.time ? ` (${p.time.en})` : "");
  if (role === "traditional") return ["Traditional"];
  if (role === "source") return [credits.sources[key].name.en + (det ? ` (${det})` : "")];
  const p = credits.people[key];
  const out = [role === "author" ? "By " + full(p) : role === "attributed" ? "Attributed to " + p.name.en : "Compiled by " + p.name.en + " " + (det || "")];
  if (also) out.push(`(also credited to ${credits.people[also].name.en})`);
  return out;
}
// one font size for every text, 14 pt in both books, as the Shivanjali books' Sanskrit (Satish, 2026-12-09)
const PT = { default: 14 };
// a text that would spill its last lines onto a page of their own has its rows a little closer and the gaps between its
// verses smaller, the font the same (Satish, 2026-12-11: 33 pages to 29); the English book breaks in other places
const TIGHT = EN
  ? { "bhajan-ganapati-aaj-padharo": 0.9, "aarti-shankar": 0.86, "aarti-dattatreya": 0.86, "aarti-vitthal": 0.84 }
  : {
      "bhajan-gananayakaya": 0.84,
      "stotra-vighneshvara-ashtottara-shatanamavali": 0.84,
      "aarti-shankar": 0.86,
      "aarti-dattatreya": 0.86,
      "aarti-dnyaneshwar": 0.85,
      "vedic-chant-atharvashirsha": 0.96,
    };
const BREAK = { "stotra-ganesha-pancharatnam": [4] };
// A4, 25 mm on both sides of every page (Satish, 2026-12-11): room for the holes whichever side they are punched on,
// printed on one side of the paper or both, and every page alike. The text width, twips:
const WIDE = 11906 - 2 * 1417;
const margin = { top: 964, bottom: 1077, left: 1417, right: 1417, header: 425, footer: 475 };
const page = { size: { width: 11906, height: 16838 }, margin };

const printed = []; // every line of the texts printed, checked at the end
const problems = [];
const all = ids.map((id, i) => {
  const raw = readFileSync(new URL("content/texts/" + id + ".txt", R), "utf8");
  return { id, n: i + 1, t: parseText(raw, id), raw, credit: credit(raw) };
});
for (const x of all) {
  if (x.id === "bhajan-vande-ganapati") x.t = { ...x.t, title: "वंदे गणपति विघ्नविनाशन" };
  // the CD names Jagjit Singh as the singer, not the lyricist
  if (["bhajan-vande-ganapati", "bhajan-ganapati-bappa-morya"].includes(x.id)) x.credit = [W.singer];
  // a bhajan marked with who sings whole, as its solo singer sings it, as the app's printout prints it: every verse as
  // written and numbered, no refrain box, the lines everyone sings red (js/text/printed-solo.js, the same rule for both)
  x.bhajan = marked(x.t);
  x.t = printedSolo(x.t);
}
// the English book: every line its English line, every title its English title (the Devanagari kept, src, for the checks)
if (EN)
  for (const x of all)
    x.t = {
      ...x.t,
      title: x.id === "bhajan-vande-ganapati" ? "Vande Ganapati Vighnavinashan" : x.t.titleEn || x.t.title,
      language: "en",
      blocks: x.t.blocks.map((b) => ({ ...b, lines: b.lines.map((l) => ({ ...l, src: l.orig, orig: l.en })) })),
    };

const texts = all.filter((x) => x.id !== BACK),
  back = all.find((x) => x.id === BACK);
// one page for notes between the last text and the last page, so that the last page, printed on both sides, is the
// back of the last sheet (Satish, 2026-12-13: "option 2", until one more page of something is found)
const NOTES = 1;

// each line's printed width (twips), measured with the real fonts, so a text's column is centred as one block
const br = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : { channel: "chrome" });
const pg = await br.newPage();
await pg.setContent(
  "<style>" + FONT_FILES.map(([a, n]) => `@font-face{font-family:"${n}";src:url(data:font/ttf;base64,${file(a).toString("base64")})}`).join("") + "</style>",
);
const widths = (list, font, pt) =>
  pg.evaluate(
    async ([list, font, pt]) => {
      await document.fonts.load(`100px "${font}"`, "क");
      const c = document.createElement("canvas").getContext("2d");
      c.font = `100px "${font}"`;
      return list.map((t) => Math.ceil((c.measureText(t).width / 100) * pt * 20));
    },
    [list, font, pt * S],
  );

async function body(x) {
  const t = x.t,
    { id } = x,
    lang = FONT[t.language] || FONT.mr,
    pt = PT[id] || PT.default,
    out = [];
  if (t.layout === "prose") {
    // as in the Shivanjali book: the title between dandas, all black, first lines stepped in, wide even lines, no gaps
    out.push(
      new D.Paragraph({
        heading: D.HeadingLevel.HEADING_1,
        alignment: C.CENTER,
        keepNext: true,
        spacing: zs({ before: 60, after: 60 }),
        children: [run(BAR + " " + t.title + " " + BAR, lang, 22, "000000")],
      }),
    );
    const paras = [];
    t.blocks.forEach((b, i) => {
      if (i && b.kind !== "stanza" && b.lines[0].orig === t.blocks[0].lines[0].orig) return; // the book does not repeat भद्रं कर्णेभिः at the end
      let words = b.lines
        .map((l) => {
          printed.push(l.src || l.orig);
          return l.orig
            .replace(/¦/g, "")
            .replace(/\s*\/\/\s*/g, " ")
            .trim();
        })
        .join(" ");
      const join = i === 1 || (b.kind === "stanza" && !b.para && paras.at(-1).kind === "stanza");
      if (i === 1) words = words.replace(EN ? /^\|\| / : /^॥ /, ""); // the opening शान्तिः runs on after the verse's own ॥
      if (join) paras.at(-1).s += " " + words;
      else paras.push({ kind: b.kind, s: words });
    });
    // no break inside सग्ंहिता (Word joins ग्ं and ह into a wrong conjunct), nor before a danda or a verse's number
    const nb = (v) =>
      EN
        ? v.replace(/ (?=\|)/g, "\u00a0").replace(/\|\| (?=\d)/g, "||\u00a0")
        : v
            .replace(/ग्ं(?=ह)/g, "ग्ं\u200c")
            .replace(/ (?=[।॥])/g, "\u00a0")
            .replace(/॥ (?=[०-९])/g, "॥\u00a0")
            .replace(/^॥ /, "॥\u00a0");
    for (const p of paras) {
      const short = p.s.startsWith(BAR);
      out.push(
        new D.Paragraph({
          children: [run(nb(p.s), lang, pt, "000000")],
          // the lines end where they end, not stretched to both edges (2026-12-11 to 12-13 they were, as the Shivanjali
          // book): stretched Devanagari opens wide uneven gaps between words
          alignment: short ? C.CENTER : C.LEFT,
          indent: short ? undefined : { firstLine: z(480) },
          widowControl: false,
          spacing: zs({ before: 0, after: 0, line: Math.round((EN ? 440 : 690) * (TIGHT[id] || 1)), lineRule: D.LineRuleType.EXACT }),
        }),
      );
    }
    return out;
  }
  out.push(
    new D.Paragraph({
      heading: D.HeadingLevel.HEADING_1,
      alignment: C.CENTER,
      keepNext: true,
      spacing: zs({ before: 120, after: 10 }),
      children: [run(t.title, lang, EN ? (t.title.length > 28 ? 21 : 24) : t.title.length > 20 ? 23 : 26, MAROON)],
    }),
  );
  // who wrote it is in every page's footer, so not under the title as well
  out.push(para([img("rule.png", 150, 25, W.rule)], { keepNext: true, spacing: zs({ before: 30, after: 70 }) }));
  const every = t.refrain === "every-verse";
  const asWritten = t.stanzaNumbers === "as-written" || t.layout === "lines";
  const lines = t.layout === "lines";
  const head = every
    ? t.blocks
        .find((b) => b.kind === "dhrupad")
        .lines[0].orig.split(EN ? /[|,]/ : /[।,]|॥/)[0]
        .replace(/¦/g, "")
        .trim()
    : "";
  // a refrain's first line too long for one cue line (गणपति आज पधारो श्री रामजी की धुन में): its words up to 30 letters
  let cue = head;
  if (head.length > 36) {
    // whole words from the start, stopping at the first that would pass 30 letters
    const words = head.split(" ");
    cue = words[0];
    for (const w of words.slice(1)) {
      if ((cue + " " + w).length > 30) break;
      cue += " " + w;
    }
  }
  const blocks = [];
  // in English, a pair of names too wide for the page goes on two rows
  const tooWide = new Set();
  if (EN && lines) {
    // measured as printed: the last row of a group with its number after it
    const all = t.blocks.flatMap((b) => b.lines.map((l, i) => [l.orig, i === b.lines.length - 1 ? ` ${BAR} ${dn(b.n)} ${BAR}` : ""]));
    (
      await widths(
        all.map(([s, n]) => s + n),
        lang,
        pt,
      )
    ).forEach((w, i) => w > WIDE - 150 && tooWide.add(all[i][0]));
  }
  t.blocks.forEach((b, bi) => {
    if (b.kind === "note" || b.kind === "dhrupad-repeated" || b.repeated) return;
    // a one-line dhrupad printed only after the verses (refrain-on-paper: after-verses, आरती ज्ञानराजा): no box at the top
    if (t.refrainOnPaper && b.kind === "dhrupad") return b.lines.forEach((l) => printed.push(l.src || l.orig));
    // (a bhajan's blocks are its verses, an opening sung once among them: none is a box)
    const box = !x.bhajan && b.kind !== "stanza",
      ls = [];
    let bl = b.lines;
    if (id === "aarti-ghalin-lotangan" && box) bl = bl.slice(0, 2); // written three times there: once, and "३ वेळा"
    bl.forEach((l, li) => {
      printed.push(l.src || l.orig);
      // a names-list two names a line; the one too long for that, alone
      const long = (l.src || l.orig).includes("शैलेन्द्र") || tooWide.has(l.orig);
      const rs = lines ? (long ? l.orig.split(EN ? /(?<=\|) (?=Om)/ : /(?<=।) (?=ॐ)/) : [l.orig]) : rows(l.orig, EN ? 58 : 44); // letters a row (35 and 46 on the half-letter page)
      rs.forEach((r, ri) => {
        let s = r;
        // the dhrupad's box says it is the dhrupad: no "॥ धृ. ॥" (|| Dhr. ||) at its end, as the aarti books mark it
        // without a box, a plain ॥ instead (Satish, 2026-12-11)
        if (box) s = s.replace(EN ? /\s*\|\|\s*Dhr\.\s*\|\|\s*$/ : /\s*॥\s*धृ\.\s*॥\s*$/, " " + BAR);
        if (li === bl.length - 1 && ri === rs.length - 1 && b.kind === "stanza" && !asWritten) s = s.replace(END, "") + ` ${BAR} ${dn(b.n)} ${BAR}`;
        // in English, never a "|" or a verse's number alone at the start of a line
        ls.push({ s: EN ? s.replace(/ (?=\|)/g, "\u00a0").replace(/\| (?=\d)/g, "|\u00a0") : s, all: !!l.who });
      });
    });
    if (id === "aarti-ghalin-lotangan" && box) ls.push({ s: W.times3, small: true });
    blocks.push({ b, bi, ls, box });
  });
  // every line from the same edge, the column centred on the page by its widest line
  const all = blocks.flatMap((k) => k.ls),
    ws = await widths(
      all.map((l) => l.s),
      lang,
      pt,
    );
  all.forEach((l, i) => (l.w = ws[i]));
  // a names-list's pairs in two even columns: every second name starts at the same place (Satish, 2026-12-13)
  const PAIR = EN ? /(?<=\|) (?=Om)/ : /(?<=।) (?=ॐ)/;
  let col = 0;
  const pairs = lines ? all.filter((l) => PAIR.test(l.s)) : [];
  if (pairs.length) {
    pairs.forEach((l) => ([l.a, l.b] = l.s.split(PAIR)));
    const wa = await widths(
        pairs.map((l) => l.a),
        lang,
        pt,
      ),
      wb = await widths(
        pairs.map((l) => l.b),
        lang,
        pt,
      );
    col = Math.max(...wa) + z(300);
    // (only when the two columns fit the page: the English names are too long for it, so they stay as they were)
    if (col + Math.max(...wb) <= WIDE) pairs.forEach((l, i) => (l.w = col + wb[i]));
    else pairs.forEach((l) => (l.a = l.b = undefined));
  }
  const left = Math.max(0, Math.round((WIDE - Math.max(...all.map((l) => l.w))) / 2));
  // a names-list's last name alone (॥ १११ ॥) never starts a page: the group before it goes with it
  const lastAlone = lines && blocks.length > 1 && blocks.at(-1).ls.length === 1 ? blocks.at(-2).bi : -1;
  blocks.forEach(({ b, bi, ls, box }) => {
    const pb = (BREAK[id] || []).includes(bi);
    ls.forEach((l, i) => {
      const end = i === ls.length - 1;
      const o = { keepNext: !end || bi === lastAlone || (every && b.kind === "stanza"), pageBreakBefore: pb && i === 0, alignment: C.LEFT };
      const k = TIGHT[id] || 1;
      // (a bhajan's verses further apart, as there is no cue between them: Satish, 2026-12-11, "extra line spacing")
      const gap = lines ? 150 : x.bhajan ? 200 : 60;
      o.spacing = zs({ before: i === 0 && bi > 0 ? Math.round(gap * k * k) : 0, after: 0, line: Math.round((lines ? 300 : 252) * k) });
      if (box) {
        const e = { style: D.BorderStyle.SINGLE, size: 8, color: "B98A3A", space: 5 },
          side = { style: D.BorderStyle.SINGLE, size: 4, color: CREAM, space: 7 };
        Object.assign(o, { border: { top: e, bottom: e, left: side, right: side }, shading: { type: D.ShadingType.CLEAR, fill: CREAM, color: "auto" } });
        o.spacing = zs({ before: i === 0 && bi > 0 ? Math.round(160 * k) : 0, after: end ? Math.round(130 * k) : 0, line: Math.round(264 * k) });
      }
      o.indent = { left, right: box ? Math.max(0, left - 200) : 0 };
      if (l.small) o.alignment = C.CENTER; // "३ वेळा" centred in its box (Satish, 2026-12-11)
      // a bhajan's lines sung by everyone red, as the dhrupad is ("highlight the chorus part in red")
      if (l.a) {
        o.tabStops = [{ type: D.TabStopType.LEFT, position: left + col }];
        out.push(para([run(l.a, lang, pt, INK), new D.TextRun({ children: [new D.Tab()] }), run(l.b, lang, pt, INK)], o));
      } else out.push(para([run(l.s, lang, l.small ? 10.5 : pt, box || l.all ? MAROON : INK)], o));
    });
    if (every && b.kind === "stanza") {
      // the dhrupad's cue after every stanza, centred between gold dandas: its opening words and "…", no word
      // "ध्रुपद" before them (Satish, 2026-12-11: the dandas and the dots say it, as bhajan books print it)
      const mid = ["aarti-sukhkarta", "aarti-shendur-laal-chadhayo", "aarti-devi"].includes(id);
      const roomy = x.bhajan || ["stotra-ganesha-pancharatnam", "aarti-jai-ganesh-deva"].includes(id);
      const size = roomy ? 12.5 : mid ? 11.5 : 11;
      out.push(
        para(
          [
            run(BAR + "  ", lang, size, GOLD),
            run(t.refrainOnPaper ? head : cue + " …", lang, size, MAROON) /* the whole line, a one-line dhrupad only after the verses */,
            run("  " + BAR, lang, size, GOLD),
          ],
          {
            spacing: zs({
              before: Math.round((roomy || mid ? 110 : 75) * (TIGHT[id] || 1)),
              after: Math.round((roomy || mid ? 190 : 115) * (TIGHT[id] || 1) ** 2),
            }),
          },
        ),
      );
    }
  });
  return out;
}

// (no mark at a text's end: every text starts on a page of its own here, and one pushed five full pages onto a second)
const piece = body;

const pieces = new Map();
for (const x of texts) pieces.set(x, await piece(x));
await br.close();

const none = { style: D.BorderStyle.NONE, size: 0, color: "auto" };
// Shivanjali's red border round the whole page (frame.jpg, A4 at 300 dpi, white inside: a JPEG a third the size of
// a see-through PNG), behind the words, on the cover and the last
// page (Satish, 2026-12-13: "take a look at Branding from Shivanjali 1st page")
const frame = () =>
  new D.ImageRun({
    type: "jpg",
    data: file("frame.jpg"),
    transformation: { width: 794, height: 1123 },
    floating: {
      horizontalPosition: { relative: D.HorizontalPositionRelativeFrom.PAGE, offset: 0 },
      verticalPosition: { relative: D.VerticalPositionRelativeFrom.PAGE, offset: 0 },
      behindDocument: true,
      allowOverlap: true,
    },
    altText: { name: "", title: "", description: "" },
  });
// a table with no lines, its cells' words at their foot @param {number[]} widths @param {any[][]} cells
const plain = (widths, cells, align, valign = D.VerticalAlign.BOTTOM) =>
  new D.Table({
    borders: D.TableBorders.NONE,
    width: { size: widths.reduce((a, b) => a + b), type: D.WidthType.DXA },
    columnWidths: widths,
    rows: [
      new D.TableRow({
        cantSplit: true,
        children: cells.map(
          (kids, i) =>
            new D.TableCell({
              width: { size: widths[i], type: D.WidthType.DXA },
              verticalAlign: valign,
              margins: { top: 0, bottom: 0, left: 0, right: 0 },
              // paragraphs as they are, or the words and pictures of one paragraph
              children: kids.every((k) => k instanceof D.Paragraph) ? kids : [para(kids, { alignment: align[i] })],
            }),
        ),
      }),
    ],
  });

// the last page (Satish, 2026-12-13, mock-up B): Aarti Jai Jagdish Hare as the temple's booklets print it, each verse on
// two lines with the refrain at the end of the second, the temple's logo at both top corners, its credit, the temple,
// and the foot line; in the same red border as the cover
function lastPage() {
  const t = back.t,
    lang = FONT[t.language] || FONT.mr;
  const strip = (l) =>
    l.orig
      .replace(/¦/g, "")
      .replace(/\s*\/\/\s*/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const verses = t.blocks.filter((b) => b.kind === "stanza");
  const out = [
    para([frame()]),
    plain(
      [z(1000), WIDE - 2 * z(1000), z(1000)],
      [[img("seal.png", 62, 62, W.seal)], [run(W.refrain.replace(/[॥|]/g, "").trim(), lang, 18, MAROON)], [img("seal.png", 62, 62, W.seal)]],
      [C.LEFT, C.CENTER, C.RIGHT],
      D.VerticalAlign.CENTER,
    ),
  ];
  verses.forEach((b, i) => {
    // the verse's own lines, the refrain line (the last) left out: it ends the second line instead
    const own = b.lines.filter((l) => !/^(ॐ जय जगदीश हरे|Om Jai Jagdish Hare)\s*[॥|]+$/.test(l.orig.trim()));
    for (const l of b.lines) printed.push(l.src || l.orig);
    own.forEach((l, k) =>
      out.push(
        para([run(k === own.length - 1 ? strip(l).replace(END, "") + " " + W.refrain : strip(l), lang, EN ? 8.7 : 10.3)], {
          spacing: { before: k === 0 && i ? 90 : 0, after: 0, line: EN ? 385 : 405, lineRule: D.LineRuleType.EXACT },
        }),
      ),
    );
  });
  out.push(para([run(back.credit[0] || "", FONT.mr, 7.8, GOLD)], { spacing: { before: 40, after: 120 } }));
  out.push(
    para([
      new D.ImageRun({
        type: "jpg",
        data: file("temple.jpg"),
        transformation: { width: 500, height: 209 },
        altText: { name: W.temple, title: W.temple, description: W.temple },
      }),
    ]),
  );
  return out;
}

function build(starts) {
  // Shivanjali's look (Satish, 2026-12-13, mock-up C): its red border, the temple's logo at the top, the title, the
  // picture, and at the foot the temple's address, the book's language in the middle and the QR code at the right,
  // "Scan to get the app" under it a link to the page that adds the app
  const cover = [
    para([frame(), img("seal.png", 80, 80, W.seal)], { spacing: { before: 120, after: 0 } }),
    para([run(W.title, FONT.head, EN ? 30 : 35, MAROON)], { spacing: zs({ before: 40, after: 20 }) }),
    para([run(W.kinds, FONT.mr, 13, GOLD)], { spacing: zs({ before: 0, after: 200 }) }),
    para([img("cover.png", 470, 470, W.cover)]),
  ];
  const coverFoot = new D.Footer({
    children: [
      plain(
        [3700, WIDE - 7400, 3700],
        [
          ADDRESS.map((a, i) => para([run(a, FONT.mr, i ? 8.6 : 10, i ? INK : MAROON)], { alignment: C.LEFT })),
          [run(W.edition, FONT.mr, 10, MAROON)],
          [
            para([img("qr.png", 64, 64, W.qr)], { alignment: C.RIGHT }),
            para([new D.ExternalHyperlink({ link: "https://sankathara-chaturthi.pages.dev/?add", children: [run(W.scan, FONT.mr, 7.4, GOLD)] })], {
              alignment: C.RIGHT,
              spacing: { before: 30, after: 0 },
            }),
          ],
        ],
        [C.LEFT, C.CENTER, C.RIGHT],
      ),
    ],
  });
  const backFoot = new D.Footer({
    children: [
      plain(
        [WIDE / 3, WIDE / 3, WIDE / 3],
        FOOT.map((w) => [run(w, FONT.mr, 9, GOLD)]),
        [C.LEFT, C.CENTER, C.RIGHT],
      ),
    ],
  });
  // lines to write on, under the page's own title and ornament
  const notes = [
    para([run(W.notes, FONT.head, 26, MAROON)], { spacing: zs({ before: 120, after: 10 }) }),
    para([img("rule.png", 150, 25, W.rule)], { spacing: zs({ before: 30, after: 70 }) }),
    // rows of a table, each with a line under it (lines under paragraphs side by side Word joins into one box)
    new D.Table({
      borders: D.TableBorders.NONE,
      width: { size: WIDE, type: D.WidthType.DXA },
      columnWidths: [WIDE],
      rows: Array.from(
        { length: 18 },
        () =>
          new D.TableRow({
            height: { value: 680, rule: D.HeightRule.EXACT },
            children: [
              new D.TableCell({
                width: { size: WIDE, type: D.WidthType.DXA },
                borders: { top: none, left: none, right: none, bottom: { style: D.BorderStyle.SINGLE, size: 4, color: "D8C9A8" } },
                children: [para([])],
              }),
            ],
          }),
      ),
    }),
  ];
  const c = (w, kids, align, pad, under, span) =>
    new D.TableCell({
      width: { size: w, type: D.WidthType.DXA },
      columnSpan: span,
      verticalAlign: D.VerticalAlign.BOTTOM,
      margins: { top: pad, bottom: pad || 20, left: 60, right: 60 },
      borders: { top: none, left: none, right: none, bottom: under ? { style: D.BorderStyle.SINGLE, size: 6, color: "B98A3A" } : none },
      children: [para(kids, { alignment: align, keepNext: !!under })],
    });
  // one list in reading order under a gold line, with the page each text starts on; rows close enough for all
  // twenty texts on one page
  const contents = [
    para([run(W.contents, FONT.head, 26, MAROON)], { spacing: zs({ before: 0, after: 20 }) }),
    para([img("rule.png", 150, 25, W.rule)], { spacing: zs({ before: 60, after: 80 }) }),
    new D.Table({
      borders: D.TableBorders.NONE,
      width: { size: WIDE, type: D.WidthType.DXA },
      columnWidths: [z(800), WIDE - 2 * z(800), z(800)],
      rows: [
        new D.TableRow({
          cantSplit: true,
          children: [c(WIDE - z(800), [], C.LEFT, 0, true, 2), c(z(800), [run(W.page, FONT.mr, 11, GOLD)], C.RIGHT, 0, true)],
        }),
        ...[...texts, back].map(
          (x, i) =>
            new D.TableRow({
              cantSplit: true,
              children: [
                c(z(800), [run(dn(x.n), FONT.mr, 13.5, GOLD)], C.CENTER, 28),
                c(WIDE - 2 * z(800), [run(x.t.title, FONT.mr, 13.5)], C.LEFT, 28),
                c(z(800), [run(starts[i] ? dn(starts[i]) : "", FONT.mr, 13.5)], C.RIGHT, 28),
              ],
            }),
        ),
      ],
    }),
  ];
  const type = D.SectionType.NEXT_PAGE;
  // the same footer on every inside page: a thin black line, the words below it, the page number in Devanagari
  // (no title at the top of a page a text carries on to: the footer names it, Satish, 2026-12-13)
  const lined = (children, words) => ({
    properties: {
      page: {
        ...page,
        margin: { ...margin, top: 850, bottom: z(1240) },
        pageNumbers: { formatType: EN ? D.NumberFormat.DECIMAL : D.NumberFormat.HINDI_NUMBERS },
      },
      type,
    },
    footers: { default: foot(words) },
    children,
  });
  // the footer, its words a little larger and the page number between gold dots (Satish, 2026-12-13)
  const foot = (words) =>
    new D.Footer({
      children: [
        para([run(words, FONT.mr, 10.5, "000000")], { border: { top: { style: D.BorderStyle.SINGLE, size: 4, color: "000000", space: 3 } } }),
        para([
          run("•   ", FONT.mr, 10, GOLD),
          new D.TextRun({
            children: [D.PageNumber.CURRENT],
            font: f(FONT.mr),
            size: z(24),
            color: "000000",
            language: { value: EN ? "en-US" : "hi-IN", bidirectional: EN ? "en-US" : "hi-IN" },
          }),
          run("   •", FONT.mr, 10, GOLD),
        ]),
      ],
    });
  return new D.Document({
    title: W.title,
    creator: "",
    description: "",
    fonts: FONT_FILES.map(([a, name]) => ({ name, data: file(a) })),
    styles: {
      default: {
        document: { run: { font: f(FONT.mr), size: z(27) } },
        heading1: { run: { font: f(FONT.head), size: z(46), color: MAROON }, paragraph: { spacing: zs({ before: 50, after: 10 }), keepNext: true } },
      },
    },
    sections: [
      { properties: { page: { ...page, margin: { ...margin, top: 900, footer: 880, bottom: 2600 } }, type }, footers: { default: coverFoot }, children: cover },
      lined(contents, W.contents),
      ...texts.map((x) => lined(pieces.get(x), [x.t.title, ...x.credit.slice(0, 1)].join(" · "))),
      ...Array.from({ length: NOTES }, () => lined(notes, W.notes)),
      { properties: { page: { ...page, margin: { ...margin, top: 900, footer: 880, bottom: 1500 } }, type }, footers: { default: backFoot }, children: last },
    ],
  });
}

const last = lastPage();

// every line of every text is in the book (the repeated dhrupads and notes aside)
const want = all.flatMap((x) => x.t.blocks.filter((b) => b.kind !== "note").flatMap((b) => b.lines.map((l) => l.src || l.orig)));
const lost = want.filter((w) => !printed.includes(w));
if (lost.length) problems.push("lines never printed: " + JSON.stringify(lost));
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// the page each text starts on: a page with the large title text (over 20pt) near its top
async function startsIn(pdf) {
  const doc = await getDocument({ data: new Uint8Array(readFileSync(pdf)), verbosity: 0 }).promise;
  const out = [];
  for (let i = 3; i <= doc.numPages - NOTES - 1; i++) {
    const p = await doc.getPage(i),
      h = p.view[3];
    const tc = await p.getTextContent();
    if (tc.items.some((it) => it.str.trim() && Math.hypot(it.transform[0], it.transform[1]) > 20 && it.transform[5] > h * 0.8)) out.push(i);
  }
  out.push(doc.numPages);
  return { starts: out, pages: doc.numPages };
}

const KNOWN = new URL(`starts${SUFFIX}.json`, HERE);
let starts = existsSync(KNOWN) ? JSON.parse(readFileSync(KNOWN, "utf8")) : [];
const docx = new URL(`book${SUFFIX}.docx`, OUT),
  pdf = new URL(`book${SUFFIX}.pdf`, OUT);
for (let pass = 1; pass <= 2; pass++) {
  writeFileSync(docx, await D.Packer.toBuffer(build(starts)));
  execFileSync("bash", [new URL("topdf.sh", HERE).pathname, docx.pathname, pdf.pathname], { stdio: "inherit" });
  const got = await startsIn(pdf);
  if (got.starts.length !== texts.length + 1) {
    console.error(`found ${got.starts.length - 1} first pages in the PDF for ${texts.length} texts: look at it`);
    process.exit(1);
  }
  // printed on both sides, the last page must be the back of the last sheet
  if (got.pages % 2) {
    console.error(`${got.pages} pages: an odd number, so the last page would face inwards; change NOTES`);
    process.exit(1);
  }
  if (JSON.stringify(got.starts) === JSON.stringify(starts)) {
    console.log(`${got.pages} pages; the contents' page numbers are right. Written: ${docx.pathname}, ${pdf.pathname}`);
    break;
  }
  starts = got.starts;
  writeFileSync(KNOWN, JSON.stringify(starts) + "\n");
  if (pass === 2) {
    console.error("the page numbers moved again on the second pass: look at the PDF");
    process.exit(1);
  }
  console.log("contents' page numbers updated:", starts.join(", "), "— building again");
}

// the book in the app (the Library's Books tab): the PDF, and its pages and size in content/pdfs.json
const inApp = `pdfs/sankatahara-chaturthi${SUFFIX}.pdf`,
  list = new URL("content/pdfs.json", R);
mkdirSync(new URL("content/pdfs/", R), { recursive: true });
copyFileSync(pdf, new URL("content/" + inApp, R));
const o = JSON.parse(readFileSync(list, "utf8")),
  entry = o.pdfs.find((p) => p.file === inApp);
if (!entry) {
  console.error(`content/pdfs.json has no entry for ${inApp}: add one`);
  process.exit(1);
}
Object.assign(entry, await pdfInfo(inApp));
writeFileSync(list, JSON.stringify(o, null, 1) + "\n");
console.log(`In the app: content/${inApp} (${entry.pages} pages, ${entry.size} bytes). Commit it with a new version.`);
