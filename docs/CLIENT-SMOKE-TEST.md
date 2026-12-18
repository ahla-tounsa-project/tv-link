# TV LINK — Phase 0 client smoke test

This checklist is for the first real browser/device test after the reviewed rules are deployed.

## Before enabling the client
- Confirm the Firebase project is the dedicated `tv-link-12a7a` project.
- Confirm Anonymous Authentication is enabled.
- Confirm `ahla-tounsa-project.github.io` is an authorized domain.
- Deploy only the reviewed `database.rules.json` ruleset. Never use public read/write rules.
- Verify the live database still denies unauthenticated access.
- Change `PAIRING_ENABLED` from `false` to `true` only in a reviewed commit after these checks.

## TV and phone test
1. Open the TV page on the Téléfunken Android 11 TV using its browser.
2. Confirm a temporary QR code appears and the session expires after five minutes.
3. Scan the QR with one Android phone.
4. Confirm the TV displays a pending request and the phone waits without active controls.
5. Approve the phone on the TV.
6. Confirm only that phone receives the three active controls.
7. Press Start, Next, and Back. Confirm the TV visibly updates for each command.
8. End the session from the TV. Confirm the phone controls become disabled.
9. Try a second phone with the same QR. It must not take over the pending or approved session.
10. Wait for a fresh session to expire and confirm it cannot be joined or controlled.
11. Refresh both clients and verify that closed or expired sessions do not silently reconnect.

## Stop conditions
- Any unauthenticated read or write succeeds.
- A phone can control the TV before approval.
- A second phone can replace the approved controller.
- An expired or closed session accepts a command.
- The QR library fails to load on the TV browser.
- The flow is noticeably slow or unstable on the target TV.

If any stop condition occurs, disable pairing again and keep production rules closed until the issue is fixed.
