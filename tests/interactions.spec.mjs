// Interactions: what readers do, checked in every browser engine (and on phone emulation for @mobile).
import { test, expect } from "@playwright/test";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { openSite, settle, SETUPS, PREFS_KEY, tapMore, buildAll, readText, settingsTab, langMismatches, axeEveryTheme, noViolations } from "./helpers.mjs";

const prefs = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), PREFS_KEY);
const rootAttr = (page, a) => page.evaluate((a) => document.documentElement.getAttribute(a), a);

// The top bar, as in Nitya Upasana: Share and Settings; the languages and the dhrupad are in the
// Aa sheet and in Settings → Reading (Show, Dhrupad); Print is in the Share menu, so the title has the room
// (Satish, 2026-11-13)
test("the top bar has Share and Settings, and no Print, language or dhrupad buttons @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  expect(await page.locator(".bar .tools button:visible").evaluateAll((l) => l.map((b) => b.id))).toEqual(["tmb", "aa"]);
  await expect(page.locator("#home-btn, #rb, #hm")).toHaveCount(0);
});

test("Settings → Show switches main → second → both and is remembered @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await buildAll(page);
  const lang = () => page.locator("#a1").getAttribute("data-lang");
  expect(await lang()).toBe("mr");
  await page.locator("#aa").click();
  await expect(page.locator("#slw button")).toHaveCount(3);
  await page.locator('#slw [data-v="en"]').click();
  expect(await lang()).toBe("en");
  await page.locator('#slw [data-v="both"]').click();
  expect(await lang()).toBe("both");
  await expect(page.locator('#slw [data-v="both"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('#slw [data-v="en"]').click();
  expect((await prefs(page)).lang).toBe("en");
  await page.reload();
  await settle(page);
  // (a text built after the reload takes the remembered language too)
  await buildAll(page);
  expect(await lang()).toBe("en");
});

test("Settings → Dhrupad switches between once and after every verse @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck")); // opened at a text, the bars may start tucked away
  expect(await rootAttr(page, "data-ref")).toBe("1");
  await page.locator("#aa").click();
  await page.locator('#srf [data-v="0"]').click();
  expect(await rootAttr(page, "data-ref")).toBe("0");
  await page.locator("#xc").click();
  expect(await page.locator("#a1 .item.rf").first().isVisible()).toBe(true);
  await page.locator("#aa").click();
  await page.locator('#srf [data-v="1"]').click();
  expect(await rootAttr(page, "data-ref")).toBe("1");
});

// Settings on phones, as in Nitya Upasana: Reading | Screen | About, one tab at a time, opening on Reading each time
test("Settings has the tabs Reading, Screen and About, and opens on Reading @mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, SETUPS.english);
  await page.locator("#aa").click();
  await expect(page.locator("#spv button")).toHaveText(["Reading", "Screen", "About"], { useInnerText: true });
  await expect(page.locator('#spv [data-v="read"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#sl1")).toBeVisible();
  await expect(page.locator("#st")).toBeHidden();
  await page.locator('#spv [data-v="screen"]').click();
  await expect(page.locator("#st")).toBeVisible();
  await expect(page.locator("#tw")).toBeVisible();
  await expect(page.locator("#sl1")).toBeHidden();
  await page.locator('#spv [data-v="about"]').click();
  await expect(page.locator("#hlp2")).toBeVisible();
  await expect(page.locator("#upd")).toBeVisible();
  await expect(page.locator(".sp-by")).toBeVisible();
  // the maker's line, as in Nitya Upasana: the app's name, the offering, Contact (an email) and Terms of use, which
  // opens in the app (the offline copy answers a page the app opens with the app itself, so a link showed nothing)
  await expect(page.locator(".sp-by p")).toHaveText(["Sankathara Chaturthi", "A volunteer offering by Satish Ghanekar"]);
  await expect(page.locator(".sp-by-button")).toHaveText(["Contact", "Terms of use"]);
  await expect(page.locator(".sp-by a")).toHaveAttribute("href", "mailto:satishghanekar1@gmail.com");
  for (const b of await page.locator(".sp-by-button").all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.locator("#terms-open").click();
  await expect(page.locator("#terms")).toBeVisible();
  await expect(page.locator("#terms-title")).toBeFocused();
  await expect(page.locator("#terms .terms-text")).toContainText("needs his written permission");
  await expect(page.locator("#terms .terms-text")).toContainText("© 2026 Satish Ghanekar. All rights reserved.");
  await page.keyboard.press("Escape");
  await expect(page.locator("#terms")).toBeHidden();
  await expect(page.locator("#terms-open")).toBeFocused();
  // closed with its button too, Settings stays open under it
  await page.locator("#terms-open").click();
  await page.locator("#terms-close").click();
  await expect(page.locator("#terms")).toBeHidden();
  await expect(page.locator("#panel")).toBeVisible();
  // under the top bar, which stays in view
  const top = await page.locator("#panel").evaluate((e) => e.getBoundingClientRect().top);
  const bar = await page
    .locator("body > .bar")
    .first()
    .evaluate((e) => e.getBoundingClientRect().bottom);
  expect(Math.abs(top - bar)).toBeLessThan(2);
  await page.locator("#xc").click();
  await page.locator("#aa").click();
  await expect(page.locator('#spv [data-v="read"]')).toHaveAttribute("aria-pressed", "true");
});

// Settings on iPads and desktops, as in Nitya Upasana: the same three tabs as on a phone, at the end of the row beside
// the title; Reading's choices on the left and the preview on the right, a tab with one card in the middle (Satish,
// 2026-11-20); an iPad upright too
test("Settings on a desktop or an iPad: the three tabs, Reading in two columns", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSite(page, SETUPS.marathi);
  await page.locator("#aa").click();
  await expect(page.locator("#spv")).toBeVisible();
  await expect(page.locator("#spt")).toBeVisible();
  await expect(page.locator("#spt")).toHaveText("Settings");
  const tab = (v) => page.locator(`#spv button[data-v="${v}"]`);
  const box = async (sel) => await page.locator(sel).boundingBox();
  expect((await box("#spv")).x).toBeGreaterThan((await box("#spt")).x + (await box("#spt")).width);
  await expect(tab("read")).toHaveAttribute("aria-pressed", "true");
  for (const id of ["#sl1"]) await expect(page.locator(id)).toBeVisible();
  for (const id of ["#st", "#hlp2"]) await expect(page.locator(id)).toBeHidden();
  const [choices, prev] = await Promise.all([".sp-grp:has(#sl1)", ".sp-pvg"].map((sel) => box(sel)));
  expect(prev.x).toBeGreaterThan(choices.x + choices.width - 1);
  expect(Math.abs(prev.y - choices.y)).toBeLessThan(2);
  // Screen and About: their one card in the middle, at a comfortable width
  for (const [v, id] of [
    ["screen", "#st"],
    ["about", "#upd"],
  ]) {
    await tab(v).click();
    await expect(page.locator(id)).toBeVisible();
    await expect(page.locator("#sl1")).toBeHidden();
    const [card, body] = await Promise.all([`.sp-grp[data-tab="${v}"]`, "#sp-home .sp-body"].map((sel) => box(sel)));
    expect(card.width, v).toBeLessThanOrEqual(641);
    expect(Math.abs(card.x - body.x - (body.x + body.width - card.x - card.width)), v).toBeLessThan(4);
  }
  await expect(page.locator(".sp-by")).toBeVisible();
  await page.setViewportSize({ width: 820, height: 1180 });
  await expect(page.locator("#spv")).toBeVisible();
  await expect(page.locator("#upd")).toBeVisible();
  await page.locator("#xc").click();
  await page.locator("#aa").click();
  await expect(tab("read")).toHaveAttribute("aria-pressed", "true");
});

// While a page is open over a text (Settings, the Library, the calendar), the text behind the top pill is covered
// whole: it showed around the pill, above it on a phone held sideways and under the clock upright (Satish, 2026-11-15)
test("with Settings open, nothing of the text shows around the top bar @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  const band = () =>
    page.evaluate(() => {
      const s = getComputedStyle(document.body, "::before");
      return {
        shown: s.display !== "none",
        fade: s.backgroundImage !== "none",
        colour: s.backgroundColor,
        bottom: parseFloat(s.height),
        bg: getComputedStyle(document.body).backgroundColor,
      };
    });
  expect(await band()).toMatchObject({ shown: true, fade: true });
  await page.locator("#aa").click();
  const open = await band();
  expect(open).toMatchObject({ shown: true, colour: open.bg });
  expect(open.bottom).toBeGreaterThanOrEqual((await page.locator("#panel").boundingBox()).y);
  await page.locator("#xc").click();
  expect(await band()).toMatchObject({ shown: true, fade: true });
});

// Keep screen on (Satish, 2026-10-30): Off, 15, 30, 45 or 60 minutes after the last touch, key or scroll; the old
// switch's on is 30. The browser's lock is stood in for, so the test sees when it is held and let go
test("Keep screen on: held for the minutes chosen after the last touch, then let go @mobile", async ({ page }) => {
  await page.addInitScript(() => {
    const w = (window.__wl = { held: 0 });
    Object.defineProperty(navigator, "wakeLock", {
      configurable: true,
      value: {
        request() {
          w.held++;
          const l = new EventTarget();
          l.release = () => {
            w.held--;
            l.dispatchEvent(new Event("release"));
            return Promise.resolve();
          };
          return Promise.resolve(l);
        },
      },
    });
  });
  await openSite(page, { ...SETUPS.marathi, wake: 1 }, { running: true });
  const held = () => page.evaluate(() => window.__wl.held);
  await expect.poll(held).toBe(1);
  await page.locator("#aa").click();
  await settingsTab(page, "screen");
  await expect(page.locator('#tw [data-v="30"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('#tw [data-v="15"]').click();
  await expect(page.locator('#tw [data-v="15"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#tw [data-v="30"]')).toHaveAttribute("aria-pressed", "false");
  await page.clock.runFor("14:00");
  expect(await held()).toBe(1);
  // a key starts the 15 minutes again
  await page.keyboard.press("Shift");
  await page.clock.runFor("14:00");
  expect(await held()).toBe(1);
  await page.clock.runFor("02:00");
  expect(await held(), "let go 15 minutes after the last touch").toBe(0);
  // back on the next touch, once
  await page.keyboard.press("Shift");
  await page.keyboard.press("Shift");
  await expect.poll(held).toBe(1);
  await page.locator('#tw [data-v="0"]').click();
  await expect.poll(held).toBe(0);
  await page.keyboard.press("Shift");
  await page.clock.runFor("01:00");
  expect(await held(), "Off stays off").toBe(0);
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).wake, PREFS_KEY);
  expect(saved).toBe(0);
  // the minutes in the menu language's digits
  await page.locator('#su [data-v="mr"]').click();
  await expect(page.locator('#tw [data-v="45"]')).toHaveText("४५");
});

// A phone held sideways is as wide as an iPad but too short for its layout: the tabs, and on Reading the preview on
// the left, staying in view while the choices scroll beside it (Satish, 2026-10-30)
test("Settings on a phone held sideways: the tabs, the preview beside the reading choices", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openSite(page, SETUPS.marathi);
  await page.locator("#aa").click();
  await expect(page.locator("#spv")).toBeVisible();
  await expect(page.locator("#st")).toBeHidden();
  const prev = page.locator(".sp-pvg");
  const box = async (sel) => await page.locator(sel).boundingBox();
  expect((await box("#sl1")).x).toBeGreaterThan((await prev.boundingBox()).x + (await prev.boundingBox()).width);
  expect((await box("#sl1")).y, "the first choice in view beside the preview").toBeLessThan(390);
  await page.locator("#panel").evaluate((e) => (e.scrollTop = e.scrollHeight));
  const p = await prev.boundingBox();
  expect(p.y, "the preview stays in view").toBeGreaterThanOrEqual(0);
  expect(p.y + p.height).toBeLessThanOrEqual(390);
  await page.locator('#spv [data-v="screen"]').click();
  await expect(page.locator("#st")).toBeVisible();
  await expect(page.locator("#sl1")).toBeHidden();
  // turned upright, and an iPad held sideways: the tabs still
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#spv")).toBeVisible();
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.locator("#spv")).toBeVisible();
  await expect(page.locator("#st")).toBeVisible();
});

