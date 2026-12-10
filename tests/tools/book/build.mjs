// The printed book (पुस्तिका): the evening's texts in Devanagari only, half-letter pages, as a Word file (for Google
// Docs) and a PDF (Word on a Mac renders it, ./topdf.sh). Satish, 2026-12-08/09: the Atharvashirsha set as the
// Shivanjali book is; the bhajans without who sings, each line once; a footer on every page with the text's name
// and credit and the page number in Devanagari; a contents page with page numbers and no sections; the Vighneshvara
// Ashtottara two names a line, just before the first aarti; no leading spaces; no closing page.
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
      dhrupad: "Dhrupad: ",
      times3: "3 times",
      singer: "Singer: Jagjit Singh (Shri Ganesh, 2005)",
      cover: "Shri Ganesha and the fifteen phases of the moon",
      rule: "ornament",
    }
  : {
      om: "॥ ॐ गं गणपतये नमः ॥",
      title: "संकटहर चतुर्थी",
      kinds: "मंत्र · स्तोत्र · भजन · आरती",
      contents: "अनुक्रम",
      page: "पान",
      dhrupad: "ध्रुपद : ",
      times3: "३ वेळा",
      singer: "गायक : जगजीत सिंह (श्री गणेश, २००५)",
      cover: "श्री गणेश आणि चंद्राच्या पंधरा कला",
      rule: "नक्षी",
    };
// a line's end marks and a stanza's number, as each language writes them
const END = EN ? /\s*\|{1,2}\s*$/ : /\s*[।॥]\s*$/;
const BAR = EN ? "||" : "॥";

// the evening's texts in the routine's order, the Ashtottara moved to just before the first aarti
const ASHTOTTARA = "stotra-vighneshvara-ashtottara-shatanamavali";
const ids = J("routines.json").evening.texts.filter((x) => x !== ASHTOTTARA);
ids.splice(ids.indexOf("aarti-sukhkarta"), 0, ASHTOTTARA);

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
const C = D.AlignmentType;
const f = (n) => ({ ascii: n, hAnsi: n, cs: n, eastAsia: n });
const run = (text, font, pt, color = INK) =>
  new D.TextRun({ text, font: f(font), size: Math.round(pt * 2), color, language: { value: LANG, bidirectional: LANG } });
const img = (name, w, h, alt) =>
  new D.ImageRun({ type: "png", data: file(name), transformation: { width: w, height: h }, altText: { name: alt, title: alt, description: alt } });
const para = (children, o = {}) => new D.Paragraph({ children, alignment: C.CENTER, spacing: { before: 0, after: 0 }, ...o, keepLines: true });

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

