# Margin 1.2 qualification · 18 December 2026

**Ready for code review and standalone browser testing.** Keep Android release qualification open. All local suites below completed successfully. No existing user profile, campaign, clipboard history or signing key was used. Browser interactions used new, isolated headless Chromium contexts and synthetic stories. No email was sent.

## Source and baseline

- Verified public repository `Zeroichi0040/Margin`, main head `509be33` before intake. Preserved its AGENTS.md blob `386b1e5ec0da0f0e33481c17da3869340ecaa780` on main.
- Inspected all 14 entries of the 22,816-byte public source ZIP, including dotfiles, scripts, Android sources and resources, app, fixtures and docs. All ZIP CRCs passed. No unsafe paths, binary payloads, signing keys, credentials, personal email addresses, account tokens or private campaign exports were found. The included healer example is application sample text.
- Imported the sanitized files without modifying their content. Git tree `4f5d5cc0da90c9b764ac53ec9883c2c296b7df84` at [e01829d](https://github.com/Zeroichi0040/Margin/commit/e01829d803eb526c002995f2e66df168c1732a45) matched the local source and original AGENTS.md. This establishes source reproducibility. A byte-for-byte rebuild of the original private APK is outside this result.
- Compared the bundled HTML from the saved 1.1 APK with the imported HTML. Both had the same SHA-256. Independently checked the reference APK's v2 content digest, signer signature and certificate public key. Did not install or execute the APK.
- Baseline checks passed for JavaScript, shell, Python, core logic and the original 360 px Chromium bridge smoke test. The original mechanics suite passed with 1.1 as both inputs. The original 1.0 HTML is missing. A synthetic record without mechanics exercises the legacy default path, but full 1.0 migration remains unverified.

| Item | SHA-256 |
| --- | --- |
| Public source archive | `617dfb520e775262020e626ed6760cb4b0385214ecc3a97ff8aea2c84860c3b0` |
| Imported HTML and original 1.1 APK asset | `4de2c656f651c7e25e22d4984be06368ba8535857cffb32d372360da25bb55e1` |
| Qualified 1.2 HTML | `5f3b7740d0f84f835df1f4ca28647e39f08342fdbf2f30eb5c9f0f3a8ab74024` |

## Results

Linux, Node 24.24.0, Python 3.12.16, Playwright 1.62.1 and headless Chromium 158.0.8127.0. Direct file URLs, offline mode and a disposable disk profile were used. No development server was needed.

| Area | Evidence | Result |
| --- | --- | --- |
| Campaign lifecycle | Keyboard creation and title focus, editing, switching, Escape cancellation, confirmed deletion and restart | Pass |
| Continuity | Drafts and safely rendered transcript survive reload. Markup stays text. Canon and hunches keep separate labels. | Pass |
| Handoffs | Real clipboard write and read, preview parity after typing, short vs fresh packet, OOC copy leaves journal unchanged. Private notebook excluded. | Pass |
| Timeline isolation | Restore pre-change canon, stats and earlier turns. Blank fork notebook and no pending rolls. Editing and deleting fork leave original intact. | Pass |
| Optional mechanics | Off by default, user-edited status, d20 arithmetic, reject invalid modifiers, explicit attachment only, reset on reroll and record, disabled packet parity | Pass |
| Storage | Four separate launches on a stable path, actual 1.1 save read by 1.2, existing IDs kept, pasted copies assigned new IDs, 1.1 reader accepts 1.2-format journal | Pass |
| Backup transfer | Real browser download, simulated Android import callback and native export, file chooser input in an independent browser context. Unicode, notes, turns and mechanics retained. | Pass with bridge simulation |
| Failures | Invalid JSON, wrong version, invalid nested records, mixed invalid batch, invalid roll and checkpoint, denied storage, quota error, corrupt save rescue and stale tab protection | Pass |
| Clipboard fallback | Forced rejection selects text. Backup fallback leaves a pending JSON paste untouched. | Pass |
| Dot | Empty configuration prompts for setup. Validate, persist and clear address. Verify encoded recipient and body, exclude address from exports, exercise oversize fallback and explicit mock draft call. | Pass at app boundary |
| Layout | All five views at 320, 360, 390, 600, 768, 820, 960, 1024, 1366 and 1440 CSS px. Checked page width, navigation labels and minimum button height. Touch suites at 360 and 393 px. | Pass |
| Offline | No HTTP requests or uncaught page errors in the monitored regression and mobile smoke flows | Pass |
| Android contracts | Manifest, package, code 3, SDK floor, permission absence, stable WebView origin, bridge methods and refusal to build without a signing pair | Static and preflight pass |

Desktop, tablet and phone captures use the same synthetic ferry scene. Desktop is 1440 × 900, tablet 820 × 1050, phone 390 × 844 with a full-page capture. These are Chromium screenshots.

## Defects covered

1. A read failure previously fell back to an editable blank journal that could overwrite the saved value. Recovery now locks writes and exposes the original text. Stale tabs also stop before overwriting an observed change.
2. A failed import could partially alter live state or discard pasted data. Validate all records and save a complete candidate before switching. The same rule protects deletion.
3. The 1.1 importer selected the first campaign even when a different one was active. Copy import now maps the original active ID to its new ID.
4. A rejected backup copy reused the import field. Separate read-only fallback output protects pending input.
5. A preview initially lagged one edit behind the action. The input handler now updates the model before regenerating the preview.
6. The old Android build could create a new signing identity by default. The updated build requires a pre-existing pair and a trusted prior APK.

## Reproduce from the repository root

The app itself has no dependencies. For local tests use Bash, Node 22 or newer, Python 3 and Git with the baseline in history. Install Playwright for tests only, or use an existing test installation. Set `MARGIN_CHROMIUM` to an absolute compatible browser path to use an existing Chromium binary. The qualification run used this override. The normal Playwright download path is provided for convenience.

```bash
set -eu
node tests/core-smoke.cjs
python3 tests/platform-check.py
for file in *.cjs tests/*.cjs; do node --check "$file"; done
bash -n build.sh
bash -n fetch-build-deps.sh
python3 -m py_compile package.py

npm install --no-save --no-package-lock playwright@1.62.1
npx playwright install chromium
mkdir -p build
git show e01829d803eb526c002995f2e66df168c1732a45:app.html > build/previous.html
node tests/regression.cjs
node smoke.cjs
node mechanics-smoke.cjs build/previous.html app.html
node tests/restart.cjs build/previous.html
node tests/screenshots.cjs dist
```

GitHub Actions runs the dependency-free core, syntax and platform checks. Browser runs remain a separate qualification step. No workflow result is inferred from a local pass.

## Open verification

- Recheck local-file persistence, clipboard permissions, high zoom, keyboard flow and mail handler behavior on Windows using a disposable browser profile. Downstream mail client behavior and delivery were not exercised. No live narrator connection was used.
- No original signing pair, Android build dependencies or physical device were available. No 1.2 APK was compiled, signed or installed. Use the owner’s original pair privately with the trusted previous APK. Verify signing and package metadata, then update a disposable 1.1 installation containing only synthetic data. Stop if the installer requests removal.
- On the device verify WebView persistence after force-stop, touch and keyboard resize, draft cancellation, clipboard, document-provider import/export, activity recreation and round trips with a desktop browser in airplane mode. Keep a backup outside the app.
- The storage comparison detects an already changed value. Concurrent edits are not synchronized. Browser quotas can be lower than the 12 MiB file limit. Exports contain unencrypted notes.