// Share in the top bar, as in Nitya Upasana: App, Share, QR, Print and Help; here Print book above Print, which is
// named Print texts (Satish, 2026-12-13); a choice closes it, Escape closes it with focus on Share
test("Share opens App, Share, QR, Print book, Print texts and Help, and closes cleanly @mobile", async ({ page }) => {
  await openSite(page, SETUPS.english);
  await expect(page.locator("#shr")).toBeHidden();
  await page.locator("#tmb").click();
  await expect(page.locator("#shr")).toBeVisible();
  await expect(page.locator("#tmb")).toHaveAttribute("aria-expanded", "true");
  expect(await page.locator("#shr button:visible").evaluateAll((l) => l.map((b) => b.id).filter((i) => i !== "inb"))).toEqual([
    "shb",
    "qrb",
    "menu-book",
    "menu-print",
    "hlpb",
  ]);
  await expect(page.locator("#shr span.mr:visible")).toHaveCount(0);
  // Print is here on every screen and not in the bar, named by its word and as tall as a finger needs
  await expect(page.locator("#prb")).toHaveCount(0);
  await expect(page.locator("#menu-print")).toHaveAccessibleName("Print texts");
  await expect(page.locator("#menu-book")).toHaveAccessibleName("Print book");
  expect((await page.locator("#menu-print").boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect((await page.locator("#menu-book").boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press("Escape");
  await expect(page.locator("#shr")).toBeHidden();
  await expect(page.locator("#tmb")).toBeFocused();
  await tapMore(page, "#qrb");
  await expect(page.locator("#qrm")).toBeVisible();
  await expect(page.locator("#shr")).toBeHidden();
  await page.locator("#qrx").click();
  await expect(page.locator("#tmb")).toBeFocused();
  // the home card has no buttons of its own any more
  await expect(page.locator("#home #shr")).toHaveCount(0);
});

// The QR code has the Home button's Ganesha in its middle (tests/tools/qr.mjs): a phone's camera must still read it,
// large on the QR pop-up and small, as on the printout's closing page
test("The QR code with Ganesha in its middle still reads as the site's address, large and small", async ({ page }) => {
  await openSite(page, SETUPS.english);
  await tapMore(page, "#qrb");
  const q = page.locator("#qrm .qri svg");
  await expect(q).toBeVisible();
  await expect(q.locator("g path")).toHaveCount(8); // Ganesha's lines, from #ash
  for (const size of [300, 120]) {
    await page.evaluate((size) => {
      const s = /** @type {SVGElement} */ (document.querySelector("#qrm .qri svg"));
      s.style.width = s.style.height = size + "px";
    }, size);
    const png = PNG.sync.read(await q.screenshot());
    const read = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    expect(read && read.data, `read at ${size}px`).toBe("https://sankathara-chaturthi.pages.dev/?add");
  }
});

// Print is a choice in the Share menu on every screen (Satish, 2026-11-13): like the others it closes the menu, and
// focus comes back to Share when the Print pop-up closes
test("Print opens from the Share menu on a phone, an iPad and a computer, and focus comes back to Share", async ({ page }) => {
  for (const [width, height] of [
    [390, 844],
    [820, 1180],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await openSite(page, SETUPS.english);
    await tapMore(page, "#menu-print");
    await expect(page.locator("#shr"), `menu closed ${width}px`).toBeHidden();
    await expect(page.locator("#prm"), `pop-up ${width}px`).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#prm")).toBeHidden();
    await expect(page.locator("#tmb"), `focus ${width}px`).toBeFocused();
  }
});

// The Library (the book in the bottom bar): every text by group, built from the texts; the home page has no contents
test("the Library lists every text and jumps to one", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await expect(page.locator("#home .tocg, #tfr")).toHaveCount(0);
  await page.locator("#asq").click();
  await expect(page.locator("#jump")).toBeVisible();
  await expect(page.locator("#jl a[data-go]")).toHaveCount(20);
  await page.locator('#jl a[data-go="a5"]').click();
  await page.waitForTimeout(400);
  const top = await page.locator("#a5").evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(200);
  expect(page.url()).toContain("#a5");
});

// Home lists the evening (content/routines.json), as Nitya Upasana's Today card lists a session (the Ganesh
// bhajans before the first aarti since 2026-11-21); a title goes to that text in the one scroll, and Next goes on
// to the next text of the evening
test("home lists the evening's texts; a title opens that text and Next goes on @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await expect(page.locator("#tsh")).toHaveText("संध्याकाळ · Evening");
  await expect(page.locator("#tsn")).toHaveText("20 texts", { useInnerText: true });
  expect(await page.locator("#tsl a").evaluateAll((l) => l.map((a) => a.getAttribute("href")))).toEqual(
    [
      "p1",
      "bhajan-ganesha-pancharatnam",
      "bhajan-ganapati-bappa-morya",
      "bhajan-vande-ganapati",
      "bhajan-gaiye-ganapati-jagvandan",
      "bhajan-ganapati-aaj-padharo",
      "bhajan-tu-sukhkarta",
      "bhajan-he-gaurinandan",
      "bhajan-gananayakaya",
      "stotra-vighneshvara-ashtottara-shatanamavali",
      "a1",
      "a2",
      "a3",
      "a4",
      "a5",
      "a6",
      "a7",
      "a8",
      "a9",
      "a10",
    ].map((x) => "./#" + x),
  );
  await expect(page.locator("#tsl li").first()).toContainText("Ganapati Atharvashirsha");
  await expect(page.locator("#tsl li").first().locator(".ttg")).toHaveText("Sanskrit", { useInnerText: true });
  await page.locator('#tsl a[href="./#a3"]').click();
  await page.waitForTimeout(400);
  const top = await page.locator("#a3").evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(200);
  await page.locator("#asn").click();
  await page.waitForTimeout(500);
  expect(page.url()).toContain("#a4");
});

// All | Pooja | Bhajan | Aarti over the evening (Satish, 2026-11-22): each text's tab from its Library category, the
// routine one list; a tab's texts numbered from १, read in that tab's order; the evening a quiet line; the tab kept
test("the evening's tabs: All, Pooja, Bhajan and Aarti, each with its texts numbered from one, read in that tab @mobile", async ({ page }) => {
  await openSite(page, SETUPS.english);
  const tabs = page.locator("#text-kinds [role=tab]");
  await expect(tabs).toHaveText(["All20", "Pooja3", "Bhajan7", "Aarti10"], { useInnerText: false });
  await expect(page.locator("#text-kind-all")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tsp")).toHaveAttribute("aria-labelledby", "text-kind-all");
  // the evening is a quiet line above the list, no longer its heading
  const size = (sel) => page.locator(sel).evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(await size("#tsh")).toBeLessThan(await size("#tsl li:first-child .t1"));
  await expect(page.locator("#tsh")).toHaveText("संध्याकाळ · Evening");
  await page.locator("#text-kind-aarti").click();
  await expect(page.locator("#tsl li")).toHaveCount(10);
  await expect(page.locator("#tsn")).toHaveText("10 texts", { useInnerText: true });
  await expect(page.locator("#tsl .tno").first()).toHaveText("१.");
  await expect(page.locator("#tsl li").first()).toContainText("Sukhkarta Dukhharta");
  await page.locator("#text-kind-pooja").click();
  await expect(page.locator("#tsn")).toHaveText("3 texts", { useInnerText: true });
  await expect(page.locator("#tsl li")).toHaveText([/Ganapati Atharvashirsha/, /Ganesha Pancharatnam/, /Vighneshvara Ashtottara/]);
  // arrow keys move between the tabs, Enter picks
  await page.locator("#text-kind-pooja").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#text-kind-bhajan")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#text-kind-bhajan")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tsl li")).toHaveCount(7);
  // a bhajan read from its tab: the last bhajan's Next › goes Home, not on to the first aarti as from All
  const last = page.locator("#tsl a").last();
  const id = (await last.getAttribute("href")).replace("./#", "");
  await last.click();
  await expect(page.locator("#" + id)).toBeVisible();
  await expect(page.locator("#a1")).toBeHidden();
  await page.locator("#asn").click();
  await expect(page.locator("#tsc")).toBeVisible();
  // the tab picked last is kept: the app opens on Bhajan again (P.homeTab), and All once it is picked
  await page.reload();
  await expect(page.locator("#text-kind-bhajan")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tsl li")).toHaveCount(7);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("aarti2-prefs")).homeTab)).toBe("bhajan");
  await page.locator("#text-kind-all").click();
  await page.reload();
  await expect(page.locator("#text-kind-all")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tsl li")).toHaveCount(20);
});

test("a kept tab that has no texts any more opens on All @mobile", async ({ page }) => {
  // (a phone that kept Bhajan, opened after the evening lost its bhajans)
  await page.route("**/content/routines.json", (r) =>
    r.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ evening: { mode: "fixed", texts: ["vedic-chant-atharvashirsha", "aarti-sukhkarta"] } }),
    }),
  );
  await openSite(page, { ...SETUPS.english, homeTab: "bhajan" });
  await expect(page.locator("#text-kind-all")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#text-kind-bhajan")).toBeHidden();
  await expect(page.locator("#tsl li")).toHaveCount(2);
});

// Home on its own, as in Nitya Upasana: the page ends after the evening's list; while reading, Home is not above the texts
test("Home is on its own; a text shows the reading page, Home and Back bring Home back @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await expect(page.locator("#tsc")).toBeVisible();
  await expect(page.locator("#p1")).toBeHidden();
  await expect(page.locator("#a1")).toBeHidden();
  // a title on Home reads the evening from there: its texts, one after another in one scroll (data-run)
  await page.locator('#tsl a[href="./#a2"]').click();
  await expect(page.locator("#a2")).toBeVisible();
  await expect(page.locator("#a1")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-run"))).toBe("1");
  await expect(page.locator("#home")).toBeHidden();
  await page.goBack();
  await expect(page.locator("#tsc")).toBeVisible();
  await expect(page.locator("#a2")).toBeHidden();
  await page.goForward();
  await expect(page.locator("#a2")).toBeVisible();
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await page.locator("#ash").click();
  await expect(page.locator("#tsc")).toBeVisible();
  await expect(page.locator("#a2")).toBeHidden();
  // Home left the evening; the Library opens one text on its own, as in Nitya Upasana (.solo)
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-run"))).toBeNull();
  await readText(page, "a5");
  await expect(page.locator("#a5")).toHaveClass(/\bsolo\b/);
  await expect(page.locator("#a4")).toBeHidden();
  await expect(page.locator("#a6")).toBeHidden();
  // a link to a text opens the reading page
  await openSite(page, SETUPS.marathi, { hash: "#a5" });
  await expect(page.locator("#a5")).toBeVisible();
  await expect(page.locator("#home")).toBeHidden();
});

test("the evening's list follows the menu language @mobile", async ({ page }) => {
  await openSite(page, { ...SETUPS.marathi, ui: "mr" });
  await expect(page.locator("#tsn")).toHaveText("२० रचना", { useInnerText: true });
  await expect(page.locator("#tsl li").first().locator(".ttg")).toHaveText("संस्कृत", { useInnerText: true });
});

// the titles in Kannada, Telugu or Gujarati letters (js/render.js SCRIPTS), as Nitya Upasana shows them; the session
// in that language's own word, not Marathi's संध्याकाळ written in its letters (Satish, 2026-10-30)
for (const [setup, head, title] of [
  ["kannada", "ಸಂಜೆ", "ಸುಖಕರ್ತಾ ದುಃಖಹರ್ತಾ"],
  ["telugu", "సాయంత్రం", "సుఖకర్తా దుఃఖహర్తా"],
  ["gujarati", "સાંજ", "સુખકર્તા દુઃખહર્તા"],
])
  test(`the evening's list is in ${setup} letters when they are chosen @mobile`, async ({ page }) => {
    await openSite(page, SETUPS[setup]);
    await expect(page.locator("#tsh span").first()).toHaveText(head);
    await expect(page.locator("#tsl .t1").nth(10)).toHaveText(title);
  });

// The session follows the reading languages (Settings → Reading), as Nitya Upasana's Home card: the main one first,
// the main one alone when there is no second; the top bar's title in the first language shown; every word marked
// with its language, in Kannada, Telugu and Gujarati menus too (Satish, 2026-10-30)
test("English as the main language: the session and its titles in English first, the top bar's title too @mobile", async ({ page }) => {
  await openSite(page, SETUPS["english-main-both"]);
  await expect(page.locator("#tsh")).toHaveText("Evening · संध्याकाळ");
  await expect(page.locator("#tsl li").first().locator(".tno")).toHaveText("1.");
  await expect(page.locator("#tsl .t1").nth(1)).toHaveText("Ganesha Pancharatnam");
  await expect(page.locator("#tsl .t1").nth(10)).toHaveText("Sukhkarta Dukhharta");
  await expect(page.locator("#tsl .t1").nth(10)).toHaveAttribute("lang", "en");
  await expect(page.locator("#btt")).toHaveText("Sankathara Chaturthi");
  await expect(page.locator("#btt")).toHaveAttribute("lang", "en");
});

test("English alone: no Marathi in the session @mobile", async ({ page }) => {
  await openSite(page, { lead: "en", l2: "", lang: "en" });
  await expect(page.locator("#tsh")).toHaveText("Evening");
  await expect(page.locator("#tsl .t2")).toHaveCount(0);
  expect(await page.locator("#tsc").innerText()).not.toMatch(/[\u0900-\u097F]/);
});

for (const k of ["kn", "te", "gu"])
  test(`${k} letters and menus: Home's words each marked with their language @mobile`, async ({ page }) => {
    await openSite(page, { lang: "both", lead: "mr", l2: "en", ind: k, ui: k, loc: { lat: 39.96, lon: -83.0 } });
    await expect(page.locator("#tsc")).toHaveAttribute("lang", k);
    expect(await langMismatches(page, ["#home", "body > .bar"])).toEqual([]);
  });

test("search finds a line with forgiving spelling and opens it @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#asq").click();
  await expect(page.locator("#jump")).toBeVisible();
  await page.locator("#q").fill("sukhakarta");
  await expect(page.locator("#res li").first()).toBeVisible();
  const n = await page.locator("#res li").count();
  expect(n).toBeGreaterThan(0);
  await page.locator("#q").fill("zzzzqqq");
  await expect(page.locator("#none")).toBeVisible();
  // with what to try next, under it (Satish, 2026-11-12)
  await expect(page.locator("#none")).toHaveText("Nothing found" + "Try fewer letters or another spelling. Marathi and English letters both work.");
  await expect(page.locator("#none .none-hint")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#jump")).toBeHidden();
});

test("search in Marathi letters finds the line", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#asq").click();
  await page.locator("#q").fill("सुखकर्ता");
  await expect(page.locator("#res li").first()).toBeVisible();
});

test("Settings opens, changes theme, high contrast and font, and closes with Back", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#aa").click();
  await expect(page.locator("#panel")).toBeVisible();
  // the theme and contrast are on the Screen tab, the font on Reading
  await settingsTab(page, "screen");
  await page.locator('#st button[data-v="dark"]').click();
  expect(await rootAttr(page, "data-pref")).toBe("dark");
  await page.locator('#st button[data-v="sepia"]').click();
  expect(await rootAttr(page, "data-pref")).toBe("sepia");
  await page.locator("#tc").click();
  expect(await rootAttr(page, "data-hc")).toBe("1");
  await settingsTab(page, "read");
  await page.locator('#sfn button[data-v="bold"]').click();
  expect(await rootAttr(page, "data-font")).toBe("bold");
  await page.locator("#xc").click();
  await expect(page.locator("#panel")).toBeHidden();
  const p = await prefs(page);
  expect([p.th, p.hc, p.fnt]).toEqual(["sepia", 1, "bold"]);
});

