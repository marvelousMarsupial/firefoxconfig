// ==UserScript==
// @name           New tab page
// @description    New tabs open DuckDuckGo with focus on the page
// @ignorecache
// ==/UserScript==

(function () {
  const NEWTAB = "https://html.duckduckgo.com/html/";

  // Point new tabs at our URL
  try {
    const { AboutNewTab } = ChromeUtils.importESModule(
      "resource:///modules/AboutNewTab.sys.mjs"
    );
    AboutNewTab.newTabURL = NEWTAB;
  } catch (e) {
    console.error("newtab.uc.js: could not set new tab URL", e);
  }

  // Firefox treats the new tab URL as a blank page: it focuses the URL bar, hides the
  // URL and forgets the tab when closed. DuckDuckGo HTML results keep the same URL,
  // so treat it as a normal page. Focus then goes to the page by itself.
  for (const name of ["isBlankPageURL", "isInitialPage"]) {
    const orig = window[name];
    // Called with a string or an nsIURI
    window[name] = (url) => !(url?.spec ?? url ?? "").startsWith(NEWTAB) && orig(url);
  }
})();
