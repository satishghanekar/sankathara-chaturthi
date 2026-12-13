// @ts-check
// Print book, in the Share menu (#menu-book) above Print texts: a small sheet (#bkm) with the ready-made printed books
// of content/pdfs.json (the evening's book in Devanagari and in English letters), so the book is found where printing
// is looked for, not only in the Library's Books tab (Satish, 2026-12-13). Each row opens its book as the Books tab
// does: a link to the PDF, in a new tab, the phone's or computer's own PDF viewer, to print or share from there; sw.js
// keeps it once opened, and the Books tab's clouds are checked again after (pdfOpened(), js/features/pdfs.js). The
// rows are written when the sheet opens, in the menu language then; the menu item is shown only when there is a book.
// One part of the site script; js/main.js runs each part's init() in order. See js/README.md.

import { byId } from "../core/page.js";
import { loaded } from "../text/load.js";
import { cleanPdfs, pdfHref } from "../core/pdfs.js";
import { esc, mrLang, nameLang, nameOf } from "../core/words.js";
import { menuWords } from "../core/strings.js";
import { ovDone, ovPush } from "./history.js";
import { focusBack } from "./more-menu.js";
import { pdfOpened } from "./pdfs.js";

/** The book's row: a small cover, its title in the menu language (the original in Marathi, Kannada, Telugu and
 * Gujarati menus, as the Library names it), its pages, and Open
 * @param {import("../core/pdfs.js").Pdf} p */
function row(p) {
  var w = menuWords("printBook"),
    lang = nameLang() === "mr" ? mrLang() : "en";
  return (
    '<li><a class="bkr" href="' +
    esc(pdfHref(p)) +
    '" target="_blank" rel="noopener"><span class="bkcv" aria-hidden="true">' +
    (p.language === "en" ? "Aa" : "अ") +
    '</span><span class="bkt"><span class="bkn1" lang="' +
    lang +
    '">' +
    esc(nameOf(p.title)) +
    "</span>" +
    (p.pages ? '<span class="bkn2">' + esc(w.pages(p.pages)) + "</span>" : "") +
    '</span><span class="bkgo" aria-hidden="true">›</span></a></li>'
  );
}

export function init() {
  var item = byId("menu-book"),
    dlg = byId("bkm"),
    list = byId("bkl"),
    x = byId("bkx");
  if (!item || !dlg || !list || !x) return;
  var books = cleanPdfs(loaded.pdfs);
  item.hidden = !books.length;
  if (!books.length) return;
  /** @param {boolean} o */
  function show(o) {
    if (o) {
      list.innerHTML = books.map(row).join("");
      x.setAttribute("aria-label", menuWords("printBook").close);
      ovPush();
    }
    dlg.hidden = !o;
    item.setAttribute("aria-expanded", String(o));
    if (!o) ovDone();
    if (o) byId("bkmt").focus();
    else focusBack(item);
  }
  item.addEventListener("click", function () {
    show(true);
  });
  x.addEventListener("click", function () {
    show(false);
  });
  dlg.addEventListener("click", function (e) {
    var t = /** @type {HTMLElement} */ (e.target);
    if (t === dlg) return show(false);
    // a book opened (in a new tab, or the iPhone's view over the app): the sheet has done its work
    if (t.closest("a.bkr")) {
      pdfOpened();
      dlg.hidden = true;
      item.setAttribute("aria-expanded", "false");
      ovDone();
    }
  });
  // (caught on the way down, so Escape closes only the sheet)
  document.addEventListener(
    "keydown",
    function (e) {
      if (e.key !== "Escape" || dlg.hidden) return;
      e.preventDefault();
      e.stopPropagation();
      show(false);
    },
    true,
  );
}