// the bhajans without who sings: the dhrupad, then every other line once. Checked below: every phrase of the
// app's text is here and nothing else, so a change to a bhajan's file stops the build until this is brought in line.
const SIMPLE = {
  "bhajan-ganapati-bappa-morya": [
    ["गणपती बाप्पा मोरया, मंगल मूर्ती मोरया"],
    ["सिद्धिविनायक मोरया, गिरिजानंदन मोरया"],
    ["एकदंत जय मोरया, गौरीसुत मोरया", "जय लंबोदर मोरया, अग्रदेव जय मोरया"],
    ["विघ्नविनाशक मोरया, जय धुमेश्वर मोरया", "गजानना जय मोरया, विद्यावारिधी मोरया"],
    ["सुखकर्ता जय मोरया, दुःखहर्ता जय मोरया", "कृपासिंधु जय मोरया, बुद्धिविधाता मोरया"],
    ["भवानीनंदन मोरया, जय शिवनंदन मोरया", "जय मोदकप्रिय मोरया, अष्टविनायक मोरया"],
  ],
  "bhajan-vande-ganapati": [
    ["वंदे गणपति विघ्नविनाशन, हे लंबोदर गजानना"],
    ["रिद्धि सिद्धि के दाता तुम हो", "हे शशिशेखर नंदना"],
    ["जो ध्यावे वांछित फल पावे", "अग्रदेव तुम्हें वंदना"],
    ["काम क्रोध मद लोभ आदि हरो", "निर्विकार निर्मल मना"],
  ],
  "bhajan-gaiye-ganapati-jagvandan": [
    ["गाइये गणपति जगवंदन", "शंकर सुवन भवानी नंदन"],
    ["सिद्धि सदन गजवदन विनायक", "कृपा सिंधु सुंदर सब लायक"],
    ["मोदक प्रिय मुद मंगल दाता", "विद्या वारिधि बुद्धि विधाता"],
    ["मांगत तुलसीदास कर जोरे", "बसहिं रामसिय मानस मोरे"],
  ],
  // the four from the group's 2025 list (2026-12-09), each line once in the same way
  "bhajan-ganapati-aaj-padharo": [
    ["गणपति आज पधारो श्री रामजी की धुन में"],
    ["गणपति आज पधारो और रिद्धि सिद्धि लाओ", "सुख आनंद बरसाओ श्री रामजी की धुन में", "रामजी की धुन में, श्री रामजी की धुन में"],
    ["हनुमंत आज पधारो देवा पवन वेग से आओ", "बल बुद्धि दे जाओ श्री रामजी की धुन में"],
    ["ब्रम्हाजी पधारो माता ब्रम्हाणी को लाओ", "वेद ज्ञान समझाओ श्री रामजी की धुन में"],
    ["नारद आज पधारो छम छम, छम कर ताल बजाओ", "नारायण गुण गाओ श्री रामजी की धुन में"],
    ["प्रेम मगन हो जाओ भक्तो राम नाम गुण गाओ", "सुर मंदिर में आओ श्री रामजी की धुन में"],
  ],
  "bhajan-tu-sukhkarta": [
    ["तू सुखकर्ता तू दुःखहर्ता विघ्न विनाशक मोरया", "संकटी रक्षी शरण तुला मी, गणपती बाप्पा मोरया", "मंगल मूर्ती मोरया । गणपती बाप्पा मोरया"],
    ["मंगलमूर्ती तू गणनायक, वक्रतुंड तू सिद्धिविनायक", "तुझिया द्वारी आज पातलो, ये इच्छित मज द्याया"],
    ["तू माता तू पिता जगी या, ज्ञाता तू सर्वस्व जगी या", "पामर मी, स्वर उणे भासती तुझी आरती गाया"],
    ["तू सकलांचा भाग्य विधाता, तू विद्येचा स्वामी दाता", "ज्ञानदीप उजळून आमुचा निमवी नैराश्याला"],
  ],
  "bhajan-he-gaurinandan": [
    ["हे गौरीनन्दन तुमको वन्दन", "शम्भुसुत गणनायकम", "विघ्न हारक दुख़ निवारक", "गणपती प्रथमेश्वरम", "ओम गं गणपतये नमः"],
    ["रिद्धि सिद्धी सुख समृद्धि", "सर्व मंगल दायकम"],
    ["गौरी तनया भालचन्द्रा", "गजवदन अतिसुन्दरम"],
    ["रुप मनहर तन पिताम्बर", "ओंकार लम्बोदरम"],
    ["उन्दिर वाहन पद्म आसन", "शान्त मुद्रा मोहितम"],
    ["ग्यान अतुलित बल असीमित", "अष्टधाम सुशोभितम"],
    ["शुभ लाभ संग लक्ष्मी सहचर", "वर प्रदायक मङ्गलम"],
  ],
  "bhajan-gananayakaya": [
    [
      "गणनायकाय गणदेवताय गणाध्यक्षाय धीमहि",
      "गुणशरीराय गुणमण्डिताय गुणेशानाय धीमहि",
      "गुणातीताय गुणाधीशाय गुणप्रविष्टाय धीमहि",
      "एकदंताय वक्रतुण्डाय गौरीतनयाय धीमहि",
      "गजेशानाय भालचन्द्राय श्रीगणेशाय धीमहि",
    ],
    [
      "गानचतुराय गानप्राणाय गानान्तरात्मने",
      "गानोत्सुकाय गानमत्ताय गानोत्सुकमनसे",
      "गुरुपूजिताय गुरुदेवताय गुरुकुलस्थायिने",
      "गुरुविक्रमाय गुह्यप्रवराय गुरवे गुणगुरवे",
      "गुरुदैत्यगलच्छेत्रे गुरुधर्मसदाराध्याय",
      "गुरुपुत्रपरित्रात्रे गुरुपाखण्डखण्डकाय",
      "गीतसाराय गीततत्त्वाय गीतगोत्राय धीमहि",
      "गूढगुल्फाय गन्धमत्ताय गोजयप्रदाय धीमहि",
    ],
    [
      "ग्रन्थगीताय ग्रन्थगेयाय ग्रन्थान्तरात्मने",
      "गीतलीनाय गीताश्रयाय गीतवाद्यपटवे",
      "गेयचरिताय गायकवराय गन्धर्वप्रियकृते",
      "गायकाधीनविग्रहाय गङ्गाजलप्रणयवते",
      "गौरीस्तनन्धयाय गौरीहृदयनन्दनाय",
      "गौरभानुसुताय गौरीगणेश्वराय",
      "गौरीप्रणयाय गौरीप्रवणाय गौरभावाय धीमहि",
      "गोसहस्राय गोवर्धनाय गोपगोपाय धीमहि",
    ],
  ],
};
// one font size for every text, 14 pt in both books, as the Shivanjali books' Sanskrit (Satish, 2026-12-09)
const PT = { default: 14 };
const BREAK = { "stotra-ganesha-pancharatnam": [4] };
const WIDE = 6192; // the text width, twips
const margin = { top: 620, bottom: 700, left: 864, right: 864, header: 300, footer: 380 };
const page = { size: { width: 7920, height: 12240 }, margin };