test("text size A+ / A− / reset", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#aa").click();
  const fs = () => prefs(page).then((p) => p.fs);
  // the size the page uses now (saved settings only hold it once the reader has changed something)
  const start = await page.evaluate(() => parseFloat(document.documentElement.style.getPropertyValue("--fs")));
  await page.locator("#lg").click();
  await page.locator("#lg").click();
  expect(await fs()).toBe(start + 4);
  await page.locator("#sm").click();
  expect(await fs()).toBe(start + 2);
  await page.locator("#sr").click();
  expect((await prefs(page)).fsu).toBe(0);
  await expect(page.locator("#szv")).toHaveText(/%$/);
});

test("main and second language from the Settings dropdowns", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#aa").click();
  // the English (scholarly spelling) entry of the main-language list
  const opts = await page.locator("#sl1s option").evaluateAll((o) => o.map((x) => [x.value, x.textContent]));
  expect(opts.length).toBeGreaterThanOrEqual(4);
  const kn = opts.find((o) => o[1].includes("ಕನ್ನಡ"));
  await page.locator("#sl1s").selectOption(kn[0]);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.documentElement.lang)).toBe("kn");
  expect(await page.locator("#a1 .verse .mr p").first().textContent()).toMatch(/[ಀ-೿]/);
});

test("piece fold is remembered across a reload @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  await readText(page, "a2");
  await page.locator("#a2 header").click();
  await page.waitForTimeout(200);
  expect((await prefs(page)).af).toContain("a2");
  await expect(page.locator("#a2 .items")).toBeHidden();
  await page.reload();
  await settle(page);
  await expect(page.locator("#a2 .items")).toBeHidden();
  // going to a folded piece from the Library opens it (the bars, tucked away while reading, are brought back first)
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await page.locator("#asq").click();
  await page.locator('#jl a[data-go="a2"]').click();
  await expect(page.locator("#a2 .items")).toBeVisible();
});

// The section rows (वैदिक मंत्र, आरती) are gone from the reading page, as in Nitya Upasana; a section folded before then
// keeps none of its texts hidden
test("no section rows while reading, and an old section fold hides nothing @mobile", async ({ page }) => {
  await openSite(page, { ...SETUPS.marathi, pf: 1, xf: 1 }, { hash: "#a1" });
  await expect(page.locator(".grp")).toHaveCount(0);
  expect(await rootAttr(page, "data-pf")).toBeNull();
  expect(await rootAttr(page, "data-xf")).toBeNull();
  await expect(page.locator("#a1 .items")).toBeVisible();
  await readText(page, "p1");
  await expect(page.locator("#p1 .items")).toBeVisible();
});

test("home card folds to one line and opens again @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#cvb").click();
  await expect(page.locator("#slim")).toBeVisible();
  await expect(page.locator("#skc")).toBeHidden();
  // no "Card folded" message over the page (Satish, 2026-10-30)
  await expect(page.locator("#fl")).not.toHaveClass(/\bon\b/);
  await page.locator("#slim").click();
  await expect(page.locator("#skc")).toBeVisible();
});

// The month line, the moonrise and the place sit beside the ring, one line each (Satish, 2026-10-30): a longer place
// name ("Lewis Center, OH" after Update my location) used to wrap the chips onto a second line and make the card taller
test("a longer place name keeps the card's height; the place line is one button @mobile", async ({ page }) => {
  const now = { now: new Date("2026-10-30T09:00:00-04:00") };
  const height = (p) => p.locator("#skc").evaluate((c) => Math.round(c.getBoundingClientRect().height));
  await openSite(page, SETUPS.marathi, now);
  await expect(page.locator("#skc .skp")).toContainText("Columbus, OH");
  const columbus = await height(page);
  const lc = await page.context().newPage();
  await openSite(lc, { ...SETUPS.marathi, loc: { lat: 40.2, lon: -83.01 } }, now);
  const place = lc.locator("#skc .skp");
  await expect(place).toContainText("Lewis Center, OH");
  expect(await height(lc)).toBe(columbus);
  // beside the ring, not under it, and one line
  const ring = await lc.locator("#skc .skr").boundingBox();
  const box = await place.boundingBox();
  expect(box.x).toBeGreaterThan(ring.x + ring.width);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await expect(place.locator(".skpl")).toHaveCSS("white-space", "nowrap");
  // named by the place first, then what it does (WCAG 2.5.3)
  await expect(place).toHaveAccessibleName(/^Lewis Center, OH, Update my location$/);
});

// An adhika month is named so: 3 Jun 2026 is in Adhika Jyeshtha
test("the month line names an adhika month @mobile", async ({ page }) => {
  await openSite(page, SETUPS["marathi-menus"], { now: new Date("2026-05-20T09:00:00-04:00") });
  await expect(page.locator("#skc .skpn")).toHaveText("अधिक ज्येष्ठ वद्य चतुर्थी");
});

// Sankashti day (28 Oct 2026 in Columbus): the card opens on tonight's moonrise; the date strip, the calendar
// links wait under More dates
test("on Sankashti day the card leads with moonrise, and More dates opens the rest @mobile", async ({ page }) => {
  // (a phone: desktops show the dates beside the card, with no More dates)
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, SETUPS.marathi, { now: new Date("2026-10-28T17:30:00-04:00") });
  await expect(page.locator("#home")).toHaveClass(/\bpday\b/);
  // the card as on any day, its moonrise lit with the time left, the place outlined, the ring full; no pooja line
  // (Satish, 2026-10-30)
  await expect(page.locator("#skc .skmr.hot b")).toHaveText(/pm/);
  await expect(page.locator("#skc .skmr.hot .skcd")).toHaveText(/^ · in (\d+ h )?\d+ min$/);
  await expect(page.locator("#skc .skp.hot")).toBeVisible();
  await expect(page.locator("#skrc")).toContainText("Today");
  await expect(page.locator("#skc")).not.toContainText("Pooja");
  const more = page.locator("#skmore");
  await expect(more).toBeVisible();
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#skc .sks")).toBeHidden();
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#skc .sks")).toBeVisible();
  // Add all in the foot, in Add to calendar's place, while More dates is open
  await expect(page.locator("#skc .skft #skall")).toBeVisible();
  await expect(page.locator("#skcal")).toBeHidden();
});

// Other days: the card leads with the next Chaturthi date and its moonrise too, with the date strip under More dates
test("on other days the card leads with the next Chaturthi date, and More dates opens the strip @mobile", async ({ page }) => {
  // (in the menu language: English here, Marathi with Marathi menus; a phone)
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, SETUPS.marathi);
  await expect(page.locator("#home")).not.toHaveClass(/\bpday\b/);
  await expect(page.locator("#skc .skh").first()).toHaveText(/^(Angaraki )?Next Chaturthi date$/);
  // today's date waits under More dates with the strip (the ring's count says how far the date is)
  await expect(page.locator("#skc .sktd")).toBeHidden();
  const more = page.locator("#skmore");
  await expect(more).toBeVisible();
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#skc .sks")).toBeHidden();
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#skc .sks")).toBeVisible();
  await expect(page.locator("#skc .sktd")).toBeVisible();
  // (a page of its own: the set-up is given on a page's first visit)
  const mr = await page.context().newPage();
  await openSite(mr, SETUPS["marathi-menus"]);
  await expect(mr.locator("#skc .skh").first()).toHaveText(/^पुढील (अंगारकी )?चतुर्थी$/);
});

