// Print book, in the Share menu (js/features/print-book.js, Satish 2026-12-13): above Print, which is named Print
// texts, a small sheet with the ready-made printed books of content/pdfs.json, each opening as the Library's Books tab
// opens it. The PDFs are served as a small sample PDF, as in library.spec.mjs, so a test never waits on the real ones.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { openSite, SETUPS, openMore, tapMore } from "./helpers.mjs";

const SAMPLE_PDF = readFileSync(new URL("./unit/fixtures/sample.pdf", import.meta.url));
async function withPdfs(page, list) {
  if (list) await page.route("**/content/pdfs.json", (r) => r.fulfill({ json: list }));
  await page.route("**/content/pdfs/**", (r) => r.fulfill({ body: SAMPLE_PDF, contentType: "application/pdf" }));
}

test("Print book: a sheet with both books, their pages from the list, each opening in a new tab; the sheet then closes @mobile", async ({ page }) => {
  await withPdfs(page);
  await openSite(page, SETUPS.english);
  await openMore(page);
  await expect(page.locator("#menu-book")).toBeVisible();
  await expect(page.locator("#menu-book")).toHaveAccessibleName("Print book");
  await expect(page.locator("#menu-print")).toHaveAccessibleName("Print texts");
  await page.locator("#menu-book").click();
  const sheet = page.locator("#bkm");
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAccessibleName("Print book");
  await expect(page.locator("#bkmt")).toBeFocused();
  await expect(page.locator("#menu-book")).toHaveAttribute("aria-expanded", "true");
  await expect(sheet.locator(".bkn").first()).toContainText("ready-made book");
  await expect(sheet.locator(".bko")).toContainText("Print texts");
  const rows = sheet.locator("a.bkr");
  await expect(rows).toHaveCount(2);
  await expect(rows.locator(".bkn1")).toHaveText(["Sankatahara Chaturthi (Devanagari)", "Sankatahara Chaturthi (English letters)"]);
  await expect(rows.locator(".bkn2")).toHaveText(["30 pages", "30 pages"]);
  await expect(rows.nth(0)).toHaveAttribute("href", "content/pdfs/sankatahara-chaturthi.pdf");
  await expect(rows.nth(1)).toHaveAttribute("href", "content/pdfs/sankatahara-chaturthi-en.pdf");
  await expect(rows.nth(0)).toHaveAttribute("target", "_blank");
  await expect(rows.nth(0)).toHaveAttribute("rel", "noopener");
  // a finger's size, and the ✕ too
  expect((await rows.nth(0).boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect((await page.locator("#bkx").boundingBox()).height).toBeGreaterThanOrEqual(44);
  // a book opens in a tab of its own, as from the Books tab (headless Chromium saves a PDF rather than showing it: the
  // new tab asking for it is enough), and the sheet has done its work
  const [tab, asked] = await Promise.all([
    page.context().waitForEvent("page"),
    page.context().waitForEvent("request", (r) => /\/content\/pdfs\/sankatahara-chaturthi\.pdf$/.test(r.url())),
    rows.nth(0).click(),
  ]);
  expect(asked.frame().page()).toBe(tab);
  await tab.close();
  await expect(sheet).toBeHidden();
  await expect(page.locator("#menu-book")).toHaveAttribute("aria-expanded", "false");
});

test("Print book closes with ✕, Escape, a tap outside and the phone's Back, focus back on Share @mobile", async ({ page }) => {
  await withPdfs(page);
  await openSite(page, SETUPS.english);
  const sheet = page.locator("#bkm");
  await tapMore(page, "#menu-book");
  await page.locator("#bkx").click();
  await expect(sheet).toBeHidden();
  await expect(page.locator("#tmb")).toBeFocused();
  await tapMore(page, "#menu-book");
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(page.locator("#tmb")).toBeFocused();
  await tapMore(page, "#menu-book");
  await sheet.click({ position: { x: 5, y: 5 } });
  await expect(sheet).toBeHidden();
  await tapMore(page, "#menu-book");
  await page.goBack();
  await expect(sheet).toBeHidden();
  await expect(page.locator("#menu-book")).toHaveAttribute("aria-expanded", "false");
});

test("Print book in Marathi menus: पुस्तिका छापा, पाठ निवडून छापा, the titles and pages in Marathi @mobile", async ({ page }) => {
  await withPdfs(page);
  await openSite(page, SETUPS["marathi-menus"]);
  await openMore(page);
  await expect(page.locator("#menu-book")).toHaveAccessibleName("पुस्तिका छापा");
  await expect(page.locator("#menu-print")).toHaveAccessibleName("पाठ निवडून छापा");
  await page.locator("#menu-book").click();
  await expect(page.locator("#bkmt")).toHaveText("पुस्तिका छापा");
  await expect(page.locator("#bkx")).toHaveAccessibleName("बंद करा");
  const rows = page.locator("#bkm a.bkr");
  await expect(rows.locator(".bkn1")).toHaveText(["संकटहर चतुर्थी (देवनागरी)", "संकटहर चतुर्थी (इंग्रजी अक्षरांत)"]);
  await expect(rows.locator(".bkn1").first()).toHaveAttribute("lang", "mr");
  await expect(rows.locator(".bkn2")).toHaveText(["३० पाने", "३० पाने"]);
});

test("no books listed: no Print book in the menu, Print texts as before @mobile", async ({ page }) => {
  await withPdfs(page, { pdfs: [] });
  await openSite(page, SETUPS.english);
  await openMore(page);
  await expect(page.locator("#menu-book")).toBeHidden();
  await expect(page.locator("#menu-print")).toBeVisible();
});
