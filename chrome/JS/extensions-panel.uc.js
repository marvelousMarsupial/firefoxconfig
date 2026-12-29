// ==UserScript==
// @name           Extensions panel
// @description    Alt+Shift+X opens the extensions panel, since its button is hidden
// @ignorecache
// ==/UserScript==

(function () {
  // Some extensions (uBlock) pin their button to the toolbar, which leaves them out of
  // the panel. The toolbar is hidden, so move them back first.
  function openPanel() {
    for (const id of CustomizableUI.getWidgetIdsInArea(CustomizableUI.AREA_NAVBAR)) {
      if (CustomizableUI.isWebExtensionWidget(id)) {
        CustomizableUI.addWidgetToArea(id, CustomizableUI.AREA_ADDONS);
      }
    }
    gUnifiedExtensions.togglePanel();
  }

  // attachToWindow waits until the window is ready
  UC_API.Hotkeys.define({
    id: "key_extensions_panel",
    modifiers: "alt shift",
    key: "X",
    command: openPanel,
  }).attachToWindow(window);
})();