// More dates (Satish, 2026-10-30), on a phone: a date in another year keeps the large date on one line, its year on
// the month line; "↩ Next date" sits at the end of today's line, not on a line of its own; Add all to calendar takes
// Add to calendar's place in the foot while More dates is open, so it needs no line under the strip either
test("More dates on a phone: the year on the month line, Next date beside today's, Add all in the foot @mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, SETUPS.marathi, { now: new Date("2026-10-30T09:00:00-04:00") });
  await expect(page.locator("#skcal")).toBeVisible();
  await expect(page.locator("#skall")).toBeHidden();
  await page.locator("#skmore").click();
  await expect(page.locator("#skall")).toBeVisible();
  await expect(page.locator("#skcal")).toBeHidden();
  await expect(page.locator("#skb")).toBeHidden();
  const line = page.locator("#skc .sktd");
  const lineH = await line.evaluate((e) => e.getBoundingClientRect().height);
  // 25 Jan 2027, two dates on
  await page.locator('#skc .skch[aria-label^="25 Jan 2027"]').click();
  await expect(page.locator("#skc .skd")).toHaveText("Mon, Jan 25");
  await expect(page.locator("#skc .skpn")).toHaveText("Paush Krishna Chaturthi · 2027");
  const one = await page.locator("#skc .skd").evaluate((e) => e.getBoundingClientRect().height < parseFloat(getComputedStyle(e).fontSize) * 2);
  expect(one).toBe(true);
  // Next date at the end of today's line, which keeps its height
  const back = page.locator("#skc .sktd #skb");
  await expect(back).toBeVisible();
  await expect(back).toHaveText("↩ Next date");
  expect(await line.evaluate((e) => e.getBoundingClientRect().height)).toBe(lineH);
  await back.click();
  await expect(page.locator("#skc .skd")).toHaveText("Fri, Nov 27");
  await expect(page.locator("#skc .skpn")).toHaveText("Kartik Krishna Chaturthi");
  await expect(back).toBeHidden();
  // the old lines under the strip are gone
  await expect(page.locator("#skc")).not.toContainText("Back to next");
  await expect(page.locator("#skc")).not.toContainText("upcoming dates");
});

// iPads (600px and wider): under More dates every date at once, a row a year with its label, no strip to scroll;
// last year's dates behind "Last year's dates"
test("More dates on an iPad: a row a year, last year's behind a link", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await openSite(page, SETUPS.marathi, { now: new Date("2026-10-30T09:00:00-04:00") });
  await page.locator("#skmore").click();
  const years = page.locator("#skc .skyr:not(.old) .sky");
  await expect(years).toHaveText(["2026", "2027"]);
  expect(await page.locator("#skc .sks").evaluate((s) => s.scrollWidth <= s.clientWidth)).toBe(true);
  await expect(page.locator("#skc .skyr.old")).toBeHidden();
  const old = page.locator("#skold");
  await expect(old).toHaveText("‹ Last year's dates");
  await expect(old).toHaveAttribute("aria-expanded", "false");
  await old.click();
  await expect(old).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#skc .skyr.old .sky")).toHaveText("2025");
});

// Desktops (1100px and wider): the dates beside the card's details, always shown; no More dates, and the foot has
// both Add to calendar and Add all to calendar
test("on a desktop the dates sit beside the card, always open", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openSite(page, SETUPS.marathi, { now: new Date("2026-10-30T09:00:00-04:00") });
  await expect(page.locator("#skmore")).toBeHidden();
  await expect(page.locator("#skc .sks")).toBeVisible();
  await expect(page.locator("#skc .sktd")).toBeVisible();
  await expect(page.locator("#skcal")).toBeVisible();
  await expect(page.locator("#skall")).toBeVisible();
  const dates = await page.locator("#skc .skdp").boundingBox();
  const details = await page.locator("#skc .skd").boundingBox();
  expect(dates.x).toBeGreaterThan(details.x + details.width);
  expect(dates.y).toBeLessThan(details.y + details.height);
});

// The card in one piece (Satish, 2026-10-30): the picture in a ring that fills as the next Sankathara Chaturthi comes
// nearer, how far it is under it in the reading languages; beside it the month line, the moonrise and the place;
// Add to calendar and More dates at its foot. 30 Oct 2026: the next is 27 Nov, 28 days off, the ring a little filled
test("the card: the picture in a ring that fills as the day comes nearer, the count under it @mobile", async ({ page }) => {
  await openSite(page, { ...SETUPS.marathi, lang: "both" }, { now: new Date("2026-10-30T09:00:00-04:00") });
  await expect(page.locator("#skrc .skrc1")).toHaveText("२८ दिवस");
  await expect(page.locator("#skrc .skrc2")).toHaveText("28 days");
  const fill = () => page.locator("#skc .skr1").evaluate((c) => parseFloat(c.getAttribute("stroke-dasharray")));
  const early = await fill();
  expect(early).toBeGreaterThan(0);
  expect(early).toBeLessThan(40);
  // the picture still opens full screen
  await expect(page.locator("#skc #iconb")).toBeVisible();
  // beside the ring: the month line, the moonrise and the place; and the foot
  await expect(page.locator("#skc .skpn")).toHaveText("Kartik Krishna Chaturthi");
  await expect(page.locator("#skc .skmr")).toContainText("Moonrise");
  await expect(page.locator("#skc .skp")).toContainText("Columbus");
  await expect(page.locator("#skcal")).toHaveText(/Add to calendar/);
  // the day before: nearly full, Tomorrow
  await page.clock.setFixedTime(new Date("2026-11-26T09:00:00-05:00"));
  await page.reload();
  await settle(page);
  await expect(page.locator("#skrc .skrc1")).toHaveText("उद्या");
  expect(await fill()).toBeGreaterThan(200);
  // no "Ready to use offline" over the card (the badge in Settings → About says it)
  await expect(page.locator("#fl")).not.toHaveText("Ready to use offline");
});

// Kannada menus (js/strings/kn.js), with the texts in Kannada letters: the card, the bars and Settings in Kannada,
// marked lang="kn" so the Kannada font and a screen reader's Kannada voice are used; Settings offers English and
// Kannada only (the menus are English or the language the texts are shown in)
test("Kannada menus: the card, the bars and Settings in Kannada, marked as Kannada @mobile", async ({ page }) => {
  await openSite(page, SETUPS["kannada-menus"]);
  await expect(page.locator("#skc .skh").first()).toHaveText(/^ಮುಂದಿನ (ಅಂಗಾರಕ )?ಚತುರ್ಥಿ$/);
  await expect(page.locator("#rsb")).toHaveAccessibleName("ಓದು");
  await expect(page.locator("#rsb [data-w]")).toHaveAttribute("lang", "kn");
  await page.locator("#aa").click();
  await settingsTab(page, "screen");
  await expect(page.locator("#su button:not([hidden])")).toHaveText(["English", "ಕನ್ನಡ"]);
  await expect(page.locator('#su button[data-v="kn"]')).toHaveAttribute("aria-pressed", "true");
  // back to English, at once
  await page.locator('#su button[data-v="en"]').click();
  await page.locator("#xc").click();
  await expect(page.locator("#rsb")).toHaveAccessibleName("Reading");
});

// Each script's own faces for each text font (css/09-settings-page.css --ks, --kf), as in Nitya Upasana: Noto Sans in
// Modern, Tiro in Traditional (Gujarati: Noto Serif, as Tiro has none), Noto Serif in Bold. Each draws the Vedic marks,
// so the Atharvashirsha (#p1) takes the same face
for (const [setup, sans, trad, serif] of [
  ["kannada", "Noto Sans Kannada", "SC Kn Tiro", "SC Kn Classic"],
  ["telugu", "Noto Sans Telugu", "SC Te Tiro", "SC Te Classic"],
  ["gujarati", "Noto Sans Gujarati", "SC Gu Classic", "SC Gu Classic"],
])
  for (const [fnt, aarti, vedic] of [
    ["std", sans, sans],
    ["classic", trad, trad],
    ["bold", serif, serif],
  ])
    test(`${setup} letters in the ${fnt} text font: their own faces`, async ({ page }) => {
      await openSite(page, { ...SETUPS[setup], fnt });
      await buildAll(page);
      const first = (sel) =>
        page
          .locator(sel)
          .first()
          .evaluate((e) => getComputedStyle(e).fontFamily.split(",")[0].replace(/"/g, ""));
      expect(await first(".ash:not(#p1) .verse .mr p")).toBe(aarti);
      expect(await first("#p1 .verse .mr p")).toBe(vedic);
    });

// The menus are English or the language the texts are shown in, never mixed (as in Nitya Upasana): picking other
// letters puts the menus back to English, and Settings then offers English and the new letters' language
for (const [from, ind, pick] of [
  ["mr", "mr", "kn"],
  ["mr", "mr", "te"],
  ["kn", "kn", "gu"],
  ["en", "mr", "te"],
])
  test(`${from} menus, then ${pick} letters picked in Settings: the menus go back to English`, async ({ page }) => {
    const want = "Reading";
    await openSite(page, { ...SETUPS.marathi, ind, ui: from });
    await page.locator("#aa").click();
    await page.locator("#sl1s").selectOption(pick);
    await page.locator("#xc").click();
    await expect(page.locator("#rsb")).toHaveAccessibleName(want);
    expect((await prefs(page)).ind).toBe(pick);
    await page.locator("#aa").click();
    await settingsTab(page, "screen");
    await expect(page.locator("#su button:not([hidden])")).toHaveText(["English", { kn: "ಕನ್ನಡ", te: "తెలుగు", gu: "ગુજરાતી" }[pick]]);
  });

// Menus in another language than the texts (saved before this rule) open in English; with English as the main
// language there is no choice of menus
test("menus never mixed: Telugu menus over Marathi letters open in English; English texts offer no menu choice", async ({ page }) => {
  await openSite(page, { ...SETUPS.marathi, ui: "te" });
  // (the saved settings are tidied as they load: js/store/migrate.js tidy())
  await expect(page.locator("#rsb")).toHaveAccessibleName("Reading");
  await page.locator("#aa").click();
  await settingsTab(page, "screen");
  await expect(page.locator("#su button:not([hidden])")).toHaveText(["English", "मराठी"]);
  await settingsTab(page, "read");
  await page.locator("#sl1s").selectOption("en:simple");
  await settingsTab(page, "screen");
  await expect(page.locator("#surow")).toBeHidden();
});

// Reading sheet: Aa in the bottom bar; language, text size and dhrupad in one place, within thumb reach
test("Aa opens the reading sheet: language, text size and dhrupad, then Escape closes it @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await buildAll(page);
  const rsb = page.locator("#rsb");
  await rsb.click();
  await expect(page.locator("#rsh")).toBeVisible();
  await expect(rsb).toHaveAttribute("aria-expanded", "true");
  const langs = page.locator("#rsl button");
  await expect(langs).toHaveCount(3);
  await expect(langs.first()).toHaveAttribute("aria-pressed", "true");
  await langs.nth(1).click();
  expect(await page.locator("#a1").getAttribute("data-lang")).toBe("en");
  await expect(langs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await langs.nth(2).click();
  expect(await page.locator("#a1").getAttribute("data-lang")).toBe("both");
  const fs0 = (await prefs(page)).fs;
  await page.locator("#rsp").click();
  await page.locator("#rsp").click();
  expect((await prefs(page)).fs).toBe(fs0 + 4);
  await expect(page.locator("#rsv")).toHaveText(/%$/);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue("--fs"))).toBe(fs0 + 4 + "px");
  await page.locator("#rsr").click();
  await page.waitForTimeout(600);
  expect((await prefs(page)).fsu).toBe(0);
  await page.locator("#rsf button[data-v='0']").click();
  expect(await rootAttr(page, "data-ref")).toBe("0");
  await expect(page.locator("#rsf button[data-v='0']")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("#rsh")).toBeHidden();
  await expect(rsb).toHaveAttribute("aria-expanded", "false");
  await expect(rsb).toBeFocused();
});

test("reading sheet: a tap outside closes it, and All settings opens Settings @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#rsb").click();
  await page.locator("#rsh").click({ position: { x: 20, y: 20 } });
  await expect(page.locator("#rsh")).toBeHidden();
  await page.locator("#rsb").click();
  await page.locator("#rsall").click();
  await expect(page.locator("#rsh")).toBeHidden();
  await expect(page.locator("#panel")).toBeVisible();
});

test("tapping a line highlights it and is remembered @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  const line = page.locator("#a1 .items .verse .mr p[data-l]").first();
  await line.scrollIntoViewIfNeeded();
  await line.click();
  await expect(line).toHaveClass(/hl/);
  const id = await line.getAttribute("data-l");
  expect((await prefs(page)).hl).toBe(id);
  await line.click();
  await expect(line).not.toHaveClass(/hl/);
});

