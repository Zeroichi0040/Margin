# Margin · Private roleplay journal
Download Margin-Android.apk and tap it from Downloads to install. Android 7 or newer with an updated Android System WebView is required. Android may ask you to allow installs from the app that opened the APK. The APK is privately sideloaded, not published. Android's verifier accepted the signature, and the bundled UI passed offline touch tests at a phone-sized viewport in Chromium. No installation on a real Android handset was tested.

## First session
1. Open **Healer sample**, or tap **New** and write a premise under **Canon**.
2. Tap **Copy fresh-session packet → Open ChatGPT** and paste into a new narrator chat. Once it's started, use **Copy turn** for the same conversation. For Dot specifically, use **Email turn to dot**. It opens your email composer with a full continuity packet; review and send it from your verified ChatGPT email account yourself. There is no automatic send. Paste the resulting narration under **Narrator response**, then tap **Record turn**.
3. Record only established facts in **Canon**. Put hunches under **Unconfirmed hypotheses** if you want the narrator to see them. **Notes** is a separate player notebook and is not added to narrator handoffs. It is not application-level encrypted, and is included in backups.
4. Save a checkpoint to fork a scene without destroying its original timeline. Use a fresh narrator chat for the fork. The fork restores the canon and transcript to that point, without copying your private notebook.
5. **Saves → Export backup** writes a JSON file you can restore later. Import adds copies rather than replacing existing campaigns. Keep backups somewhere private. Uninstalling or clearing Android app data removes the local journal.

Margin does not sign in to ChatGPT or speak directly to a model. It launches the official app/browser or email composer when you ask, and has no network permission of its own. The public source leaves the Dot address blank. To enable native Dot email drafts in a personal build, set the `DOT` constant locally in `MainActivity.java` and do not commit the personal address. Without an address, the native email button directs you to copy the prompt instead. A future in-app automatic OpenAI integration would need separately configured API access; no API key or payment is needed for the included handoffs.

## Optional game mechanics
Under **Rules**, turn on the **Status window** and/or **Dice** for the active campaign. Both start off, including in existing campaigns. The status sheet accepts your own names and text values, so it can track HP, mana, wounds, reputation, or anything else. The narrator does not edit your sheet automatically. Only attach a locally rolled result when you want it included in the next handoff. Back up first if Android asks you to uninstall an earlier build rather than updating it.

## Build from source
Use Java 21, Python with cryptography, curl, and unzip. Run 'bash fetch-build-deps.sh' once, then './build.sh'. The APK toolkit is used for v2 signing; Android's apksig independently verifies the result. Keep the generated signing identity secure if you want later builds to update the same install. Existing identities can be supplied using MARGIN_SIGNING_DIR. Never distribute the signing key. 'node smoke.cjs app.html' runs the browser test if BROWSER_DEPS points to an installation of playwright-core and @sparticuz/chromium.

## PC/browser preview

Open `app.html` in a regular Chromium-based desktop browser (Brave, Chrome or Edge). The same HTML is bundled inside the Android APK. No web server or model connection is required for the existing browser interface. If clipboard access is blocked, use the manual handoff field. The Android-only email draft button is currently not available in browsers.

The browser uses localStorage. Keep the file path and browser profile stable; persistence for `file:` URLs can vary by browser. Export JSON backups frequently, and transfer campaigns explicitly using Export/Import. No live sync is provided. Private notes are included in backups.

PC support is a preview, not a verified Windows release. Desktop-specific layout, reliable persistence, configurable Dot handoffs, and physical-device upgrade tests still need qualification.
