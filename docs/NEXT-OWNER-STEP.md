# TV LINK — next step: physical Téléfunken test

## Current verified state — 2026-12-19
- Android TV test APK: version 0.1.1, versionCode 2.
- APK build run #3 succeeded: https://github.com/ahla-tounsa-project/tv-link/actions/runs/50451895228
- TV interaction tests run #5 succeeded: https://github.com/ahla-tounsa-project/tv-link/actions/runs/50452346880
- Full validation run #192 succeeded, including Firebase Realtime Database rules tests: https://github.com/ahla-tounsa-project/tv-link/actions/runs/50452826416
- GitHub Pages deployment run #28 succeeded; both build/upload and deploy jobs passed: https://github.com/ahla-tounsa-project/tv-link/actions/runs/50452826456
- Current TV page: https://ahla-tounsa-project.github.io/tv-link/tv/
- Current phone controller page: https://ahla-tounsa-project.github.io/tv-link/controller/
- Pages workflow deploys reviewed web changes pushed to main. This is not a claim that the physical TV has been tested.
- The Android APK is a lightweight WebView wrapper. It loads the hosted TV page and requires internet access; it does not bundle the web app.
- Pairing is enabled in the checked-in web configuration. Emulator tests validate checked-in rules, but do not independently verify every production Firebase console setting.

## Physical TV test — supervised by the owner
1. Confirm the TV and phone have working internet access.
2. Install APK 0.1.1 on the Téléfunken Android 11 TV.
3. Open TV LINK and confirm the page loads and fits the screen.
4. Confirm a QR code appears and scan it with the phone.
5. Confirm the phone cannot control the TV before approval.
6. Approve the phone on the TV and test all navigation directions plus Select and Back.
7. Test a second phone and confirm it cannot take over the active session.
8. Open Games and complete the five-question quiz, including directional navigation, correct/incorrect answers, score, restart and return home.
9. End the session and confirm the phone loses control.
10. Record any issue in docs/PHYSICAL-TV-TEST.md.

## Stop conditions
- If the TV page cannot load, QR pairing fails, approval behaves unexpectedly, or an unapproved phone can send commands, stop the test and report the exact screen/message.
- Do not weaken Firebase rules to make a test pass.
- Do not enable Firebase billing as part of this test.
- Do not mark the project physically tested until the checklist has been completed on the actual Téléfunken TV.