// On an iPhone a fixed bar made visible while the page still scrolls can be drawn in the middle of the page: scrolling
// up brings the bars back only once the page stops moving; scrolling down hides them at once
test("scrolling up brings the bars back once the page stops, not mid-scroll @mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, SETUPS.marathi, { hash: "#p1" }); // the Atharvashirsha, a long text, so the page goes on scrolling
  await page.waitForTimeout(800);
  const tucked = () => page.evaluate(() => document.documentElement.hasAttribute("data-tuck"));
  // six steps a frame apart; whether the bars are tucked is read just after the last, in the page (on a busy machine a
  // second round trip can take longer than the page takes to stop)
  const steps = (dy) =>
    page.evaluate(async (dy) => {
      for (let i = 0; i < 6; i++) {
        scrollBy(0, dy);
        await new Promise((r) => requestAnimationFrame(r));
      }
      return document.documentElement.hasAttribute("data-tuck");
    }, dy);
  await steps(60);
  await expect.poll(tucked).toBe(true);
  expect(await steps(-30)).toBe(true);
  await expect.poll(tucked).toBe(false);
});

test("bottom bar Next goes to the next piece", async ({ page }) => {
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  await page.waitForTimeout(300);
  await page.locator("#asn").click();
  await page.waitForTimeout(500);
  expect(page.url()).toContain("#a2");
});

test("dialogs: QR, Help and Add to Home Screen open and close with Escape", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await tapMore(page, "#qrb");
  await expect(page.locator("#qrm")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#qrm")).toBeHidden();
  await tapMore(page, "#hlpb");
  await expect(page.locator("#help")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#help")).toBeHidden();
});

test("picture opens full screen and closes", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#iconb").click();
  await expect(page.locator("#pzv")).toBeVisible();
  await expect(page.locator("#pzi")).toBeVisible();
  await page.locator("#pzx").click();
  await expect(page.locator("#pzv")).toBeHidden();
});

test("IAST spelling switches in place without a reload", async ({ page }) => {
  await openSite(page, SETUPS.english, { hash: "#a1" });
  const first = () => page.locator("#a1 .items .verse .en p").first().textContent();
  expect(await first()).toContain("Sukhkarta");
  await page.evaluate((k) => {
    // what Settings does when "English · sukhakartā" is picked
    const s = document.getElementById("sl2s");
    const o = [...s.options].find((x) => /ā/.test(x.textContent));
    s.value = o.value;
    s.dispatchEvent(new Event("change", { bubbles: true }));
  }, PREFS_KEY);
  await page.waitForTimeout(300);
  expect(await first()).toMatch(/sukhakartā/);
});

test("the date card shows the next Sankashti with moonrise", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  const card = await page.locator("#skc").innerText();
  expect(card).toMatch(/Moonrise|moonrise|चंद्रोदय/);
});

test("reopens where the reader was (within 12 hours)", async ({ page }) => {
  await openSite(page, SETUPS.marathi, { hash: "#a6" });
  await page.waitForTimeout(500);
  await page.evaluate(() => dispatchEvent(new Event("pagehide")));
  await page.goto("./");
  await settle(page);
  await page.waitForTimeout(300);
  const top = await page.locator("#a6").evaluate((e) => e.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(400);
});

// Pinch never zooms the page, wherever it starts (a page that zooms only in some places looks broken on a
// phone). It resizes the text, except on the home card, where it does nothing.
// Chromium only: Firefox has no mobile emulation and desktop WebKit cannot create Touch objects
test.describe("pinch @chromium-only", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  // fires a two-finger touchstart on the element and reports whether the site stopped the browser's zoom
  const pinchStart = (page, selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        const t = (id, dx) => new Touch({ identifier: id, target: el, clientX: r.left + 20 + dx, clientY: r.top + 10 });
        const touches = [t(1, 0), t(2, 60)];
        const ev = new TouchEvent("touchstart", { touches, targetTouches: touches, changedTouches: touches, bubbles: true, cancelable: true });
        el.dispatchEvent(ev);
        const end = new TouchEvent("touchend", { touches: [], targetTouches: [], changedTouches: touches, bubbles: true, cancelable: true });
        el.dispatchEvent(end);
        return ev.defaultPrevented;
      });

  // spreads two fingers apart on the element and returns the text size before and after
  const pinchOut = (page, selector) =>
    page
      .locator(selector)
      .first()
      .evaluate(async (el) => {
        const fs = () => document.documentElement.style.getPropertyValue("--fs");
        const before = fs();
        const r = el.getBoundingClientRect();
        const t = (id, x) => new Touch({ identifier: id, target: el, clientX: r.left + x, clientY: r.top + 10 });
        const fire = (type, touches) =>
          el.dispatchEvent(new TouchEvent(type, { touches, targetTouches: touches, changedTouches: touches, bubbles: true, cancelable: true }));
        fire("touchstart", [t(1, 20), t(2, 80)]);
        fire("touchmove", [t(1, 10), t(2, 200)]);
        await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
        const after = fs();
        el.dispatchEvent(new TouchEvent("touchend", { touches: [], targetTouches: [], changedTouches: [t(1, 10), t(2, 200)], bubbles: true }));
        return { before, after };
      });

  test("on the home card a pinch does nothing", async ({ page }) => {
    await openSite(page, SETUPS.marathi);
    const r = await pinchOut(page, "#home .top .hero");
    expect(r.after).toBe(r.before);
    await expect(page.locator("#szt")).not.toHaveClass(/\bon\b/);
  });
  test("on a verse it resizes the text, with the size shown on screen", async ({ page }) => {
    await openSite(page, SETUPS.marathi, { hash: "#a1" });
    await page.locator("#a1 .items .verse p").first().scrollIntoViewIfNeeded();
    const r = await pinchOut(page, "#a1 .items .verse p");
    expect(parseFloat(r.after)).toBeGreaterThan(parseFloat(r.before));
    const box = await page.locator("#szt").boundingBox();
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(844);
  });
  test("on a verse it resizes the text instead of zooming", async ({ page }) => {
    await openSite(page, SETUPS.marathi, { hash: "#a1" });
    expect(await pinchStart(page, "#a1 .items .verse p")).toBe(true);
  });
  test("on the home card, Settings and Help the page does not zoom either", async ({ page }) => {
    await openSite(page, SETUPS.marathi);
    expect(await pinchStart(page, "#home .top .hero")).toBe(true);
    await page.locator("#aa").click();
    expect(await pinchStart(page, "#panel .sp-card")).toBe(true);
    await page.locator("#xc").click();
    await tapMore(page, "#hlpb");
    expect(await pinchStart(page, "#help .hlpin")).toBe(true);
  });
});

// Morning | Afternoon | Evening, as in Nitya Upasana: a session with no texts is left out, and the switch shows only once
// two or more sessions have texts (js/features/session-card.js). Today only the evening has texts: no switch
test("Home's session: the evening alone has no switch; with a morning too, the switch shows the sessions with texts @mobile", async ({ page }) => {
  await openSite(page, SETUPS.english);
  await expect(page.locator("#tss")).toBeHidden();
  await expect(page.locator("#tsh")).toContainText("Evening");
  await expect(page.locator("#tsl li")).toHaveCount(20);
  // a routine with a morning as well, opened at 9 in the morning
  await page.route("**/content/routines.json", (r) =>
    r.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        morning: { mode: "fixed", texts: ["vedic-chant-atharvashirsha", "aarti-sukhkarta"] },
        evening: { mode: "fixed", texts: ["aarti-sukhkarta", "aarti-ghalin-lotangan", "aarti-jai-jagdish-hare"] },
      }),
    }),
  );
  await page.clock.setFixedTime(new Date("2026-10-15T09:00:00-04:00"));
  await page.reload();
  await page.waitForSelector("html[data-ready]");
  await expect(page.locator("#tss")).toBeVisible();
  await expect(page.locator('#tss [role="tab"]:visible')).toHaveCount(2);
  await expect(page.locator("#tss-afternoon")).toBeHidden();
  await expect(page.locator("#tss-morning")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tsh")).toContainText("Morning");
  await expect(page.locator("#tsl li")).toHaveCount(2);
  await page.locator("#tss-evening").click();
  await expect(page.locator("#tss-evening")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tsh")).toContainText("Evening");
  await expect(page.locator("#tsl li")).toHaveCount(3);
  await expect(page.locator("#tsl li .t2").first()).toHaveText("Sukhkarta Dukhharta");
});

// Reading the evening, as a session is read in Nitya Upasana: Next › goes on through it, and after its last text goes
// back Home and says the session is over
test("reading the evening: Next › after the last text goes Home and ends it @mobile", async ({ page }) => {
  await openSite(page, SETUPS.english);
  await page.locator('#tsl a[href="./#a9"]').click();
  await expect(page.locator("#a9")).toBeVisible();
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await expect(page.locator("#asn")).toHaveAttribute("aria-label", /Aarti Jai Jagdish Hare/);
  await page.locator("#asn").click();
  await expect.poll(() => page.url()).toContain("#a10");
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await expect(page.locator("#asn")).toHaveAttribute("aria-label", "Next: Home");
  await page.locator("#asn").click();
  await expect(page.locator("#tsc")).toBeVisible();
  await expect(page.locator("#fl")).toHaveText("End of the session");
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-run"))).toBeNull();
});

// A session is read in the routine's order (content/routines.json), which need not be the Library's: Home lists it so,
// and Next › follows it, as in Nitya Upasana
test("a session in another order than the Library's: Home lists it so, and Next › follows it @mobile", async ({ page }) => {
  await page.route("**/content/routines.json", (r) =>
    r.fulfill({ json: { evening: { mode: "fixed", texts: ["aarti-jai-jagdish-hare", "vedic-chant-atharvashirsha", "aarti-sukhkarta"] } } }),
  );
  await openSite(page, SETUPS.english);
  await expect(page.locator("#tsl a.tgo")).toHaveCount(3);
  expect(await page.locator("#tsl a.tgo").evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(["./#a10", "./#p1", "./#a1"]);
  await page.locator('#tsl a[href="./#a10"]').click();
  await expect(page.locator("#a10")).toBeVisible();
  for (const next of ["#p1", "#a1"]) {
    await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
    await page.locator("#asn").click();
    await expect.poll(() => page.url()).toContain(next);
    await expect(page.locator(next)).toBeVisible();
  }
  // on the page too, the session's texts are one after another in its order
  const tops = await page.evaluate(() => ["a10", "p1", "a1"].map((id) => document.getElementById(id).getBoundingClientRect().top));
  expect(tops[0]).toBeLessThan(tops[1]);
  expect(tops[1]).toBeLessThan(tops[2]);
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await expect(page.locator("#asn")).toHaveAttribute("aria-label", "Next: Home");
});

// Screen readers and the Tab key follow the page's own order, not the order shown (WCAG 1.3.2, 2.4.3): a session in
// another order than the Library's is moved into it in the page, numbered as on Home, as in Nitya Upasana
test("a session's texts are in session order in the page itself, numbered by the session, for screen readers and Tab @mobile", async ({ page }) => {
  await page.route("**/content/routines.json", (r) =>
    r.fulfill({ json: { evening: { mode: "fixed", texts: ["aarti-shendur-laal-chadhayo", "vedic-chant-atharvashirsha", "aarti-sukhkarta"] } } }),
  );
  await openSite(page, SETUPS.marathi);
  await page.locator('#tsl a[href="./#a2"]').click();
  await expect(page.locator("#a2")).toBeVisible();
  // the page's own order (what screen readers and Tab follow), not only the order shown
  const inPage = () => page.evaluate(() => [...document.querySelectorAll("#main > .ash.inrun")].map((x) => x.id));
  await expect.poll(inPage).toEqual(["a2", "p1", "a1"]);
  // each numbered by its place in the session, as on Home's list; the Library's number (per section) hidden while it runs
  const numbers = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("#main > .ash.inrun h2")].map((h) =>
        [...h.querySelectorAll(".no > span")]
          .filter((n) => n.getClientRects().length)
          .map((n) => n.textContent)
          .join(" "),
      ),
    );
  expect(await numbers()).toEqual(["१.", "२.", "३."]);
  // Tab goes from the first text's fold button to the second's, each told apart by its text's title
  await page.locator("#a2 .afb").focus();
  await expect(page.locator("#a2 .afb")).toHaveAccessibleDescription(/शेंदुर/);
  let next = "";
  for (let i = 0; i < 40 && !next; i++) {
    await page.keyboard.press("Tab");
    next = await page.evaluate(() => (document.activeElement.matches(".afb") ? document.activeElement.closest(".ash").id : ""));
  }
  expect(next).toBe("p1");
  // leaving the session puts the pieces back in the Library's order, with the Library's numbers
  await page.locator("#ash").click();
  await expect(page.locator("html")).not.toHaveAttribute("data-run", "1");
  expect(await page.evaluate(() => [...document.querySelectorAll("#main > .ash")].map((x) => x.id))).toEqual(["p1", "a1", "a2"]);
  await expect(page.locator("#main .rno")).toHaveCount(0);
});

