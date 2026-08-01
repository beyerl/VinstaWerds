# VinstaWerds Dark Mode

A Firefox browser extension that restyles every page with a selectable color
theme. It also offers an optional **Declutter** mode that removes `aside`
elements and other surrounding content, keeping only the main container in the
middle of the page.

## Features

- Four selectable color themes (popup config):
  - **VinstaWerds** — black background with yellow text (default).
  - **VS Code Dark 2026** — VS Code Dark Modern look.
  - **VS Code Light 2026** — VS Code Light Modern look.
  - **Cathode Ray** — green-phosphor CRT look with a monospace font and a
    scanline overlay.
- Popup config with a **Declutter page** checkbox.
- Settings persist via `storage.local` and apply to the active tab immediately.

## Project layout

| File | Purpose |
| --- | --- |
| `manifest.json` | WebExtension manifest (MV2, Firefox). |
| `content.js` | Applies the dark theme and optional declutter to each page. |
| `popup.html` / `popup.js` | Toolbar popup with the declutter checkbox. |
| `icons/` | Toolbar / extension icons. |
| `.github/workflows/build.yml` | CI that lints and builds the packaged plugin. |

## Build locally

```sh
npm install --global web-ext
web-ext lint --source-dir=.
web-ext build --source-dir=. --artifacts-dir=dist --overwrite-dest
```

The packaged `.zip` is produced in `dist/`.

## Try it without packaging

1. Open `about:debugging` in Firefox.
2. Choose **This Firefox** → **Load Temporary Add-on…**.
3. Select `manifest.json` from this directory.
