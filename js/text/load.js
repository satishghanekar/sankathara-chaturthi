// @ts-check
// Loading the texts: fetches content/library.json (the sections, वैदिक मंत्र and आरती, each with its texts in reading
// order, and so the piece numbers), content/credits.json (who and what the texts come from, each once),
// content/wiki.json (each page a link names, with its title on each Wikipedia: js/core/wiki.js) and every text file
// the library lists (content/texts/), builds CONTENT from them (js/text/content.js, as in Nitya Upasana) and turns the page into Kannada
// letters when that is the chosen language. js/main.js waits for this before it starts the other parts;
// js/core/page.js then builds the pieces where index.html keeps their place (#pieces).
// It also fetches content/routines.json, the evening routine the home page lists (js/features/session-card.js), at the
// same time; without it the texts still load and the list is empty. And content/pdfs.json, the books the Library's
// Books tab lists (js/features/pdfs.js); without it the tab is not shown.

import { buildContent } from "./content.js";

/**
 * What was loaded, for the parts that need it after start-up: the library (content/library.json), the routine
 * (content/routines.json; null when it could not be loaded) and the Library's books (content/pdfs.json, as read; null
 * without it, and then the Books tab is not shown), as in Nitya Upasana
 * @type {{ library: import("./content.js").Library | null, routine: import("../core/routine.js").Routine | null, pdfs: unknown }}
 */
export const loaded = { library: null, routine: null, pdfs: null };

/**
 * @param {string} url
 * @returns {Promise<Response>}
 */
function get(url) {
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error(url + ": " + r.status);
    return r;
  });
}

/** @param {(part: string, lang: string) => any} [words]  the menu words (menuWords): the site's words around a text and
 *   Wikipedia's names, in each language (given by js/main.js, as in Nitya Upasana) @returns {Promise<void>} */
export function load(words) {
  /** @param {string} url */
  var json = function (url) {
    return get(url).then(function (r) {
      return r.json();
    });
  };
  // the routine (content/routines.json), fetched alongside the library
  var routine = json("content/routines.json").then(
    function (/** @type {import("../core/routine.js").Routine} */ o) {
      loaded.routine = o && typeof o === "object" ? o : null;
    },
    function (/** @type {unknown} */ e) {
      console.warn(e);
    },
  );
  // (without the Wikipedia pages, a credit's link goes to the English page it names)
  var wiki = json("content/wiki.json").catch(function (/** @type {unknown} */ e) {
    console.warn(e);
    return null;
  });
  // (without the credits, the texts show none)
  var credits = json("content/credits.json").catch(function (/** @type {unknown} */ e) {
    console.warn(e);
    return null;
  });
  var texts = Promise.all([json("content/library.json"), wiki, credits]).then(function (both) {
    /** @type {import("./content.js").Library} */
    var lib = both[0];
    loaded.library = lib;
    // every text the library lists, each from its own file
    /** @type {string[]} */
    var ids = [];
    lib.categories.forEach(function (c) {
      ids = ids.concat(c.texts);
    });
    // and the other versions of a text sung in more than one way (js/features/versions.js)
    var vs = lib.versions || {};
    for (var v in vs) ids = ids.concat(vs[v]);
    return Promise.all(
      ids.map(function (id) {
        return get("content/texts/" + id + ".txt").then(function (r) {
          return r.text();
        });
      }),
    ).then(function (raw) {
      /** @type {Record<string, string>} */
      var files = {};
      ids.forEach(function (id, i) {
        files[id] = raw[i];
      });
      /** @type {any} */
      var w = window;
      w.CONTENT = buildContent(lib, files, { wiki: both[1], credits: both[2], words: words || null });
      // the page shows only the sections that have texts (Nitya Upasana's library also lists the empty ones)
      w.CONTENT.categories = w.CONTENT.categories.filter(function (/** @type {{ pieces: unknown[] }} */ c) {
        return c.pieces.length;
      });
      // the pieces are built by js/core/page.js (pieceEl), each in the chosen script; the rest of the page is turned
      // into it now
      w.SCR.page();
    });
  });
  // the Library's books (content/pdfs.json), fetched alongside too: the printed book, js/features/pdfs.js
  var pdfs = json("content/pdfs.json").then(
    function (/** @type {unknown} */ o) {
      loaded.pdfs = o;
    },
    function (/** @type {unknown} */ e) {
      console.warn(e);
    },
  );
  return Promise.all([texts, routine, pdfs]).then(function () {});
}
