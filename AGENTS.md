# AGENTS.md

## Project direction

Margin is a local-first, model-agnostic roleplay journal and evolving roleplay engine maintained by Zeroichi. Android and PC (Windows first, with portable web/core architecture where practical) are first-class targets. Preserve existing functionality and data; do not rebuild from scratch when the original source is available.

The sanitized 1.1 baseline is commit e01829d803eb526c002995f2e66df168c1732a45. Work from the checked-in source. Do not replace it with a private archive.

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

## Current development contracts

- Keep app.html runnable directly from disk without external assets or a web build. It is also the exact Android asset. See docs/ARCHITECTURE.md.
- Preserve package io.zeroichi.margin, minimum SDK 24, WebView base https://margin.invalid/, storage key margin-journal-v1 and version-1 JSON. Preserve IDs on load. Imports create copies with fresh IDs. Keep the Dot preference separate from exports and handoffs.
- Use only the original signing pair and a trusted previous APK outside the repository. Do not generate a substitute key. Never test against personal profiles.
- Run node tests/core-smoke.cjs and python3 tests/platform-check.py. Follow docs/QA-1.2.md for offline Playwright, browser restart, migration and device checks. Record environment limitations and distinguish simulated bridge tests from Android verification.
