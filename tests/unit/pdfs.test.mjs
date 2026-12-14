// The Library's books (js/core/pdfs.js): content/pdfs.json as the Books tab lists it, with mistakes left out; as in
// Nitya Upasana, with the books' own category (shelfNames) for the printed book.
import { describe, expect, test } from "vitest";
import { CATEGORIES } from "../content-files.mjs";
import { readFileSync } from "node:fs";
import { cleanPdfs, fileOk, pdfFacts, pdfHref, pdfShelves, shelfNames } from "../../js/core/pdfs.js";
import { pdfInfo } from "../tools/pdf-info.mjs";

const RAW = { id: "stotra-dasbodh", file: "pdfs/dasbodh.pdf", title: "दासबोध", titleEn: "Dasbodh", category: "stotra", language: "mr" };
const ONE = { id: "stotra-dasbodh", file: "pdfs/dasbodh.pdf", title: { mr: "दासबोध", en: "Dasbodh" }, category: "stotra", language: "mr", pages: 0, size: 0 };
const cat = (id, mr, en) => ({ id, name: { mr, en } });
const CATS = [cat("vedic-chant", "वैदिक मंत्र", "Vedic Chant"), cat("aarti", "आरती", "Aarti"), cat("stotra", "स्तोत्र", "Stotra")];

describe("cleanPdfs", () => {
  test("reads library.json's fields, in the file's order", () => {
    const two = { id: "vedic-chant-gita", file: "pdfs/gita.pdf", title: "गीता", titleEn: "Gita", category: "vedic-chant", language: "sa" };
    const { titleEn, ...rest } = two;
    expect(cleanPdfs({ pdfs: [RAW, two] })).toEqual([ONE, { ...rest, title: { mr: "गीता", en: titleEn }, pages: 0, size: 0 }]);
  });
  test("a title in one language is used for both; no id: the file's name", () => {
    const p = cleanPdfs({ pdfs: [{ file: "pdfs/a.pdf", titleEn: "Books" }] })[0];
    expect(p.title).toEqual({ mr: "Books", en: "Books" });
    expect(p.id).toBe("a");
    expect(p.category).toBe("");
  });
  test("leaves out a PDF with no title or a bad file", () => {
    const o = { pdfs: [RAW, { file: "pdfs/x.pdf" }, { file: "x.txt", title: "X" }, { file: "../x.pdf", title: "X" }, null, "nonsense"] };
    expect(cleanPdfs(o)).toEqual([ONE]);
  });
  test("pages and size: whole numbers above 0, else 0", () => {
    const [a, b] = cleanPdfs({
      pdfs: [
        { ...RAW, pages: 48, size: 848593 },
        { ...RAW, pages: -1, size: "4 MB" },
      ],
    });
    expect([a.pages, a.size]).toEqual([48, 848593]);
    expect([b.pages, b.size]).toEqual([0, 0]);
  });
  test("nothing for a missing or broken file", () => {
    expect(cleanPdfs(null)).toEqual([]);
    expect(cleanPdfs({})).toEqual([]);
    expect(cleanPdfs({ pdfs: "x" })).toEqual([]);
  });
  test("content/pdfs.json is read without losing a PDF, each in a known category (the texts' or its own)", () => {
    const o = JSON.parse(readFileSync(new URL("../../content/pdfs.json", import.meta.url), "utf8"));
    const ids = CATEGORIES.map((c) => c.id).concat(shelfNames(o).map((c) => c.id));
    const got = cleanPdfs(o);
    expect(got.length).toBe(o.pdfs.length);
    for (const p of got) expect(ids).toContain(p.category);
  });
  test("content/pdfs.json's pages and sizes match the files (after a PDF is added or replaced: npm run pdfs)", async () => {
    const o = JSON.parse(readFileSync(new URL("../../content/pdfs.json", import.meta.url), "utf8"));
    for (const p of o.pdfs) expect({ file: p.file, pages: p.pages, size: p.size }).toEqual({ file: p.file, ...(await pdfInfo(p.file)) });
  });
});

describe("pdfFacts", () => {
  const f = (pages, size) => pdfFacts({ ...ONE, pages, size });
  test("pages and size, in Marathi and English", () => {
    expect(f(120, 4058213)).toEqual({ mr: "१२० पाने · ४.१ MB", en: "120 pages · 4.1 MB" });
    expect(f(1, 318293)).toEqual({ mr: "१ पान · ३१८ KB", en: "1 page · 318 KB" });
  });
  test("KB below 1 MB, one decimal below 10 MB, none from 10 MB", () => {
    expect(f(0, 999499).en).toBe("999 KB");
    expect(f(0, 400).en).toBe("1 KB");
    expect(f(0, 2000000).en).toBe("2 MB");
    expect(f(0, 9960000).en).toBe("10 MB");
    expect(f(0, 23400000).en).toBe("23 MB");
  });
  test("what is not known is left out", () => {
    expect(f(36, 0)).toEqual({ mr: "३६ पाने", en: "36 pages" });
    expect(f(0, 0)).toEqual({ mr: "", en: "" });
  });
});