const printed = []; // every line of the texts printed, checked at the end
const problems = [];
const texts = ids.map((id, i) => {
  const raw = readFileSync(new URL("content/texts/" + id + ".txt", R), "utf8");
  return { id, n: i + 1, t: parseText(raw, id), raw, credit: credit(raw) };
});
for (const x of texts) {
  if (x.id === "bhajan-vande-ganapati") x.t = { ...x.t, title: "वंदे गणपति विघ्नविनाशन" };
  // the CD names Jagjit Singh as the singer, not the lyricist
  if (["bhajan-vande-ganapati", "bhajan-ganapati-bappa-morya"].includes(x.id)) x.credit = [W.singer];
  if (!SIMPLE[x.id]) continue;
  const ph = (l) =>
    l
      .replace(/[¦॥]/g, "")
      .split(/[,।]/)
      .map((p) => p.trim())
      .filter(Boolean);
  const src = new Set(x.t.blocks.flatMap((b) => b.lines.flatMap((l) => ph(l.orig)))),
    mine = SIMPLE[x.id].flat().flatMap(ph);
  const lost = [...src].filter((p) => !mine.includes(p)),
    extra = mine.filter((p) => !src.has(p));
  if (lost.length || extra.length) problems.push(`${x.id}: not in the book ${JSON.stringify(lost)}, not in the app ${JSON.stringify(extra)}`);
  x.t.blocks.forEach((b) => b.lines.forEach((l) => printed.push(l.orig)));
  // in English, each phrase as the app's text writes it in its English line
  const en = new Map();
  if (EN)
    x.t.blocks.forEach((b) =>
      b.lines.forEach((l) => {
        const a = ph(l.orig),
          e = l.en
            .replace(/[¦]|\|\|/g, "")
            .split(/[,|]/)
            .map((p) => p.trim())
            .filter(Boolean);
        if (a.length === e.length) a.forEach((p, i) => en.set(p, e[i]));
      }),
    );
  const say = (o) => {
    if (!EN) return o;
    // (a danda inside a line, as in Tu Sukhkarta's chorus, becomes |)
    const out = o.split(",").map((p) =>
      p
        .split("।")
        .map((q) => en.get(q.trim()))
        .join(" | "),
    );
    if (out.some((p) => p.includes("undefined"))) problems.push(`${x.id}: no English for "${o}"`);
    return out.join(", ");
  };
  const marks = EN ? [" ||", " |"] : [" ॥", " ।"];
  x.simple = SIMPLE[x.id].map((v, i) => ({
    kind: i ? "stanza" : "dhrupad",
    n: i,
    lines: v.map((o, k) => ({ orig: say(o) + (k === v.length - 1 ? marks[0] : marks[1]) })),
  }));
}
// the English book: every line its English line, every title its English title (the Devanagari kept, src, for the checks)
if (EN)
  for (const x of texts)
    x.t = {
      ...x.t,
      title: x.id === "bhajan-vande-ganapati" ? "Vande Ganapati Vighnavinashan" : x.t.titleEn || x.t.title,
      language: "en",
      blocks: x.t.blocks.map((b) => ({ ...b, lines: b.lines.map((l) => ({ ...l, src: l.orig, orig: l.en })) })),
    };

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
    [list, font, pt],
  );

