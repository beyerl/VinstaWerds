"use strict";

const ext = typeof browser !== "undefined" ? browser : chrome;

const themeSelect = document.getElementById("theme");
const checkbox = document.getElementById("declutter");

// Load the persisted settings into the controls.
ext.storage.local
  .get({ theme: "vinstawerds", declutter: false })
  .then((settings) => {
    themeSelect.value = settings.theme;
    checkbox.checked = settings.declutter;
  });

// Persist a change and ask the active tab to re-apply immediately.
function save(values) {
  ext.storage.local.set(values).then(() => {
    ext.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
      if (tabs[0]) {
        ext.tabs
          .sendMessage(tabs[0].id, { type: "vinstawerds-refresh" })
          .catch(() => {
            // No content script on this page (e.g. about: pages); ignore.
          });
      }
    });
  });
}

themeSelect.addEventListener("change", () => {
  save({ theme: themeSelect.value });
});

checkbox.addEventListener("change", () => {
  save({ declutter: checkbox.checked });
});
