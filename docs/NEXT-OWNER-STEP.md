# TV LINK — next steps before the physical TV test

## Current build and hosting state — 2026-12-19

- Android TV test APK: version 0.1.1, versionCode 2.
- APK build run #3 succeeded: https://github.com/ahla-tounsa-project/tv-link/actions/runs/50451895228
- Latest successful main-branch validation run #183 succeeded: https://github.com/ahla-tounsa-project/tv-link/actions/runs/50452150312
- Latest successful public Pages deployment is run #27 at commit `7e7d70511c08255e528e7ac1e817b88f7c1ea12a`: https://github.com/ahla-tounsa-project/tv-link/actions/runs/50394755770
- The current main branch contains later source fixes than that public deployment.
- The Android APK is a lightweight WebView wrapper. It loads the hosted TV page at `https://ahla-tounsa-project.github.io/tv-link/tv/`; it does not bundle the web app. Internet access is required.
- The Pages workflow is manual-only. Do not run it until the exact current preview has been shown to the owner and the owner explicitly approves publication.
- The source currently enables live pairing based on the owner's prior approval of the reviewed pairing design. Automated Firebase Emulator tests validate the checked-in rules, but those tests do not independently verify the production Firebase console configuration.

## Preview URLs to review before publication

- TV: https://ahla-tounsa-project.github.io/tv-link/tv/
- Phone: https://ahla-tounsa-project.github.io/tv-link/controller/

The URLs above currently serve the last published version, not necessarily the latest main-branch code. Do not claim that the latest source fixes are live until a new Pages deployment succeeds.

## Physical TV test — supervised by the owner

1. Confirm the TV and phone have working internet access.
2. Install APK 0.1.1 on the Téléfunken Android 11 TV.
3. Open TV LINK and confirm the page loads and fits the screen.
4. Confirm a QR code appears and scan it with the phone.
5. Confirm the phone cannot control the TV before approval.
6. Approve the phone on the TV and test navigation.
7. Test a second phone and confirm it cannot take over the active session.
8. Open Games and complete the five-question quiz, including directional navigation, correct/incorrect answers, score, restart and return home.
9. End the session and confirm the phone loses control.
10. Record any issue in `docs/PHYSICAL-TV-TEST.md`.

Because the APK loads the hosted page, this test exercises the currently published web version. To test the newest source fixes, first review and explicitly approve a new Pages deployment, then repeat the relevant test steps.

## Safety and release boundaries

- Do not weaken Firebase rules to make a test pass.
- Do not enable Firebase billing as part of this test.
- Do not publish a new Pages deployment or public release without showing the exact preview and receiving explicit approval.
- Do not mark the project physically tested until the checklist has been completed on the actual Téléfunken TV.
