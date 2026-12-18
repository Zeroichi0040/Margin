# Margin

Margin is a private, offline roleplay journal. The same self-contained [app.html](app.html) runs in a desktop browser and in the Android WebView. This branch contains **1.2 for review**. No account, web build, server, automatic sync or AI connection is required.

## On a PC

1. Download the raw HTML or extract the repository ZIP. Double-click `app.html` and open it in a regular, current Chromium-based browser. GitHub’s rendered source view does not run the app.
2. Keep the same browser profile and file location. Local-file storage varies by browser. Moving or renaming the file, switching profiles, clearing site data or using a private window can make the journal disappear. **Export before changing versions or moving files.** Test a separate copy with synthetic data first.
3. Choose **+ New** to name a campaign and enter its premise in **Canon**, or use **Healer sample**. The campaign selector switches timelines. Under **Canon**, rename the active campaign or choose **Delete campaign** and confirm. Deleting the last campaign leaves a blank journal.
4. In **Scene**, use **Copy fresh packet** to begin a narrator chat, including after a fork. Use **Copy turn** within an existing chat. **Preview handoff** shows either text. If copying is blocked, copy the selected text manually. **Open ChatGPT** opens an external app or tab without inserting your journal.
5. Paste the reply, then choose **Record turn**. Copying or previewing never records a turn. Tab and Shift+Tab move between controls. Enter or Space activates buttons. Focus the transcript to scroll it with the keyboard.

Wide screens place the writing area beside the transcript. Smaller screens move navigation above the journal and stack the writing area below the transcript. Tested in offline Linux Chromium. Native Windows browsers and physical mobile devices still need qualification.

## Privacy, drafts and optional rules

- **Canon** separates confirmed events from unconfirmed hypotheses. Fresh packets include both under different labels, the premise, recap and up to eight recent turns. **Notes** never enters a generated prompt. Anything pasted into the transcript or canon can reach a future packet.
- **Saves → Dot drafts** stores one address separately in this browser or app. Use **Save address**, then **Scene → Draft to Dot** to request a fresh packet in your mail composer. Check the address and complete body before sending. Blank the field and save to clear. A mail handler is required. If the packet is too long, the body is truncated by your client or nothing opens, copy the preview manually. Opening a draft shares its contents with the mail app, which may sync drafts.
- **Rules** enables status and dice independently for each campaign. Both start off. You edit the sheet. Rolls stay local unless you attach the latest roll. A new roll, disabling dice or recording the turn clears the attachment. Repeated copies for the same turn retain it.
- **Saves → Save checkpoint** captures the canon, status settings and transcript position. **Fork here** creates a separate campaign with a blank notebook, no pending rolls and the earlier transcript. Start a fresh narrator chat.
- Local storage, clipboard contents and JSON backups are unencrypted. A backup contains **every campaign including notebooks and drafts**, excluding the Dot address.

## Backups and recovery

In **Saves**, choose **Export backup** and check the resulting file. On the destination, choose the JSON file or paste its contents and use **Import as copies**. Imports add copies with fresh IDs and select the incoming active campaign. Repeated imports make additional copies. Check the result before removing anything. Keep separate backups of both devices.

The file limit is 12 MiB and actual local storage can be smaller. A failed import leaves the open journal unchanged. A save warning means edits may exist only in the open tab. Export before closing it. If another tab saved first, export this tab, reload and reconcile via import. If existing data cannot be read, use **Export original** to rescue the untouched bytes as text and recover in a separate profile. Avoid editing the same journal in multiple windows.

## Android

Use an up-to-date Android System WebView on Android 7 or newer. There is no published 1.2 APK. For an existing installation, export a backup first. Install only a trusted APK with the same package and original signing certificate. If Android requests an uninstall, stop. Uninstalling or clearing app data removes the journal. After an update, check the campaign, notes, transcript and checkpoints before continuing.

The app uses the Android document picker for export/import, the system clipboard, and explicit external intents for ChatGPT and email. Journal use is offline. Sending or fetching a narrator reply happens outside Margin.

### Maintainer build

Use Linux x86-64, Java 21, Python 3 with cryptography, Bash, Git, curl and unzip. Use a clean checkout. Dependency retrieval needs network access. Keep the original toolkit signing pair and trusted previous APK outside the repository.

```bash
bash fetch-build-deps.sh
export MARGIN_SIGNING_DIR=/private/path/to/original-pair
export MARGIN_REFERENCE_APK=/private/path/to/trusted-1.1.apk
./build.sh
```

The signing directory must already contain `signing-key.pem` and `signing-cert.der`. Packaging checks the previous APK via the pinned toolkit, verifies the signed output and embedded HTML, and runs Android apksig. Only use `dist/Margin-Android.apk` after a successful build. The build also copies `dist/Margin.html`. The previous APK alone cannot sign updates. A successful signature check still requires a device upgrade test.

## Development

- [Architecture and storage](docs/ARCHITECTURE.md)
- [Qualification and reproducible test commands](docs/QA-1.2.md)
- [Changelog](CHANGELOG.md)
- [Historical 1.1 intake](docs/BASELINE-AUDIT.md)
