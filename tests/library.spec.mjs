// The Library (#jump), as in Nitya Upasana (its tests/library.spec.mjs): the search box at the foot of the screen on
// phones and tablets (at the top on wide screens), each search's best results at the top, and Recent.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { openSite, settle, SETUPS, axeEveryTheme, noViolations, settingsTab } from "./helpers.mjs";

// the piece at the top of the screen
const onPiece = (page) =>
  page.evaluate(() => {
    let c = "";
    document.querySelectorAll(".ash").forEach((x) => {
      if (x.offsetParent !== null && x.getBoundingClientRect().top <= 90) c = x.id;
    });
    return c;
  });
// the wide layout (1100px and wider here): the search box at the top
const wide = (page) => page.evaluate(() => document.documentElement.hasAttribute("data-rail"));

test("the Library covers the page to the foot of the screen, its search box inside it, while a text is open @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#asq").click();
  await page.locator("#jl a").nth(1).click();
  await expect(page.locator("#jump")).toBeHidden();
  await page.evaluate(() => document.getElementById("asq").click());
  await expect(page.locator("#jump")).toBeVisible();
  const w = await wide(page);
  const m = () =>
    page.evaluate(() => {
      const j = document.getElementById("jump"),
        b = document.getElementById("qbar"),
        jr = j.getBoundingClientRect(),
        br = b.getBoundingClientRect();
      // no scroll between the box and the Library on phones (on wide screens the whole Library scrolls)
      let sc = false;
      for (let e = b.parentElement; e && e !== j; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) sc = true;
      return { jb: jr.bottom, bt: br.top, bb: br.bottom, sc, pos: getComputedStyle(b).position, h: innerHeight, sx: j.scrollWidth - j.clientWidth };
    });
  for (const end of [false, true]) {
    if (end) await page.locator("#jump").evaluate((j) => [j, j.querySelector(".libsc")].forEach((e) => (e.scrollTop = e.scrollHeight)));
    const r = await m();
    expect(r.pos).not.toBe("fixed");
    expect(r.sc).toBe(false);
    expect(r.sx).toBe(0);
    if (!w) {
      expect(Math.abs(r.jb - r.h)).toBeLessThan(1);
      expect(Math.abs(r.bb - r.jb)).toBeLessThan(1);
      expect(r.bt).toBeGreaterThan(r.h - 120);
    } else expect(r.bb).toBeLessThan(r.jb);
  }
  // a short list of results: the box stays at the foot
  await page.locator("#q").fill("nurvi");
  await expect(page.locator("#res button").first()).toBeVisible();
  const r = await m();
  if (!w) expect(Math.abs(r.bb - r.h)).toBeLessThan(1);
});

// On an iPhone the first results went out of reach in Nitya Upasana, the list scrolled to its end: each search shows
// its list from the top, and the keyboard's lift leaves no room for the home bar under the box
test("each search shows its best results at the top, above the box and the keyboard @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#asq").click();
  await page.locator("#q").fill("aarti");
  await expect(page.locator("#res li.rt").first()).toBeVisible();
  const sc = page.locator("#jump .libsc");
  // scrolled to the end of a long list, then typing on
  await page.locator("#jump").evaluate((j) => [j, j.querySelector(".libsc")].forEach((e) => (e.scrollTop = e.scrollHeight)));
  await page.locator("#q").pressSequentially(" jagdish");
  await expect(page.locator("#res li.rt .rl").first()).toHaveText("आरती जय जगदीश हरे");
  await expect.poll(() => sc.evaluate((e) => e.scrollTop)).toBe(0);
  await expect(page.locator("#res li.rt").first()).toBeInViewport();
  if (await wide(page)) return;
  // the keyboard open (its height as --kb): the box just above it, the Library still covering the page under it
  await page.locator("#jump").evaluate((j) => j.style.setProperty("--kb", "300px"));
  const r = await page.evaluate(() => ({
    j: document.getElementById("jump").getBoundingClientRect().bottom,
    b: document.getElementById("qbar").getBoundingClientRect().bottom,
    pb: getComputedStyle(document.getElementById("qbar")).paddingBottom,
    h: innerHeight,
  }));
  expect(Math.abs(r.j - r.h)).toBeLessThan(1);
  expect(Math.abs(r.b - (r.h - 300))).toBeLessThan(1);
  expect(r.pb).toBe("10px");
  // an iPhone also slides the screen up as its keyboard opens (here 100px of a 400px keyboard): the Library goes down by
  // as much (--vvt), so on screen its top is still under the top bar, and the box still just above the keyboard
  const top0 = await page.evaluate(() => document.getElementById("jump").getBoundingClientRect().top);
  await page.locator("#jump").evaluate((j) => {
    j.style.setProperty("--kb", "400px");
    j.style.setProperty("--vvt", "100px");
  });
  const s = await page.evaluate(() => ({
    t: document.getElementById("jump").getBoundingClientRect().top,
    b: document.getElementById("qbar").getBoundingClientRect().bottom,
    h: innerHeight,
  }));
  expect(Math.abs(s.t - (top0 + 100))).toBeLessThan(1);
  // (seen from the slid screen, 100px up: the box ends at the keyboard's top, h - 400)
  expect(Math.abs(s.b - 100 - (s.h - 400))).toBeLessThan(1);
});