// About's version line: the version, under it the offline state at its start, and the round button beside them, a
// 44px target named for what it does; on the narrowest phone too
test("the version line: the version, its state under it, and the round Check for updates button beside them", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, SETUPS.english);
  await page.locator("#aa").click();
  await settingsTab(page, "about");
  await expect(page.locator("#upr .sp-l > span").first()).toHaveText(/^Version \d/);
  await expect(page.locator("#upd")).toHaveAccessibleName("Check for updates");
  await expect(page.locator("#uph")).toBeHidden();
  for (const w of [390, 320]) {
    await page.setViewportSize({ width: w, height: 700 });
    const box = async (sel) => await page.locator(sel).boundingBox();
    const v = await box("#upr .sp-l > span"),
      s = await box("#ups"),
      b = await box("#upd");
    expect(Math.abs(s.x - v.x), w + ": the state under the version, at its start").toBeLessThan(2);
    expect(s.y, w + ": under it").toBeGreaterThan(v.y + v.height - 2);
    expect(b.x, w + ": the button beside them").toBeGreaterThan(Math.max(v.x + v.width, s.x + s.width) - 1);
    expect(Math.round(b.width) + "x" + Math.round(b.height), w + ": 44px").toBe("44x44");
  }
});

// A title tapped on Home: its text lands just under the top bar and stays there while the page settles (fonts arriving,
// the text fitted again), in every font; Bold's texts above it once grew enough to scroll it out of view
// (js/core/apply.js holdAim())
for (const fnt of ["classic", "std", "bold"])
  test(`a title tapped on Home stays just under the top bar, ${fnt} @mobile`, async ({ page }) => {
    await openSite(page, { ...SETUPS.marathi, fnt });
    await page.locator('#tsl a[href="./#a3"]').click();
    await page.waitForTimeout(1000);
    const top = await page.locator("#a3").evaluate((e) => e.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top).toBeLessThan(120);
  });

// Back puts focus on the button that opened the page, in Safari too, which focuses no button that is clicked or tapped
// (js/features/overlays.js notes the button pressed; Satish, 2026-11-02, from Nitya Upasana)
test("Settings and the Library: closing returns focus to the button that opened them, in every browser", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page.locator("#aa").click();
  await expect(page.locator("#panel")).toBeVisible();
  await page.locator("#xc").click();
  await expect(page.locator("#panel")).toBeHidden();
  await expect(page.locator("#aa")).toBeFocused();
  await page.locator("#asq").click();
  await expect(page.locator("#jump")).toBeVisible();
  await page.locator("#jbk").click();
  await expect(page.locator("#jump")).toBeHidden();
  await expect(page.locator("#asq")).toBeFocused();
});

test("scrolling through a text: every verse on screen is shown at once, with no fade-in to blank it @mobile", async ({ page }) => {
  // (Satish, 2026-11-09: each verse used to show, go blank and fade back in once it was well on screen, so a page read
  // flickered all the way down; the same in both apps)
  const errors = [];
  await openSite(page, SETUPS.english, { errors });
  const id = await page.evaluate(() => {
    const ps = window.CONTENT.categories.flatMap((c) => c.pieces);
    return ps.reduce((a, b) => ((b.items || []).length > (a.items || []).length ? b : a)).id;
  });
  await page.goto("./#" + id);
  await page.waitForTimeout(600);
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => scrollBy(0, 900));
    const hidden = await page.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return [...document.querySelectorAll(".ash .item")]
        .filter((x) => {
          const r = x.getBoundingClientRect();
          return r.bottom > 0 && r.top < innerHeight && r.height > 0;
        })
        .filter((x) => x.getAnimations().length || getComputedStyle(x).opacity !== "1").length;
    });
    expect(hidden).toBe(0);
  }
  expect(errors).toEqual([]);
});

// The top bar names the app, always: while a piece is read, while the Library is open over it, and after (it named the
// piece once its heading had scrolled under the bar, review B6, 2026-11-10; Satish 2026-11-17, as in Nitya Upasana:
// "stop changing stuff in app title", the pill says what is read)
test("the top bar names the app while a piece is read, while the Library is open, and after @mobile", async ({ page }) => {
  await openSite(page, SETUPS.english, { hash: "#a1" });
  await page.evaluate(() => scrollBy(0, 600));
  await page.waitForTimeout(200);
  await expect(page.locator("#btt")).toHaveText("Sankathara Chaturthi");
  await page.evaluate(() => /** @type {HTMLElement} */ (document.getElementById("asq")).click());
  await expect(page.locator("#jump")).toBeVisible();
  await expect(page.locator("#btt")).toHaveText("Sankathara Chaturthi");
  await page.keyboard.press("Escape");
  await expect(page.locator("#jump")).toBeHidden();
  await expect(page.locator("#btt")).toHaveText("Sankathara Chaturthi");
});

// The smallest phones: the app's name would show as "संकटहर …", so the picture alone stands for it there (the link
// keeps its name for screen readers), while a piece is read too (review B6, 2026-11-10)
test("at 320px the top bar shows the picture, not a cut name", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openSite(page, SETUPS.marathi);
  await expect(page.locator("#bt svg")).toBeVisible();
  await expect(page.locator("#btt")).toBeHidden();
  await expect(page.locator("#bt")).toHaveAccessibleName(/संकटहर चतुर्थी/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(() => {
    location.hash = "#a1";
  });
  await expect(page.locator("#a1")).toBeVisible();
  await page.evaluate(() => scrollBy(0, 600));
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await expect(page.locator("#bt svg")).toBeVisible();
  await expect(page.locator("#btt")).toBeHidden();
});

// The bottom bar's buttons: each icon with its word under it, in the menu language (as in Nitya Upasana: icons alone,
// from 2026-11-13, were hard to tell apart; the review of 2026-11-15). The word is the button's name. Under 360px
// the icon alone; on a phone held sideways the word alone
test("the bottom bar shows each icon with its word under it @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await expect(page.locator("#ash")).toHaveAccessibleName("Home");
  await expect(page.locator("#asq")).toHaveAccessibleName("Library");
  await expect(page.locator("#rsb")).toHaveAccessibleName("Reading");
  for (const b of ["#ash", "#asq", "#rsb"]) {
    await expect(page.locator(b + " .asil")).toBeVisible();
    const fit = await page.locator(b).evaluate((e) => {
      const r = e.getBoundingClientRect(),
        w = e.querySelector(".asil").getBoundingClientRect(),
        i = e.querySelector("svg").getBoundingClientRect();
      // (on a computer the three are in the top bar, the word beside its icon)
      const rail = document.documentElement.hasAttribute("data-rail");
      return {
        tap: r.width >= 44 && r.height >= 44,
        wordIn: w.left >= r.left && w.right <= r.right && w.bottom <= r.bottom,
        under: rail ? w.left >= i.right : w.top >= i.bottom,
      };
    });
    expect(fit, b).toEqual({ tap: true, wordIn: true, under: true });
  }
  // and the bar is no taller than its round Prev and Next buttons need, as it was with icons alone
  expect(await page.locator("#asi").evaluate((e) => e.getBoundingClientRect().height)).toBeLessThanOrEqual(58);
});

test("the bottom bar: icons alone on the smallest phones, words alone on a phone held sideways", async ({ page }) => {
  await page.setViewportSize({ width: 340, height: 640 });
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  const untuck = () => page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await untuck();
  expect(await page.locator("#asq .asil").evaluate((e) => getComputedStyle(e).height)).toBe("1px");
  await expect(page.locator("#asq svg")).toBeVisible();
  await page.setViewportSize({ width: 844, height: 390 });
  await untuck();
  await expect(page.locator("#asq .asil")).toBeVisible();
  await expect(page.locator("#asq svg")).toBeHidden();
  expect(await page.locator("#asq").evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
});

// Both languages: the title's lines each centred in its card, and the dhrupad's label its two words, on one line
test("Marathi + English: the title centred in its card, and the dhrupad's label on one line @mobile", async ({ page }) => {
  await openSite(page, SETUPS.both, { hash: "#a1" });
  const off = await page.locator("#a1 header").evaluate((h) => {
    const r = document.createRange();
    r.selectNodeContents(h.querySelector("h2 .en"));
    const b = r.getBoundingClientRect(),
      c = h.getBoundingClientRect();
    return Math.abs((b.left + b.right) / 2 - (c.left + c.right) / 2);
  });
  expect(off).toBeLessThanOrEqual(2);
  await expect(page.locator("#a1 .rftop .lab .lab-how").first()).toBeHidden();
});

// A phone held sideways: the Library has the whole short screen, Back and the search box in one row at the top
test("the Library on a phone held sideways: the whole screen, one header row", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openSite(page, SETUPS.marathi);
  await page.locator("#asq").click();
  await expect(page.locator("#jump")).toBeVisible();
  expect(await page.locator(".bar").evaluate((e) => getComputedStyle(e).visibility)).toBe("hidden");
  const row = await page.evaluate(() => ["#jump", "#jbk", "#q"].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)));
  expect(row[0]).toBe(0);
  expect(Math.abs(row[1] - row[2])).toBeLessThanOrEqual(4);
  await page.locator("#jbk").click();
  await expect(page.locator("#jump")).toBeHidden();
  expect(await page.locator(".bar").evaluate((e) => getComputedStyle(e).visibility)).toBe("visible"); // Settings too (its rule had landed inside an animation's block here and never applied: found 2026-11-15)
  await page.locator("#aa").click();
  await expect(page.locator("#panel")).toBeVisible();
  expect(await page.locator(".bar").evaluate((e) => getComputedStyle(e).visibility)).toBe("hidden");
  expect(await page.locator("#panel").evaluate((e) => Math.round(e.getBoundingClientRect().top))).toBe(0);
});

// Go to (js/features/where.js, as in Nitya Upasana, Satish 2026-11-14): in a long text or a session the pill shown while
// the bars are tucked away says where the reading is and opens a sheet of the places to go to, made from the text's own
// parts and a session's texts. The top bar's title stays the site's name (Satish 2026-11-17).
/** The bars tucked away, as while scrolling down: the pill at the top in their place */
const tuckIn = (page) => page.evaluate(() => document.documentElement.setAttribute("data-tuck", "1"));
/** Go to opened from the pill (a jump brings the bars back, so it is tucked away again first) */
async function goTo(page) {
  await tuckIn(page);
  await page.locator("#tkb").click();
}
async function toLine(page, l) {
  await page.evaluate((l) => {
    const el = document.querySelector('.wrap > .ash [data-l="' + l + '"]');
    scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.3);
  }, l);
  await page.waitForTimeout(400);
  await page.evaluate(() => document.documentElement.setAttribute("data-tuck", "1"));
  await page.waitForTimeout(150);
}

