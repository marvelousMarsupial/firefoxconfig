// ==UserScript==
// @name           URL bar words
// @description    Typing a word such as settings in the URL bar and pressing Enter opens that page. Arrows walk the actions
// @ignorecache
// ==/UserScript==

(async function () {
  const WORDS = {
    settings: "about:preferences",
    addons: "about:addons",
    downloads: "about:downloads",
    config: "about:config",
  };
  const { PlacesUtils } = ChromeUtils.importESModule("resource://gre/modules/PlacesUtils.sys.mjs");
  await UC_API.Windows.waitWindowLoading(window);

  // Actions such as "Manage settings" are one row to Firefox, and with more than two
  // results the arrows skip it: only Tab gets there. Make the arrows stop at each action
  gURLBar.addEventListener("keydown", (e) => {
    const down = e.key === "ArrowDown";
    if (!(down || e.key === "ArrowUp") || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
    const { view } = gURLBar;
    if (!view.isOpen) return;
    const ACTION = ".urlbarView-action-btn";
    const tabStep = () => view.selectBy(1, { reverse: !down, userPressedTab: true });

    const action = view.selectedElement?.closest(ACTION);
    if ((down ? action?.nextElementSibling : action?.previousElementSibling)?.matches(ACTION)) {
      tabStep();
    } else {
      const from = view.selectedRowIndex;
      const to = from + (down ? 1 : -1);
      const row = from >= 0 && document.querySelectorAll("#urlbar .urlbarView-row")[to];
      const actions = row ? row.querySelectorAll(ACTION) : [];
      if (!actions.length) return;
      view.selectedRowIndex = to;
      // Coming from below, start at the last action
      if (!down) {
        for (let n = 1; n < actions.length; n++) view.selectBy(1, { userPressedTab: true });
      }
    }
    e.preventDefault();
    e.stopPropagation();
  }, true);

  // Firefox's own bookmark keywords, stored in the profile. One you set yourself wins
  for (const [keyword, url] of Object.entries(WORDS)) {
    if (!(await PlacesUtils.keywords.fetch(keyword))) {
      await PlacesUtils.keywords.insert({ keyword, url });
    }
  }
})();