test("Recent: the places gone to from search, newest first; × takes one away, Clear all; kept after a reload @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  // the Library is in the bottom bar on Home too, and its search box at the foot of the screen
  await page.locator("#asq").click();
  await expect(page.locator("#rcn")).toBeHidden();
  const vp = page.viewportSize(),
    qb = await page.locator("#q").boundingBox();
  // (at the top on wide screens)
  if (!(await wide(page))) expect(qb.y + qb.height).toBeGreaterThan(vp.height - 90);
  else expect(qb.y).toBeLessThan(260);
  // a text, then a line
  await page.locator("#q").fill("sukhakarta");
  await page.locator("#res li.rt button").first().click();
  await expect.poll(() => onPiece(page)).toBe("a1");
  await page.evaluate(() => document.getElementById("asq").click());
  await page.locator("#q").fill("nurvi");
  await page.locator("#res li:not(.rh):not(.rt) button").first().click();
  await expect(page.locator("#jump")).toBeHidden();
  await page.evaluate(() => document.getElementById("asq").click());
  await expect(page.locator("#rcn")).toBeVisible();
  await expect(page.locator("#rcl li")).toHaveCount(2);
  await expect(page.locator("#rcl li").first()).toHaveClass("rln");
  await expect(page.locator("#rcl li").first()).toContainText("नुरवी");
  await expect(page.locator("#rcl li").nth(1)).toHaveClass("rt");
  // typing hides it; an empty box brings it back
  await page.locator("#q").fill("deva");
  await expect(page.locator("#rcn")).toBeHidden();
  await page.locator("#q").fill("");
  await expect(page.locator("#rcn")).toBeVisible();
  // × takes the line away; the text stays, also after a reload
  await page.locator("#rcl .rcx").first().click();
  await expect(page.locator("#rcl li")).toHaveCount(1);
  await settle(page);
  await page.reload();
  await page.waitForSelector("html[data-ready]");
  await page.evaluate(() => document.getElementById("asq").click());
  await expect(page.locator("#rcl li")).toHaveCount(1);
  // a tap on it opens the text
  await page.locator("#rcl .rcg").click();
  await expect.poll(() => onPiece(page)).toBe("a1");
  // Clear empties it
  await page.evaluate(() => document.getElementById("asq").click());
  await page.locator("#rcc").click();
  await expect(page.locator("#rcn")).toBeHidden();
});

// ---- The Books tab (content/pdfs.json, js/features/pdfs.js), as in Nitya Upasana: the printed book, in Devanagari and
// in English letters. The PDFs are served as a small sample PDF, so a test never waits on the real ones ----
const SAMPLE_PDF = readFileSync(new URL("./unit/fixtures/sample.pdf", import.meta.url));
async function withPdfs(page, list) {
  if (list) await page.route("**/content/pdfs.json", (r) => r.fulfill({ json: list }));
  await page.route("**/content/pdfs/**", (r) => r.fulfill({ body: SAMPLE_PDF, contentType: "application/pdf" }));
}

test("no books listed: the Library has no tabs @mobile", async ({ page }) => {
  await withPdfs(page, { pdfs: [] });
  await openSite(page, SETUPS.marathi);
  await page.locator("#asq").click();
  await expect(page.locator("#jtb")).toBeHidden();
  await expect(page.locator("#jlt")).toBeVisible();
  await expect(page.locator("#jl .pdfg")).toHaveCount(0);
  await expect(page.locator("#q")).toBeVisible();
});