test("Go to in the Atharvashirsha: its parts by number, one tap away; Back returns @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await readText(page, "p1");
  await toLine(page, "p1l30");
  // the pill opens Go to; the title is the site's name, as it is on Home
  await expect(page.locator("#tkb")).toBeVisible();
  await expect(page.locator("#btt")).toHaveText("संकटहर चतुर्थी");
  await expect(page.locator("#tkw")).toHaveText("२");
  await goTo(page);
  await expect(page.locator("#gtl .gt-go")).toHaveCount(5);
  await expect(page.locator('#gtl [aria-current="location"]')).toHaveText(/२/);
  await page.locator("#gtl .gt-go").nth(3).click();
  await expect(page.locator("#tkw")).toHaveText("४");
  await expect(page.locator("#btt")).toHaveText("संकटहर चतुर्थी");
  await page.goBack();
  await expect(page.locator("#tkw")).toHaveText("२");
});

test("after Go to, focus is on the line gone to, and the tab names the text @mobile", async ({ page }) => {
  // (as in Nitya Upasana, Satish 2026-11-14: a screen reader began again at the text's title after a jump)
  await openSite(page, SETUPS.marathi);
  await expect(page).toHaveTitle("Sankathara Chaturthi");
  await readText(page, "p1");
  await toLine(page, "p1l30");
  await expect(page).toHaveTitle(/ · Sankathara Chaturthi$/);
  await goTo(page);
  const to = page.locator("#gtl .gt-go").nth(3);
  const line = await to.getAttribute("data-line");
  await to.click();
  expect(await page.evaluate(() => document.activeElement.tagName + " " + document.activeElement.getAttribute("data-l"))).toBe("P " + line);
});

test("Go to in a session: which text of how many, and the session's texts to go to @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page
    .locator("a.tgo")
    .nth(1)
    .evaluate((a) => a.click());
  await expect(page.locator("html")).toHaveAttribute("data-run", "1");
  await page.evaluate(() => scrollBy(0, 300));
  await page.waitForTimeout(300);
  await tuckIn(page);
  // the pill's small line: which text of how many; the large line: the text's title, without the number the small line gives
  await expect(page.locator("#tkt")).toHaveText(/^[०-९]+ \/ [०-९]+$/);
  await expect(page.locator("#tkw")).not.toHaveText(/^[०-९0-9]+\./);
  await expect(page.locator("#tkw")).not.toHaveText("");
  await page.locator("#tkb").click();
  const rows = page.locator("#gtl .gt-go");
  expect(await rows.count()).toBe(await page.locator("a.tgo").count());
  // another text of the session: the page goes to it (its address), and the session goes on
  const to = (await page.locator("a.tgo").last().getAttribute("href")).split("#")[1];
  await rows.last().click();
  await expect(page.locator("#goto")).toBeHidden();
  await expect(page).toHaveURL(new RegExp("#" + to + "$"));
  await expect(page.locator("html")).toHaveAttribute("data-run", "1");
});

test("with the bars tucked away, the pill at the top says where the reading is, large and bold, and opens Go to @mobile", async ({ page }) => {
  // (as in Nitya Upasana, Satish 2026-11-14: the name in view while reading is the one to tap; 2026-11-17: "make the
  // pill larger and bold on all devices")
  await openSite(page, SETUPS.marathi);
  await readText(page, "p1");
  await toLine(page, "p1l30");
  await page.evaluate(() => document.documentElement.setAttribute("data-tuck", "1"));
  const pill = page.locator("#tkb");
  await expect(page.locator("#tkw")).toHaveText("२");
  await expect(pill).toHaveAccessibleName(/^Go to: /);
  const pb = await pill.boundingBox();
  expect(pb.y).toBeGreaterThanOrEqual(10);
  expect(pb.height).toBeGreaterThanOrEqual(52);
  const place = await page.locator("#tkw").evaluate((e) => [parseFloat(getComputedStyle(e).fontSize), getComputedStyle(e).fontWeight]);
  expect(place[0]).toBeGreaterThanOrEqual(17);
  expect(place[1]).toBe("700");
  expect((await page.locator("#tkw").boundingBox()).y).toBeGreaterThan((await page.locator("#tkt").boundingBox()).y);
  await pill.click();
  await expect(page.locator("#goto")).toBeVisible();
  const cb = await page.locator("#goto .rsc").boundingBox();
  expect(cb.y).toBeLessThan(20);
  await page.keyboard.press("Escape");
  await expect(page.locator("#goto")).toBeHidden();
  await expect(pill).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.hasAttribute("data-tuck"))).toBe(true);
  await pill.click();
  await page.locator("#gtl .gt-go").nth(3).click();
  await expect(page.locator("#tkw")).toHaveText("४");
});

test("a short aarti's tucked pill is its name alone, and a tap on it brings the bars back @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await readText(page, "a1");
  await page.evaluate(() => scrollBy(0, 400));
  await page.waitForTimeout(300);
  await page.evaluate(() => document.documentElement.setAttribute("data-tuck", "1"));
  await expect(page.locator("#tkw")).toBeEmpty();
  await expect(page.locator("#tkb svg")).toBeHidden();
  await page.locator("#tkb").click();
  await expect.poll(() => page.evaluate(() => document.documentElement.hasAttribute("data-tuck"))).toBe(false);
});

test("the title stays the site's name, the Home link, while a text is read @mobile", async ({ page }) => {
  // (Satish 2026-11-17, as in Nitya Upasana: "stop changing stuff in app title")
  await openSite(page, SETUPS.marathi);
  await readText(page, "a1");
  await page.evaluate(() => scrollBy(0, 400));
  await page.waitForTimeout(300);
  await page.evaluate(() => document.documentElement.removeAttribute("data-tuck"));
  await expect(page.locator("#btt")).toHaveText("संकटहर चतुर्थी");
  await expect(page.locator("#bt")).toHaveAttribute("href", "./");
});

// ==== The desktop review of 2026-11-15 (Satish: start with 1, 2, 4 and 5) ====

// With a keyboard: / opens the Library at its search box; while a text is read ← → are Prev and Next; never while
// typing or inside a group of choices, and nothing under an open page
test("a keyboard: / opens the Library's search, and ← → go to the previous and next text", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  const at = () => page.evaluate(() => location.hash);
  await page.waitForTimeout(300);
  await page.keyboard.press("ArrowRight");
  await expect.poll(at).toBe("#a2");
  await page.keyboard.press("ArrowLeft");
  await expect.poll(at).toBe("#a1");
  // with Alt held (the browser's own Back), nothing
  await page.keyboard.press("Alt+ArrowRight");
  expect(await at()).toBe("#a1");
  await page.keyboard.press("/");
  await expect(page.locator("#jump")).toBeVisible();
  await expect(page.locator("#q")).toBeFocused();
  // typing in the box: a / and the arrows are the box's own
  await page.keyboard.type("a/b");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#q")).toHaveValue("a/b");
  expect(await at()).toBe("#a1");
  await page.locator("#q").fill("");
  // from elsewhere in the open Library, / goes back to the box
  await page.locator("#jbk").focus();
  await page.keyboard.press("/");
  await expect(page.locator("#q")).toBeFocused();
  await page.keyboard.press("Escape");
  // under Settings the keys do nothing
  await page.locator("#aa").click();
  await expect(page.locator("#panel")).toBeVisible();
  await page.locator("#xc").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("/");
  await expect(page.locator("#jump")).toBeHidden();
  expect(await at()).toBe("#a1");
});

// A computer, one column: the dhrupad's rule beside its lines, not at the page's left edge; the Library's search box
// as wide as the tabs above it
test("a computer: the dhrupad's rule stands beside its lines, and the Library's search box is as wide as its tabs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  const gap = await page.locator("#a1 .rftop .verse").evaluate((v) => {
    const r = document.createRange();
    r.selectNodeContents(/** @type {Element} */ (v.querySelector("p")));
    return r.getBoundingClientRect().left - v.getBoundingClientRect().left;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThan(80);
  await page.keyboard.press("/");
  const wide = await page.evaluate(() => {
    const r = (/** @type {string} */ s) => /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect();
    return [Math.round(r("#q").left - r(".libhd").left), Math.round(r(".libhd").right - r("#q").right)];
  });
  expect(wide).toEqual([0, 0]);
});

// Two columns of stanzas: a stanza with none beside it (the last of three) is centred across both, not alone on the left
test("two columns: a last stanza with none beside it is centred across both", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  await expect(page.locator("html")).toHaveAttribute("data-cols", "2");
  const at = await page.locator("#a1 .items").evaluate((b) => {
    const main = [...b.children].filter((e) => e.classList.contains("item") && !e.classList.contains("rf") && !e.classList.contains("dh"));
    const last = main[main.length - 1].getBoundingClientRect(),
      box = b.getBoundingClientRect();
    return {
      odd: main.length % 2,
      off: Math.abs((last.left + last.right) / 2 - (box.left + box.right) / 2),
      first: main[0].classList.contains("c1") && main[1].classList.contains("c2"),
    };
  });
  expect(at.odd, "Sukhkarta has three stanzas").toBe(1);
  expect(at.first, "the first two side by side").toBe(true);
  expect(at.off, "the last one centred").toBeLessThanOrEqual(2);
});

// As in Nitya Upasana (board 3 of the desktop mock-ups, Satish, 2026-11-15): on a computer Home, Library and Reading stand in the
// top bar with their words, a stand-in for the search box beside them; the bottom bar is only Prev and Next, at the
// two sides of the text. The buttons themselves move, and move back when the window narrows
test("on a computer Home, Library and Reading are in the top bar, and go back to the bottom bar on a narrow window", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openSite(page, SETUPS.marathi, { hash: "#a1" });
  const ids = (sel) => page.locator(sel).evaluateAll((l) => l.filter((b) => b.getClientRects().length).map((b) => b.id));
  expect(await ids("body > .bar button, body > .bar a")).toEqual(["bt", "ash", "asq", "rsb", "bar-find", "tmb", "aa"]);
  expect(await ids("#asi button")).toEqual(["asv", "asn"]);
  // each with its word showing, on one line, and nothing wider than the bar
  for (const b of ["#ash", "#asq", "#rsb"]) {
    await expect(page.locator(b + " .asil")).toBeVisible();
    expect(await page.locator(b).evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  }
  await expect(page.locator("#asq")).toHaveAccessibleName("Library");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Prev and Next: at the two sides of the text's area, clear of the text's lines
  const side = await page.evaluate(() => {
    const r = (/** @type {string} */ s) => /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect();
    const line = document.createRange();
    line.selectNodeContents(/** @type {Element} */ (document.querySelector("#a1 .items p")));
    const t = line.getBoundingClientRect();
    return { prev: r("#asv").right <= t.left, next: r("#asn").left >= t.right, far: r("#asn").left - r("#asv").right > 400 };
  });
  expect(side).toEqual({ prev: true, next: true, far: true });
  // the keys still work the buttons, wherever they stand
  await page.locator("#asn").click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#a2");
  // the stand-in says what the box says, and opens the Library with the box ready
  await expect(page.locator("#bar-find")).toHaveAccessibleName("Find a text or a line");
  await page.locator("#bar-find").click();
  await expect(page.locator("#jump")).toBeVisible();
  await expect(page.locator("#q")).toBeFocused();
  await page.keyboard.press("Escape");
  // Reading's sheet drops from the bar, under its button
  await page.locator("#rsb").click();
  const sheet = await page.evaluate(() => {
    const r = (/** @type {string} */ s) => /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect();
    return { under: r("#rsh .rsc").top >= r("body > .bar").bottom - 1 && r("#rsh .rsc").top < 120, at: Math.abs(r("#rsh .rsc").left - r("#rsb").left) };
  });
  expect(sheet.under).toBe(true);
  expect(sheet.at).toBeLessThanOrEqual(2);
  await page.keyboard.press("Escape");
  await expect(page.locator("#rsh")).toBeHidden();
  // on Home the same buttons in the same places (Home among them), and no bottom bar's buttons at all
  const lib = await page.locator("#asq").evaluate((e) => e.getBoundingClientRect().left);
  await page.locator("#ash").click();
  await expect(page.locator("html")).toHaveAttribute("data-home", "1");
  await expect(page.locator("#ash")).toBeVisible();
  expect(await page.locator("#asq").evaluate((e) => e.getBoundingClientRect().left)).toBe(lib);
  expect(await ids("#asi button")).toEqual([]);
  // a narrow window: back in the bottom bar, in their order
  await page.setViewportSize({ width: 820, height: 1000 });
  await expect(page.locator("#bar-nav")).toBeHidden();
  await expect(page.locator("#bar-find")).toBeHidden();
  expect(await page.locator("#asi button").evaluateAll((l) => l.map((b) => b.id))).toEqual(["asv", "ash", "asq", "rsb", "asn"]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(() => page.locator("#bar-nav button").evaluateAll((l) => l.map((b) => b.id))).toEqual(["ash", "asq", "rsb"]);
});

test("a computer's top bar in Marathi at 1100px, where the wide layout starts here: every word whole, and readable in every theme", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await openSite(page, SETUPS["marathi-menus"], { hash: "#a1" });
  const cut = await page.locator("#bar-nav button, #tmb").evaluateAll((l) => l.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.id));
  expect(cut).toEqual([]);
  await expect(page.locator("#bar-find")).toBeVisible();
  expect(await page.locator("#bar-find").evaluate((e) => e.getBoundingClientRect().width)).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await axeEveryTheme(page, ["body > .bar", "#asc"])).toEqual(noViolations());
});

