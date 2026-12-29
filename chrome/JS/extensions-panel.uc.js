// ==UserScript==
// @name           Extensions panel
// @description    Alt+Shift+X opens the extensions panel, since its button is hidden
// @ignorecache
// ==/UserScript==

(function () {
  // attachToWindow waits until the window is ready
  UC_API.Hotkeys.define({
    id: "key_extensions_panel",
    modifiers: "alt shift",
    key: "X",
    command: () => gUnifiedExtensions.togglePanel(),
  }).attachToWindow(window);
})();
