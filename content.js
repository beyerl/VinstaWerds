"use strict";

// VinstaWerds Dark Mode content script.
// Applies a selectable color theme to the current page and, when enabled,
// declutters the page down to its main container.

const DECLUTTER_ATTR = "data-vinstawerds-removed";
const STYLE_ID = "vinstawerds-style";
const CRT_OVERLAY_ID = "vinstawerds-crt-overlay";

// Cross-browser storage handle (Firefox exposes `browser`, others `chrome`).
const ext = typeof browser !== "undefined" ? browser : chrome;

// Theme definitions. Each theme is a function producing the CSS injected into
// the page, plus a flag for the CRT scanline overlay.
const THEMES = {
  // The original high-contrast theme (default).
  vinstawerds: {
    css: `
      html, body {
        background-color: black !important;
        color: yellow !important;
      }
      a, a * { color: #ffd633 !important; }
    `,
    crt: false,
  },

  // Similar to the VS Code Dark Modern (2026) theme.
  "vscode-dark": {
    css: `
      html, body {
        background-color: #1f1f1f !important;
        color: #cccccc !important;
      }
      a, a * { color: #4daafc !important; }
    `,
    crt: false,
  },

  // Similar to the VS Code Light Modern (2026) theme.
  "vscode-light": {
    css: `
      html, body {
        background-color: #ffffff !important;
        color: #3b3b3b !important;
      }
      a, a * { color: #0078d4 !important; }
    `,
    crt: false,
  },

  // Old-school green-phosphor cathode ray monitor look.
  crt: {
    css: `
      html, body {
        background-color: #021002 !important;
        color: #33ff33 !important;
      }
      * {
        font-family: "Courier New", "Lucida Console", Courier, monospace !important;
        text-shadow: 0 0 2px #33ff33, 0 0 6px rgba(51, 255, 51, 0.55) !important;
        border-color: #1f7a1f !important;
      }
      a, a * { color: #66ff66 !important; }
    `,
    crt: true,
  },
};

const DEFAULT_THEME = "vinstawerds";

function applyTheme(themeId) {
  const theme = THEMES[themeId] || THEMES[DEFAULT_THEME];

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    (document.head || document.documentElement).appendChild(style);
  }
  style.textContent = theme.css;

  setCrtOverlay(theme.crt);
}

// Adds (or removes) a fixed scanline + flicker overlay to mimic CRT optics.
function setCrtOverlay(enabled) {
  let overlay = document.getElementById(CRT_OVERLAY_ID);

  if (!enabled) {
    if (overlay) {
      overlay.remove();
    }
    return;
  }

  if (!document.body) {
    return;
  }

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = CRT_OVERLAY_ID;
    overlay.style.cssText = [
      "position: fixed",
      "top: 0",
      "left: 0",
      "width: 100%",
      "height: 100%",
      "pointer-events: none",
      "z-index: 2147483647",
      // Horizontal scanlines plus a subtle screen vignette.
      "background: repeating-linear-gradient(" +
        "to bottom," +
        "rgba(0, 0, 0, 0) 0px," +
        "rgba(0, 0, 0, 0) 2px," +
        "rgba(0, 0, 0, 0.28) 3px," +
        "rgba(0, 0, 0, 0.28) 3px)",
      "mix-blend-mode: multiply",
    ].join(";");
    document.body.appendChild(overlay);
  }
}

// Walks up from `node` collecting the chain of ancestors up to <body>.
// These elements must survive declutter so the main content stays visible.
function ancestorChain(node) {
  const chain = new Set();
  let current = node;
  while (current && current !== document.body) {
    chain.add(current);
    current = current.parentElement;
  }
  return chain;
}

// Best-effort guess at the "main container in the middle of the page".
function findMainContainer() {
  const explicit =
    document.querySelector("main") ||
    document.querySelector("[role='main']") ||
    document.querySelector("#main, #content, #main-content, .main, .content");
  if (explicit) {
    return explicit;
  }

  // Fallback: the direct child of <body> with the most text content.
  if (!document.body) {
    return null;
  }
  let best = null;
  let bestLength = 0;
  for (const child of document.body.children) {
    const length = (child.textContent || "").trim().length;
    if (length > bestLength) {
      bestLength = length;
      best = child;
    }
  }
  return best;
}

function declutter() {
  // Always strip aside elements.
  document.querySelectorAll("aside").forEach((el) => removeElement(el));

  const main = findMainContainer();
  if (!main) {
    return;
  }

  const keep = ancestorChain(main);
  keep.add(main);

  // Remove everything that is neither the main container, an ancestor of it,
  // nor a descendant of it. This collapses sidebars, headers, footers, etc.
  const all = document.body.querySelectorAll("*");
  all.forEach((el) => {
    if (el.id === CRT_OVERLAY_ID) {
      return;
    }
    if (keep.has(el)) {
      return;
    }
    if (main.contains(el)) {
      return;
    }
    removeElement(el);
  });
}

function removeElement(el) {
  if (!el || el.getAttribute(DECLUTTER_ATTR) === "true") {
    return;
  }
  el.setAttribute(DECLUTTER_ATTR, "true");
  el.style.setProperty("display", "none", "important");
}

function run() {
  ext.storage.local
    .get({ theme: DEFAULT_THEME, declutter: false })
    .then((settings) => {
      applyTheme(settings.theme);
      if (settings.declutter) {
        declutter();
      }
    });
}

// Re-run when settings change from the popup.
ext.runtime.onMessage.addListener((message) => {
  if (message && message.type === "vinstawerds-refresh") {
    run();
  }
});

run();
