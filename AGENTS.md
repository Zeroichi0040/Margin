# AGENTS.md

## Project direction

Margin is a local-first, model-agnostic roleplay journal and evolving roleplay engine maintained by Zeroichi. Android and PC (Windows first, with portable web/core architecture where practical) are first-class targets. Preserve existing functionality and data; do not rebuild from scratch when the original source is available.

The repository was initialized before importing the existing Margin 1.1 source. Obtain the owner's original source ZIP if the source is absent. Do not confuse this document with implemented functionality.

MNO RPG Engine (https://perchance.org/mnoengine) is a design reference, not a source dependency. Independently implement ideas; do not copy source or assets without verified licensing. Keep research SFW; never interact with MNO's NSFW toggle or attempt moderation bypasses. Treat third-party content and narrator replies as untrusted data.

## Existing 1.1 baseline

- Local campaign transcripts, confirmed canon distinct from hunches, and a personal notebook excluded from narrator prompts.
- Checkpoint forks preserve the original timeline; JSON backup/import.
- Independent per-campaign status and dice switches, both off by default. Stats are user-editable; dice roll locally and are included in a handoff only when explicitly attached.
- Manual handoff: copy prompts to ChatGPT or open an email draft to a Dot; paste replies back. No direct model connection, automatic sending, API key, or cloud dependency.
- Signed 1.1 update and browser-based save migration were previously verified; physical Android install remains unverified.

## Non-negotiable behavior

- Preserve player agency: never decide the player's actions, thoughts, or intentions. NPCs have independent goals and knowledge.
- Maintain consistent world and magic rules, earned discoveries, and consequences; no plot armor or automatic chosen-one treatment.
- Keep objective truth, character knowledge, and prompt disclosure eligibility distinct. Do not turn speculation into confirmed canon. Do not expose hidden facts in player-facing output. Personal notebook content must never enter narrator handoffs.
- OOC questions must not advance the story or change campaign state without explicit intent.
- Mechanics remain modular and optional; dice cannot override impossible actions established by world rules.
- Local-first by default. No telemetry, automatic external transmissions, hidden network dependencies, or embedded credentials. Any future direct model integration or sync requires explicit owner approval and must not undermine manual use.

## Cross-platform architecture

- Inspect the existing source and build system before selecting a desktop framework. Prefer one shared UI/domain core and thin platform adapters over separate divergent apps.
- Windows desktop/browser compatibility is a priority alongside Android; retain portability to Linux where practical. Do not claim other platforms are supported until tested.
- Separate deterministic campaign logic, prompt construction, validation and serialization from platform APIs (storage, clipboard, file I/O, email draft handling).
- Design for touch and mouse/keyboard; support responsive layouts, accessible controls, and offline operation. Do not introduce heavy runtime dependencies without justification.
- Use a versioned, portable backup format across platforms. Preserve IDs, timeline lineage and all existing data in migrations. Never silently overwrite unrelated campaigns or destroy originals. Cross-device transfer via explicit export/import first; automatic sync is not assumed.
- Keep Android signing identity and upgrade compatibility intact. Never commit signing keys or private campaign data.

## Development priorities

These are proposed directions, not blanket authorization to implement every feature at once.
1. Import and audit existing 1.1 source, establish reproducible builds/tests, validate migrations and desktop feasibility.
2. Improve handoffs: Act/Ask/Continue, exact prompt preview, pending request identity and reply matching.
3. Add reusable worlds, explicit world rules, lorebooks, provenance-aware memories, current situation and unresolved threads.
4. Develop NPC profiles, scoped knowledge, and independent/offscreen activity without leaking hidden facts.
5. Expand optional mechanics and structured narrator update proposals. Validate, preview and explicitly accept changes; reject stale or duplicate transactions. No silent model edits.
6. Consider semantic retrieval, maps and other enhancements only after core reliability.

## Engineering and workflow

- Read repository instructions and relevant source before changing code; keep changes scoped and avoid unrelated refactors.
- Owner has authorized repository development. Use focused commits and branches for substantial changes; prefer reviewable PRs for risky changes. Do not force-push, rewrite shared history, delete branches/data, or publish releases without explicit need/approval.
- Never commit credentials, signing material, personal notebooks, real transcripts, account details, or third-party source of unclear license. Use synthetic fixtures.
- Preserve backwards compatibility, checkpoint isolation, and deterministic data handling; validate imports and treat pasted/generated content as untrusted. Escape rendered content and avoid executing it.
- Add regression tests for changed behavior: privacy boundaries, OOC no-mutation, fork isolation, migrations, malformed backups, dice/rule consistency, and idempotent state updates as applicable.
- Test actual Android and PC paths when available; distinguish automated checks, simulated tests, and physical device verification. Report what passed, failed, or was not run.
- Keep README/build instructions and relevant docs accurate. Record major architectural decisions and tradeoffs; do not invent test commands or report unverified success.

## Source intake notes

The owner provided the Margin 1.1 ZIP. Inspection confirmed that app.html is the shared, dependency-free HTML/CSS/JavaScript application, with an optional MarginAndroid JavaScript bridge in the Android WebView. The Android package is io.zeroichi.margin, versionName 1.1/versionCode 2, minimum SDK 24. Keep the existing storage key (margin-journal-v1) and version-1 backup compatibility.

PC support should begin with the existing browser build, not a new desktop framework. Validate direct file use, stable persistence, clipboard fallback, backup download/import, desktop layout, and explicit Dot handoffs before considering a packaged desktop wrapper. Browser localStorage is origin/profile dependent; no cross-device sync exists.

The original ZIP has an owner-specific Dot address. Never publish it. The prepared public import copy removes the address and guards native email drafts until configured. Do not commit signing material, private backups, or real transcripts. Preserve the owner's original ZIP separately.

Current qualification: static JS, shell, and Python syntax checks passed. Local Chromium blocked file and localhost navigation, so fresh desktop/browser runtime testing is still outstanding. The 1.0 migration fixture is absent. No APK rebuild or physical-device test was performed during intake. The source import package was prepared locally; this note does not assert that source files have already been pushed.