describe("pdfShelves", () => {
  test("the texts' categories in their order, empty ones left out", () => {
    const g = { ...ONE, id: "vedic-chant-gita", category: "vedic-chant" };
    const s = pdfShelves([ONE, g], CATS);
    expect(s.map((x) => x.category.id)).toEqual(["vedic-chant", "stotra"]);
    expect(s[1].pdfs).toEqual([ONE]);
  });
  test("an unknown category: the first one, as for a text", () => {
    expect(pdfShelves([{ ...ONE, category: "nope" }], CATS)[0].category.id).toBe("vedic-chant");
  });
  test("the books' own category first, then the texts'", () => {
    const book = { ...ONE, id: "book", category: "book" };
    const s = pdfShelves([ONE, book], [cat("book", "छापील पुस्तिका", "Printed Book"), ...CATS]);
    expect(s.map((x) => x.category.id)).toEqual(["book", "stotra"]);
  });
  test("no categories: nothing", () => {
    expect(pdfShelves([ONE], [])).toEqual([]);
  });
});

describe("shelfNames", () => {
  test("the categories content/pdfs.json names, with a name in one language used for both", () => {
    const o = {
      categories: [
        { id: "book", name: { mr: "पुस्तिका", en: "Book" } },
        { id: "x", name: { en: "X" } },
      ],
    };
    expect(shelfNames(o)).toEqual([cat("book", "पुस्तिका", "Book"), cat("x", "X", "X")]);
  });
  test("one without an id or a name is left out; nothing for a file without them", () => {
    expect(shelfNames({ categories: [{ id: "a" }, { name: { en: "B" } }, null, "c"] })).toEqual([]);
    expect(shelfNames(null)).toEqual([]);
    expect(shelfNames({ pdfs: [] })).toEqual([]);
  });
  test("content/pdfs.json: the printed book, in Devanagari and in English letters", () => {
    const o = JSON.parse(readFileSync(new URL("../../content/pdfs.json", import.meta.url), "utf8"));
    expect(shelfNames(o).map((c) => c.id)).toEqual(["book"]);
    expect(cleanPdfs(o).map((p) => [p.file, p.category, p.language])).toEqual([
      ["pdfs/sankatahara-chaturthi.pdf", "book", "mr"],
      ["pdfs/sankatahara-chaturthi-en.pdf", "book", "en"],
    ]);
  });
});

describe("files", () => {
  test("only a .pdf in content/pdfs/", () => {
    expect(fileOk("pdfs/dasbodh.pdf")).toBe(true);
    expect(fileOk("pdfs/Shri Guru Charitra.PDF")).toBe(true);
    expect(fileOk("pdfs/sub/a.pdf")).toBe(true);
    for (const f of ["dasbodh.pdf", "/pdfs/a.pdf", "pdfs/../index.html", "pdfs/../a.pdf", "pdfs/a.pdf?x=1", "https://x.org/pdfs/a.pdf", "pdfs/a.txt", 3])
      expect(fileOk(f)).toBe(false);
  });
  test("the address escapes spaces and the like, not the folders", () => {
    expect(pdfHref({ ...ONE, file: "pdfs/Shri Guru Charitra.pdf" })).toBe("content/pdfs/Shri%20Guru%20Charitra.pdf");
    expect(pdfHref(ONE)).toBe("content/pdfs/dasbodh.pdf");
  });
});

// The printed books' covers have the site's QR code at their foot, "Scan to get the app" and the address as a link
// (Satish, 2026-12-13): the link is on page 1 of each, to the page that adds the app
test("each printed book's cover links to the app (the address under its QR code)", async () => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  for (const f of ["sankatahara-chaturthi.pdf", "sankatahara-chaturthi-en.pdf"]) {
    const data = new Uint8Array(readFileSync(new URL("../../content/pdfs/" + f, import.meta.url)));
    const doc = await getDocument({ data, isEvalSupported: false }).promise;
    const links = (await (await doc.getPage(1)).getAnnotations()).map((a) => a.url).filter(Boolean);
    expect(links, f).toContain("https://sankathara-chaturthi.pages.dev/?add");
  }
});

// The books end as the temple's booklets do (Satish, 2026-12-13): Aarti Jai Jagdish Hare on the last page, with the
// temple's photo and the foot line, a page for notes before it so that, printed on both sides, the last page is the back
// of the last sheet; the contents list the aarti at that page
test("each printed book ends with Jai Jagdish Hare on the back of its last sheet, listed in the contents", async () => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  for (const f of ["sankatahara-chaturthi.pdf", "sankatahara-chaturthi-en.pdf"]) {
    const data = new Uint8Array(readFileSync(new URL("../../content/pdfs/" + f, import.meta.url)));
    const doc = await getDocument({ data, isEvalSupported: false }).promise;
    const words = async (n) => (await (await doc.getPage(n)).getTextContent()).items.map((i) => i.str).join(" ");
    expect(doc.numPages % 2, f).toBe(0);
    const last = await words(doc.numPages);
    for (const w of ["Suggested donation $10", "January 2027", "edition"]) expect(last, f).toContain(w);
    if (f.endsWith("-en.pdf")) {
      expect(last).toContain("Om Jai Jagdish Hare");
      expect(await words(doc.numPages - 1)).toContain("Notes");
      expect((await words(2)).replace(/\s+/g, " ")).toMatch(new RegExp(`Aarti Jai Jagdish Hare ${doc.numPages}\\b`));
    }
  }
});