test("Chants | Books: the printed book in Devanagari and in English letters, each opening in a new tab; the Library opens on Chants again @mobile", async ({
  page,
}) => {
  await withPdfs(page);
  await openSite(page, SETUPS.both);
  await page.locator("#asq").click();
  const tabs = page.locator("#jtb button");
  await expect(tabs.nth(0)).toHaveAccessibleName("Chants");
  await expect(tabs.nth(1)).toHaveAccessibleName("Books");
  await expect(page.locator("#jtb")).toHaveAccessibleName("Library");
  await expect(tabs.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#jl .pdfg").first()).toBeHidden();
  // the texts are there as before, before the books
  await expect(page.locator("#jl .tocg:not(.pdfg)").first()).toBeVisible();
  // a search shown when the tab changes is cleared
  await page.locator("#q").fill("sukh");
  await expect(page.locator("#res li").first()).toBeVisible();
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#q")).toBeHidden();
  await expect(page.locator("#q")).toHaveValue("");
  await expect(page.locator("#res li")).toHaveCount(0);
  await expect(page.locator("#jl .tocg:not(.pdfg)").first()).toBeHidden();
  // the books' own category, named in both reading languages
  await expect(page.locator("#jl .pdfg .gh .mr")).toHaveText(["छापील पुस्तिका"]);
  await expect(page.locator("#jl .pdfg .gh .en")).toHaveText(["Printed Book"]);
  const links = page.locator("#jl .pdfg a.pdf");
  await expect(links).toHaveCount(2);
  await expect(links.locator(".m .en")).toHaveText(["Sankatahara Chaturthi (Devanagari)", "Sankatahara Chaturthi (English letters)"]);
  await expect(links.nth(0)).toHaveAttribute("href", "content/pdfs/sankatahara-chaturthi.pdf");
  await expect(links.nth(1)).toHaveAttribute("href", "content/pdfs/sankatahara-chaturthi-en.pdf");
  // each one's pages and size, from content/pdfs.json
  await expect(links.locator(".lt .en")).toHaveText([/^30 pages · [12](\.\d)? MB$/, /^30 pages · [12](\.\d)? MB$/]);
  // a cloud before each title: online only, as none has been opened on this phone yet
  await expect(links.locator('.pst[data-saved="false"]')).toHaveCount(2);
  await expect(links.nth(0)).toHaveAttribute("target", "_blank");
  await expect(links.nth(0)).toHaveAttribute("rel", "noopener");
  // a book opens in a tab of its own, in the browser's PDF viewer, the Library staying open behind it
  // (headless Chromium saves a PDF rather than showing it, so the tab never shows it: the new tab asking for it is enough)
  const [tab, asked] = await Promise.all([
    page.context().waitForEvent("page"),
    page.context().waitForEvent("request", (r) => /\/content\/pdfs\/sankatahara-chaturthi-en\.pdf$/.test(r.url())),
    links.nth(1).click(),
  ]);
  expect(asked.frame().page()).toBe(tab);
  await tab.close();
  await expect(page.locator("#jump")).toBeVisible();
  // closed and opened again: on Chants, with the search box
  await page.locator("#jbk").click();
  await page.locator("#asq").click();
  await expect(tabs.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#q")).toBeVisible();
  await expect(page.locator("#jl .pdfg").first()).toBeHidden();
});

test("the Books tab in Marathi menus @mobile", async ({ page }) => {
  await withPdfs(page);
  await openSite(page, SETUPS["marathi-menus"]);
  await page.locator("#asq").click();
  await expect(page.locator("#jtb button").nth(0)).toHaveAccessibleName("पाठ");
  await expect(page.locator("#jtb button").nth(1)).toHaveAccessibleName("पोथी");
  await page.locator("#jtb button").nth(1).click();
  await expect(page.locator("#jl .pdfg a.pdf").first()).toHaveAccessibleName(/^संकटहर चतुर्थी \(देवनागरी\)\s*३० पाने · [१२](\.[०-९])? MB\s*, फक्त ऑनलाइन$/);
});

test("the Books tab follows Kannada letters and English only", async ({ browser }) => {
  for (const [setup, first] of [
    ["kannada", "ಸಂಕಟಹರ ಚತುರ್ಥೀ"],
    ["english", "Sankatahara Chaturthi (Devanagari)"],
  ]) {
    const page = await browser.newPage();
    await withPdfs(page);
    await openSite(page, SETUPS[setup]);
    await page.locator("#asq").click();
    await page.locator("#jtb button").nth(1).click();
    await expect.poll(() => page.locator("#jl .pdfg a.pdf").first().innerText()).toMatch(new RegExp("^" + first.replace(/[()]/g, "\\$&")));
    await page.close();
  }
});

test("axe: the Books tab, in every theme; 44px tabs", async ({ page }) => {
  await withPdfs(page);
  await openSite(page, SETUPS.both);
  await page.locator("#asq").click();
  await page.locator("#jtb button").nth(1).click();
  for (const b of await page.locator("#jtb button").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect(await axeEveryTheme(page, "#jump")).toEqual(noViolations());
});

// The menu language changed in Settings: the tabs and the books' "online only" as after a reload
test("Marathi menus, changed in Settings: the Books tab as after a reload", async ({ page }) => {
  await withPdfs(page);
  await openSite(page, SETUPS.marathi);
  const library = async () => {
    await page.locator("#asq").click();
    await page.locator("#jtb button").nth(1).click();
    await expect(page.locator("#jl a.pdf .pss").first()).not.toBeEmpty();
    const t = await page.locator("#jump .libhd, #jl").evaluateAll((es) => es.map((e) => e.textContent.replace(/\s+/g, " ")).join("|"));
    await page.locator("#jbk").click();
    return t;
  };
  await page.locator("#aa").click();
  await settingsTab(page, "screen");
  await page.locator('#su button[data-v="mr"]').click();
  await page.locator("#xc").click();
  const live = await library();
  expect(live).toContain("फक्त ऑनलाइन");
  await page.reload();
  await settle(page);
  expect(live).toEqual(await library());
});
