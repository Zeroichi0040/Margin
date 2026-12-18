# Margin 1.1 source intake

Source: owner's `Margin-Source(1).zip` (11 files). The archive contained no APK, dependency jars, signing material, or campaign backups. The original private source contains an owner-specific Dot address; this public-ready copy removes it and safely refuses native email draft creation until configured locally. No app.html logic was changed. No signing identity or existing install data was accessed.

## Architecture and portability

- `app.html`: self-contained CSS, DOM and JavaScript; no external runtime assets; browser-native localStorage, clipboard (manual fallback), file upload and Blob download. Database key `margin-journal-v1`, schema version 1. Native bridge is optional.
- `native/`: Java Android Activity with WebView, clipboard, explicit ChatGPT/email intents and Android document picker/export. App package `io.zeroichi.margin`, version 1.1/code 2; min SDK 24. Manifest has no Internet permission. WebView network loads are blocked.
- `build.sh`, `fetch-build-deps.sh`, `package.py`: Linux-oriented Android packaging pipeline with pinned toolkit commit and Maven artifact versions. Original signing identity is not included. A different signing identity cannot update the existing install.
- `smoke.cjs`: mobile viewport smoke test with mocked Android bridge. `mechanics-smoke.cjs`: migration test requires the earlier 1.0 HTML (not included in this ZIP).

## PC recommendation

Preserve the shared HTML as the initial browser build. It already has browser-specific fallbacks but is currently capped at 740px and hides the Dot email action when the Android bridge is unavailable. Do not adopt Electron/Tauri or a second UI before validating the baseline. Prioritize stable local storage, responsive desktop layout, configurable local Dot address, explicit portable JSON backups, and desktop smoke tests. If a packaged desktop executable is needed later, choose a thin native wrapper only after evaluating actual requirements. No background server or direct model integration is necessary for current functionality.

## Findings / qualification gaps

- Browser persistence is origin/profile dependent; a moved local HTML file can have different storage. JSON export/import is the explicit transfer mechanism. There is no cross-device sync.
- Backup imports deliberately assign fresh campaign/checkpoint IDs. Preserve this behavior unless a versioned migration introduces separate stable lineage IDs.
- OOC handling is currently a narrator instruction, not an enforced separate transaction type. No world/lorebook/NPC retrieval or structured state update engine has been implemented yet.
- Source code uses textContent for transcript rendering and a restrictive CSP. Personal notes are not part of prompt construction, but are included in unencrypted backup JSON.
- No APK rebuild or physical Android/Windows installation was performed during this intake. The local Chromium test runner rejected both file and localhost navigation with ERR_BLOCKED_BY_ADMINISTRATOR; no browser smoke result is claimed. Original migration fixture is missing. Static JavaScript/shell/Python syntax checks are separate from runtime tests.
- Added `node tests/core-smoke.cjs`: passed isolated actual JavaScript functions for prompt privacy, disabled-by-default mechanics, explicit dice attachment, checkpoint snapshot privacy, fresh imported IDs and invalid checkpoint rejection. This is not a browser or physical-device test.
