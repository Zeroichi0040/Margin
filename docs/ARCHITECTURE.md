# Margin 1.2 architecture

## One portable application

The repository root HTML contains the interface, responsive styles, inline vector art and JavaScript. Opening the file is the web deployment. Android bundles those same bytes as an asset. Keeping the script inline trades separate module files for offline distribution without a bundler. Browser test tools are development-only.

The data functions create campaigns, normalize mechanics, verify rolls, copy turns and snapshot canon. The packet builder accepts a campaign and a fresh-session flag. It reads an explicit set of fields. A normal turn omits historical context. Both packet types can include enabled status and a deliberately attached roll. The notebook, unsaved narrator response, Dot preference and unselected rolls are excluded. OOC is a narrator instruction. No classification or automatic state transaction is implied.

The presentation layer renders text with DOM text nodes and input values. Replies, backup fields and checkpoint titles are untrusted. The content security policy denies remote assets and network connections. Only explicit user gestures invoke external handoffs. There is no automatic transcript ingestion.

## Data lifecycle

| Boundary | Contract |
| --- | --- |
| Journal | `margin-journal-v1` stores JSON with version 1, active ID and campaigns. Each owns its text fields, turns, checkpoints, branch label and optional mechanics. |
| Address | `margin-dot-address-v1` is a separate local preference. Configuring or clearing it does not modify campaign data. |
| Load | Validate the active ID, unique campaign IDs, fields, turn and checkpoint shapes, mechanics and roll bounds. Preserve stored IDs. Missing legacy mechanics default off. Loading alone does not write the journal. |
| Save | Compare the last observed storage string before writing. Protect a damaged journal or stale tab from overwriting the saved copy. This is a conflict check, not an atomic multi-writer lock. |
| Backup | Serialize only the journal. Validate UTF-8 and size for files. Validate the full structure before adding copies. Assign new campaign and checkpoint IDs while preserving the branch label and remapping the active campaign. |
| Import and deletion | Write the proposed complete journal before replacing live state. A failed write cancels the operation. Ordinary edits remain available for emergency export after quota failure. |
| Checkpoint | Store a turn index, canon and mechanics snapshot. Exclude notebook, drafts and pending rolls. A fork copies the transcript prefix and snapshot into an independent campaign. |

The v1 branch label is descriptive. There is no global timeline graph or cross-device identity reconciliation. Browser storage is profile and origin dependent. A desktop file and an installed app never share storage automatically.

## Platform boundaries

- Browser adapters use localStorage, Clipboard API, read-only fallback fields, UTF-8 JSON file input, a Blob download and an explicitly invoked mailto URL. A browser cannot reliably confirm that an external composer opened. URLs over 8,000 characters fall back to copying.
- Android retains `io.zeroichi.margin`, API 24 minimum, target 34 and the stable `https://margin.invalid/` WebView base. The manifest requests no Internet permission. Network loads, navigation away from the app, local file access and content access remain blocked in the WebView.
- `MarginAndroid` exposes copy, openChat, importData and exportData. The picker returns JSON text through `window.MarginImport`. The new two-argument draftDot checks the recipient before invoking ACTION_SENDTO. The old emailDot signature remains present and declines to guess a recipient. No bridge method sends mail.
- Native backup I/O uses the document provider and a temporary app-cache buffer for a pending export. The size limit is 12 MiB. Java clipboard and draft requests are asynchronous. Their success needs platform verification.
- Build dependencies are versioned in the fetch script. Signing must use the existing pair matching a trusted prior APK. The packager never calls the toolkit’s identity generator. Artifact verification and an in-place Android upgrade are separate checks.
