// ==UserScript==
// @name           Status cues
// @description    Shows what the hidden UI would: container or private window, camera and microphone, finished downloads
// @ignorecache
// ==/UserScript==

(async function () {
  await UC_API.Windows.waitWindowLoading(window);
  const HTML = "http://www.w3.org/1999/xhtml";
  const root = document.documentElement;
  const isPrivate = PrivateBrowsingUtils.isWindowPrivate(window);

  // Styled in userChrome.css
  const add = (parent, id) => {
    const el = document.createElementNS(HTML, "div");
    if (id) el.id = id;
    parent.appendChild(el);
    return el;
  };
  const line = add(document.body, "cue-line");
  const notes = add(document.body, "cue-notes");
  const sharing = add(notes, "cue-sharing");

  // ---- Line at the top, and the name in the window title so sway can show it ----
  function showContainer() {
    const id = Number(gBrowser.selectedTab.getAttribute("usercontextid") || 0);
    const c = id && ContextualIdentityService.getPublicIdentityFromId(id);
    line.className = isPrivate ? "private" : c ? `identity-color-${c.color}` : "";
    const name = c ? ContextualIdentityService.getUserContextLabel(id) : "";
    const preface = name ? `[${name}] ` : "";
    if ((root.getAttribute("titlepreface") || "") !== preface) {
      root.setAttribute("titlepreface", preface);
      gBrowser.updateTitlebar();
    }
  }

  // ---- Camera, microphone or screen in use by any tab of this window ----
  function showSharing() {
    const used = gBrowser.tabs.map((t) => t.getAttribute("sharing")).filter(Boolean);
    sharing.textContent = used.length ? `${[...new Set(used)].join(", ")} on` : "";
  }

  const tabs = gBrowser.tabContainer;
  for (const type of ["TabSelect", "SSTabRestoring"]) tabs.addEventListener(type, showContainer);
  tabs.addEventListener("TabAttrModified", showSharing);
  // The closing tab is still in the list during the event
  tabs.addEventListener("TabClose", () => setTimeout(showSharing));
  showContainer();
  showSharing();

  // ---- Finished downloads, in the window used last ----
  const { Downloads } = ChromeUtils.importESModule("resource://gre/modules/Downloads.sys.mjs");
  const seen = new WeakSet();
  const view = {
    onDownloadChanged(d) {
      // Canceled ones are your own doing
      if (!(d.succeeded || d.error) || seen.has(d)) return;
      seen.add(d);
      if (BrowserWindowTracker.getTopWindow({ private: isPrivate }) !== window) return;
      const note = add(notes);
      note.textContent = `${d.succeeded ? "saved" : "failed"} ${PathUtils.filename(d.target.path)}`;
      setTimeout(() => note.remove(), 4000);
    },
  };
  const list = await Downloads.getList(isPrivate ? Downloads.PRIVATE : Downloads.PUBLIC);
  await list.addView(view);
  window.addEventListener("unload", () => list.removeView(view), { once: true });
})();
