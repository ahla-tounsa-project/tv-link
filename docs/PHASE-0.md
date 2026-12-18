# TV LINK — Phase 0

## Goal

Prove a simple, secure connection between one compatible smart TV and one phone before building interactive content.

## Implemented

- Arabic-first TV display and mobile controller: `web/tv/` and `web/controller/`.
- Dedicated Firebase Realtime Database project, separate from Ahla Tounsa and Zad Al-Khair.
- Firebase anonymous authentication for TV and phone clients.
- TV-generated 256-bit random session IDs displayed as QR codes.
- Phone pairing requests require explicit approval on the TV.
- Exactly one approved phone controls a session at a time. A second phone cannot take over an occupied session.
- QR request expires after five minutes if it is not paired. Once paired, the session remains active until the TV owner ends it.
- Ending a session automatically reloads the TV page and creates a fresh QR session.
- Phone commands are limited to `start`, `next`, and `back`, with sequential command numbers.
- Firebase rules restrict session access and prevent unauthorized phones from issuing commands.

## Verification completed (18 December 2026)

### Real-device checks
- Pairing and command delivery tested between the target Téléfunken Android TV and an Android phone.
- Session expiry and new QR generation tested.
- Persistent paired-session wording and behaviour tested.
- Ending a session and automatically generating a new QR tested successfully.
- A second phone was tested and the TV rejected its request while the first phone remained paired.
- Re-pairing after ending the active session succeeded.

### Automated checks
- GitHub Actions validation passed.
- Firebase Realtime Database Emulator security suite: 8 tests passed, 0 failed.
- Tests cover unauthenticated access, TV ownership, approval flow, single-controller enforcement, allowed commands, expiry, protected fields, and session closure.

## Current limitations / next checks

- This is still a web prototype, not a native Android TV application and does not control Android TV system functions or third-party apps.
- The real-device second-phone rejection has been observed; complete the handoff test by confirming the old phone cannot issue commands after the TV closes its session and approves a new phone.
- Repeat responsiveness and reconnect checks on the target TV under ordinary home-network conditions.
- Review dependency audit warnings before considering a public release.
- No trusted server-side token issuance or server-side rate limiting is deployed. Do not claim either capability.
- Do not attach Firebase billing or upgrade from Spark without explicit owner approval.

## Security and product boundaries

- The QR contains a high-entropy session identifier. Treat it as private while displayed.
- Only the TV owner approves a pending phone and closes the session.
- A paired session is intentionally persistent; its five-minute QR expiry does not end an already paired session.
- Do not put service-account credentials, private keys, or privileged secrets in client code.
- Keep TV LINK data and credentials separate from other projects.
- Out of scope: split screen, controlling third-party TV apps, non-smart TVs, HDMI adapters, 3D scenes, and heavy effects.