// At a place in a long text of the session, the small line starts with the title, without its number, the part that
// gives way; the count stays whole after it (last, the title was cut off down to its number; Nitya Upasana, 2026-11-15)
test("Go to in a session at a place in a long text: the title first in the small line, the count whole @mobile", async ({ page }) => {
  await openSite(page, SETUPS.marathi);
  await page
    .locator("a.tgo")
    .first()
    .evaluate((a) => a.click());
  await expect(page.locator("html")).toHaveAttribute("data-run", "1");
  // (its section, from the link: the Atharvashirsha, the session's first text)
  const id = (await page.locator("a.tgo").first().getAttribute("href")).split("#")[1];
  await page.evaluate((id) => {
    const shown = [...document.querySelectorAll("#" + id + " [data-l]")].filter((e) => e.getClientRects().length);
    const el = shown[shown.length - 12];
    scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.3);
  }, id);
  await page.waitForTimeout(400);
  await page.evaluate(() => scrollBy(0, 40));
  await page.waitForTimeout(400);
  await page.evaluate(() => document.documentElement.setAttribute("data-tuck", "1"));
  await expect(page.locator("#tkw .wh-at")).toBeVisible();
  const parts = page.locator("#tkt > span:not(.wh-dot)");
  await expect(parts).toHaveCount(2);
  await expect(parts.nth(0)).toHaveClass("wh-in");
  await expect(parts.nth(0)).not.toHaveText(/^\s*[0-9०-९]+\./);
  await expect(parts.nth(1)).toHaveText(/^[०-९]+ \/ [०-९]+$/);
  const whole = await page.locator("#tkt .wh-n").evaluate((s) => s.getBoundingClientRect().right <= s.closest("#tkt").getBoundingClientRect().right + 1);
  expect(whole).toBe(true);
  expect(await parts.nth(0).evaluate((e) => getComputedStyle(e).textOverflow)).toBe("ellipsis");
});

// Any other opening (as in Nitya Upasana, 2026-11-21): the plain splash stays about 1.5 s, the lamps lighting in turn,
// then Home; a tap ends it sooner, and a reload in the same visit does not show it again.
test("any later opening keeps the splash about 1.5 s, then Home; a tap ends it sooner @mobile", async ({ page }) => {
  // what the splash was doing the moment the page became ready, and whether it went after that (not timed here: a slow
  // test machine can take longer than 1.5 s to settle, fonts and all)
  await page.addInitScript(() => {
    const seen = {};
    window.__splash = seen;
    new MutationObserver(() => {
      const spl = document.getElementById("spl");
      if (!spl) return;
      if (document.documentElement.hasAttribute("data-ready") && !seen.ready) {
        seen.ready = true;
        seen.visibleAtReady = getComputedStyle(spl).visibility;
      }
      if (spl.classList.contains("done") && !seen.done) seen.done = seen.ready ? "after" : "before";
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-ready", "class"] });
  });
  await openSite(page, {}, { brief: true });
  const spl = page.locator("#spl");
  await expect(spl).toHaveClass(/brief/);
  await expect(spl).not.toHaveClass(/launch/);
  // the page was ready, and the splash still up; then it went by itself, leaving Home
  expect(await page.evaluate(() => window.__splash.visibleAtReady)).toBe("visible");
  await expect(spl).toBeHidden({ timeout: 4000 });
  expect(await page.evaluate(() => window.__splash.done)).toBe("after");
  await expect(page.locator("#skc")).toBeVisible();
  // reloaded in the same visit: not again
  await page.reload();
  await settle(page);
  await expect(spl).not.toHaveClass(/brief/);
  await expect(spl).toBeHidden();
  // a new visit (the app closed and opened again): a tap ends it
  await page.evaluate(() => sessionStorage.removeItem("sankathara-opened"));
  await page.reload();
  await settle(page);
  await expect(spl).toHaveClass(/brief/);
  await spl.dispatchEvent("click");
  await expect(spl).toHaveClass(/skip/);
  await expect(spl).toBeHidden();
});

// Not for a reader who asks for less motion: the page shows as soon as it is ready.
test("the short splash is not kept for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openSite(page, {}, { brief: true });
  await expect(page.locator("#spl")).not.toHaveClass(/brief/);
  await expect(page.locator("#spl")).toBeHidden();
});

// The launch animation (js/splash.js, js/features/launch.js): the first opening of the day, the next Chaturthi's lines
// first, then the words round the picture lit letter by letter, then Home. Once a day: opened again, the plain splash.
test("the first opening of the day shows the next Chaturthi's date, then lights the letters, then Home @mobile", async ({ page }) => {
  await openSite(page, {}, { launch: true });
  const spl = page.locator("#spl");
  await expect(spl).toHaveClass(/launch/);
  await expect(spl.locator(".splg")).toHaveCount(20);
  await expect(spl.locator(".splh .splwd")).not.toBeEmpty();
  await expect(spl.locator(".splh")).toContainText("Columbus, OH");
  await expect(spl.locator(".splh")).toContainText("Moonrise");
  // who made the site and the version, small at its foot
  const version = (await page.locator('meta[name="version"]').getAttribute("content")).replace(/^aarti-v/, "");
  await expect(spl.locator(".spl-by")).toContainText("A volunteer offering by Satish Ghanekar");
  await expect(spl.locator(".spl-ver")).toHaveText("Version " + version);
  // the date first, then the letters
  await expect(spl.locator(".splwd")).toHaveClass(/on/);
  await expect(spl).toHaveClass(/go/, { timeout: 3000 });
  await expect(spl).toBeHidden({ timeout: 7000 });
  await expect(page.locator("#skc")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("sankathara-launch"))).toBe("2026-10-15");
  await page.reload();
  await settle(page);
  await expect(spl).not.toHaveClass(/launch/);
});

test("on a Sankathara Chaturthi the launch animation says today and the time to the moonrise @mobile", async ({ page }) => {
  await openSite(page, {}, { launch: true, now: new Date("2026-11-27T17:00:00-05:00") });
  const spl = page.locator("#spl");
  await expect(spl.locator(".splh")).toContainText("Sankathara Chaturthi today");
  // (counted from when the lines are written, a moment after 17:00)
  await expect(spl.locator(".splh")).toContainText(/Moonrise 8:23 pm · in 3 h 2[34] min/);
});

// An iPhone keeps the scripts it has in memory until the app is closed, so after an update the new launch part can
// meet the last version's date card and words. It must still start, and the app with it (2026-11-19, Nitya Upasana:
// a name it imported was missing, every script stopped, and the app stayed on its splash).
test("the launch animation starts with the last version's date card and words, and so does the app @mobile", async ({ page }) => {
  // the files as the last version had them: without the parts this one added
  await page.route(/\/js\/(features\/date-card|strings\/(en|mr))\.js$/, async (route) => {
    const body = (await (await route.fetch()).text())
      .replace("export function launchLines(", "function launchLines(")
      .replace(/\n  launch: \{\n    skip: [^\n]*\n  \},/, "");
    await route.fulfill({ contentType: "text/javascript", body });
  });
  await openSite(page, {}, { launch: true });
  const spl = page.locator("#spl");
  await expect(spl).toHaveClass(/launch/);
  await expect(spl.locator(".splh > *")).toHaveCount(0);
  await expect(spl).toBeHidden({ timeout: 7000 });
  await expect(page.locator("#skc")).toBeVisible();
});

test("a tap ends the launch animation, and there is none for less motion @mobile", async ({ page }) => {
  await openSite(page, {}, { launch: true });
  const spl = page.locator("#spl");
  await expect(spl.locator(".splskip")).toHaveText("Tap to skip");
  await spl.click();
  await expect(spl).toBeHidden({ timeout: 1000 });
  const calm = await page.context().newPage();
  await calm.emulateMedia({ reducedMotion: "reduce" });
  await openSite(calm, {}, { launch: true });
  await expect(calm.locator("#spl")).not.toHaveClass(/launch/);
});

// The recordings were hard to find under the credit at the end (Satish, 2026-11-26): a card for each at the top, under
// the heading, "▶ Listen: the chanters" with YouTube under it, the same link; the line at the end stays (as in Nitya
// Upasana)
test("a text with a recording has a Listen card at the top: the chanters, YouTube, a whole 44px target @mobile", async ({ page }) => {
  const errors = [];
  await openSite(page, { ...SETUPS.marathi, yt: 1 }, { hash: "#bhajan-gaiye-ganapati-jagvandan", errors });
  const sec = page.locator("#bhajan-gaiye-ganapati-jagvandan");
  const card = sec.locator(".listen-card");
  await expect(card).toHaveCount(1);
  await expect(card).toBeVisible();
  // (what shows: the other language's word is hidden, so read as a person sees it, not the element's whole text)
  expect(await card.evaluate((e) => e.innerText.replace(/\s+/g, " ").trim())).toBe("ऐका: Jagjit Singh YouTube ↗");
  await expect(card).toHaveAccessibleName(/^ऐका ?: Jagjit Singh YouTube$/);
  await expect(card).toHaveAttribute("href", "https://www.youtube.com/watch?v=aASYnk-eaXI&t=15");
  await expect(card).toHaveAttribute("target", "_blank");
  await expect(card).toHaveAttribute("rel", "noopener");
  // above the words, right under the heading, and a whole target
  const [c, h, v] = await Promise.all([card.boundingBox(), sec.locator("header").boundingBox(), sec.locator(".verse").first().boundingBox()]);
  expect(c.y).toBeGreaterThanOrEqual(h.y + h.height - 1);
  expect(c.y + c.height).toBeLessThan(v.y);
  expect(c.height).toBeGreaterThanOrEqual(44);
  expect(c.x + c.width).toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
  await expect(sec.locator(".cr .rec a")).toHaveCount(1);
  expect(errors).toEqual([]);
});

for (const [setup, word] of [
  ["english", "Listen"],
  ["both", "ऐका"],
]) {
  test(`the Listen card in ${setup}: ${word}, once @mobile`, async ({ page }) => {
    await openSite(page, { ...SETUPS[setup], yt: 1 }, { hash: "#bhajan-gaiye-ganapati-jagvandan" });
    const card = page.locator("#bhajan-gaiye-ganapati-jagvandan .listen-card");
    expect(await card.evaluate((e) => e.innerText.replace(/\s+/g, " ").trim())).toBe(word + ": Jagjit Singh YouTube ↗");
  });
}

test("a text with no recording has no Listen card", async ({ page }) => {
  await openSite(page, { ...SETUPS.marathi, yt: 1 }, { hash: "#a1" });
  await expect(page.locator("#a1")).toBeVisible();
  await expect(page.locator(".listen-card:visible")).toHaveCount(0);
});
