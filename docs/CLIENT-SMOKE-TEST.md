# TV LINK — Client smoke test and device verification

This document describes the current pairing baseline and the tests still required before a public release. Pairing is already enabled in the current development build; do not follow old instructions to switch it on.

## Current verified baseline

The owner has manually tested the browser flow on the target TV and an Android phone:
- The TV displays a QR pairing code and the phone can request pairing by scanning it.
- The TV receives the request and can approve it.
- After approval, the phone's Start, Next, and Back controls send commands and the TV visibly responds.
- Ending the session on the TV closes the active pairing; a fresh QR/session can be created and scanned again.
- A second phone cannot take over the already-paired session.
- A new phone can pair after the previous session is ended and a fresh session is created.

Automated Firebase Realtime Database rules tests have passed in the repository's validation workflow. These tests do not replace real-device testing.

## Remaining browser checks

1. Test the visible "إنشاء رمز ربط جديد" button after ending a session and after a QR session expires.
2. Decline a pairing request and confirm that the requesting phone never receives active controls.
3. Confirm that a pending QR expires after five minutes and cannot be used to join.
4. Confirm that a paired session remains active beyond the original QR expiry until the TV owner ends it.
5. Refresh the TV and phone pages during pending, paired, and closed states; confirm no closed session silently reconnects.
6. Test a temporary network interruption and recovery using the phone hotspot.
7. Confirm the second phone receives a clear denial message and cannot send commands.
8. Confirm all three controls remain disabled before TV approval and after session closure.

## Android TV APK device test — not yet verified

The debug APK has been built successfully by GitHub Actions, but it has not yet been installed and tested on the physical Téléfunken Android 11 TV.

After installation, verify:
1. TV LINK appears in the TV launcher with its icon/banner.
2. The app opens in landscape/full-screen without clipped controls.
3. The WebView loads the TV page while the TV has internet access.
4. The QR pairing flow works with the Android phone.
5. Start, Next, and Back produce visible TV responses.
6. Ending and recreating the session works without reinstalling the APK.
7. Exiting and reopening the APK returns to a safe, usable state.

The APK is currently a lightweight WebView shell that loads the hosted TV page; it is not an offline standalone application.

## Stop conditions

- Any unauthenticated database read or write succeeds.
- A phone can control the TV before TV approval.
- A second phone can replace the approved controller.
- An expired pending or closed session accepts a command.
- A visible control is misleading or does not work.
- The target TV browser/WebView is unstable or the experience is too slow.

If any stop condition occurs, stop release work and fix it before expanding features.

## Release and publishing rule

GitHub Pages deployment is manual only. Do not run the publishing workflow until the exact change has been reviewed and the owner has explicitly approved that specific public deployment.