async function piece(x) {
  const t = x.simple ? { ...x.t, blocks: x.simple } : x.t,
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
        spacing: { before: 60, after: 60 },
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
          alignment: short ? C.CENTER : C.LEFT,
          indent: short ? undefined : { firstLine: 480 },
          widowControl: false,
          spacing: { before: 0, after: 0, line: EN ? 440 : 690, lineRule: D.LineRuleType.EXACT },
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
      spacing: { before: 120, after: 10 },
      children: [run(t.title, lang, EN ? (t.title.length > 28 ? 21 : 24) : t.title.length > 20 ? 23 : 26, MAROON)],
    }),
  );
  // who wrote it is in every page's footer, so not under the title as well
  out.push(para([img("rule.png", 150, 19, W.rule)], { keepNext: true, spacing: { before: 30, after: 70 } }));
  const every = !!x.simple || /^refrain: every-verse/m.test(x.raw);
  const asWritten = (!x.simple && /^stanza-numbers: as-written/m.test(x.raw)) || t.layout === "lines";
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
    const box = b.kind !== "stanza",
      ls = [];
    let bl = b.lines;
    if (id === "aarti-ghalin-lotangan" && box) bl = bl.slice(0, 2); // written three times there: once, and "३ वेळा"
    bl.forEach((l, li) => {
      printed.push(l.src || l.orig);
      // a names-list two names a line; the one too long for that, alone
      const long = (l.src || l.orig).includes("शैलेन्द्र") || tooWide.has(l.orig);
      const rs = lines ? (long ? l.orig.split(EN ? /(?<=\|) (?=Om)/ : /(?<=।) (?=ॐ)/) : [l.orig]) : rows(l.orig, EN ? 46 : 35);
      rs.forEach((r, ri) => {
        let s = r;
        if (li === bl.length - 1 && ri === rs.length - 1 && b.kind === "stanza" && !asWritten) s = s.replace(END, "") + ` ${BAR} ${dn(b.n)} ${BAR}`;
        // in English, never a "|" or a verse's number alone at the start of a line
        ls.push({ s: EN ? s.replace(/ (?=\|)/g, "\u00a0").replace(/\| (?=\d)/g, "|\u00a0") : s });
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
  const left = Math.max(0, Math.round((WIDE - Math.max(...ws)) / 2));
  // a names-list's last name alone (॥ १११ ॥) never starts a page: the group before it goes with it
  const lastAlone = lines && blocks.length > 1 && blocks.at(-1).ls.length === 1 ? blocks.at(-2).bi : -1;
  blocks.forEach(({ b, bi, ls, box }) => {
    const pb = (BREAK[id] || []).includes(bi);
    ls.forEach((l, i) => {
      const end = i === ls.length - 1;
      const o = { keepNext: !end || bi === lastAlone || (every && b.kind === "stanza"), pageBreakBefore: pb && i === 0, alignment: C.LEFT };
      o.spacing = { before: i === 0 && bi > 0 ? (lines ? 150 : 60) : 0, after: 0, line: lines ? 300 : 252 };
      if (box) {
        const e = { style: D.BorderStyle.SINGLE, size: 8, color: "B98A3A", space: 5 },
          side = { style: D.BorderStyle.SINGLE, size: 4, color: CREAM, space: 7 };
        Object.assign(o, { border: { top: e, bottom: e, left: side, right: side }, shading: { type: D.ShadingType.CLEAR, fill: CREAM, color: "auto" } });
        o.spacing = { before: i === 0 && bi > 0 ? 160 : 0, after: end ? 130 : 0, line: 264 };
      }
      o.indent = { left, right: box ? Math.max(0, left - 200) : 0 };
      out.push(para([run(l.s, lang, l.small ? 10.5 : pt, box ? MAROON : INK)], o));
    });
    if (every && b.kind === "stanza") {
      // the dhrupad's cue after every stanza, centred between gold dandas
      const mid = ["aarti-sukhkarta", "aarti-shendur-laal-chadhayo", "aarti-devi"].includes(id);
      const roomy = !!x.simple || ["stotra-ganesha-pancharatnam", "aarti-jai-ganesh-deva"].includes(id);
      const size = roomy ? 12.5 : mid ? 11.5 : 11;
      out.push(
        para([run(BAR + "  ", lang, size, GOLD), run(W.dhrupad + cue + " …", lang, size, MAROON), run("  " + BAR, lang, size, GOLD)], {
          spacing: { before: roomy || mid ? 110 : 75, after: roomy || mid ? 190 : 115 },
        }),
      );
    }
  });
  return out;
}

const pieces = new Map();
for (const x of texts) pieces.set(x, await piece(x));
await br.close();

const none = { style: D.BorderStyle.NONE, size: 0, color: "auto" };
function build(starts) {
  const cover = [
    para([run(W.om, FONT.sa, 13, GOLD)], { spacing: { before: 700, after: 300 } }),
    para([img("cover.png", 408, 408, W.cover)]),
    para([run(W.title, FONT.head, EN ? 36 : 42, MAROON)], { spacing: { before: 260, after: 60 } }),
    para([run(W.kinds, FONT.mr, 14, GOLD)]),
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
    para([run(W.contents, FONT.head, 26, MAROON)], { spacing: { before: 0, after: 20 } }),
    para([img("rule.png", 150, 19, W.rule)], { spacing: { before: 60, after: 80 } }),
    new D.Table({
      borders: D.TableBorders.NONE,
      width: { size: WIDE, type: D.WidthType.DXA },
      columnWidths: [800, 4592, 800],
      rows: [
        new D.TableRow({ cantSplit: true, children: [c(5392, [], C.LEFT, 0, true, 2), c(800, [run(W.page, FONT.mr, 11, GOLD)], C.RIGHT, 0, true)] }),
        ...texts.map(
          (x, i) =>
            new D.TableRow({
              cantSplit: true,
              children: [
                c(800, [run(dn(x.n), FONT.mr, 13.5, GOLD)], C.CENTER, 28),
                c(4592, [run(x.t.title, FONT.mr, 13.5)], C.LEFT, 28),
                c(800, [run(starts[i] ? dn(starts[i]) : "", FONT.mr, 13.5)], C.RIGHT, 28),
              ],
            }),
        ),
      ],
    }),
  ];
  const type = D.SectionType.NEXT_PAGE;
  // the same footer on every inside page: a thin black line, the words below it, the page number in Devanagari
  const lined = (children, words) => ({
    properties: {
      page: { ...page, margin: { ...margin, top: 500, bottom: 1240 }, pageNumbers: { formatType: EN ? D.NumberFormat.DECIMAL : D.NumberFormat.HINDI_NUMBERS } },
      type,
    },
    footers: {
      default: new D.Footer({
        children: [
          para([run(words, FONT.mr, 9.5, "000000")], { border: { top: { style: D.BorderStyle.SINGLE, size: 4, color: "000000", space: 3 } } }),
          para([
            new D.TextRun({
              children: [D.PageNumber.CURRENT],
              font: f(FONT.mr),
              size: 24,
              color: "000000",
              language: { value: EN ? "en-US" : "hi-IN", bidirectional: EN ? "en-US" : "hi-IN" },
            }),
          ]),
        ],
      }),
    },
    children,
  });
  return new D.Document({
    title: W.title,
    creator: "",
    description: "",
    fonts: FONT_FILES.map(([a, name]) => ({ name, data: file(a) })),
    styles: {
      default: {
        document: { run: { font: f(FONT.mr), size: 27 } },
        heading1: { run: { font: f(FONT.head), size: 46, color: MAROON }, paragraph: { spacing: { before: 50, after: 10 }, keepNext: true } },
      },
    },
    sections: [
      { properties: { page, type }, footers: { default: new D.Footer({ children: [para([])] }) }, children: cover },
      lined(contents, W.contents),
      ...texts.map((x) => lined(pieces.get(x), [x.t.title, ...x.credit.slice(0, 1)].join(" · "))),
    ],
  });
}

// every line of every text is in the book (the repeated dhrupads and notes aside)
const want = texts.flatMap((x) => x.t.blocks.filter((b) => b.kind !== "note").flatMap((b) => b.lines.map((l) => l.src || l.orig)));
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
  for (let i = 3; i <= doc.numPages; i++) {
    const p = await doc.getPage(i),
      h = p.view[3];
    const tc = await p.getTextContent();
    if (tc.items.some((it) => it.str.trim() && Math.hypot(it.transform[0], it.transform[1]) > 20 && it.transform[5] > h * 0.8)) out.push(i);
  }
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
  if (got.starts.length !== texts.length) {
    console.error(`found ${got.starts.length} first pages in the PDF for ${texts.length} texts: look at it`);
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
