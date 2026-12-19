# TV LINK — quality and readiness status

Last reviewed: 2026-12-19

## Verified implementation in the repository
- Dedicated Firebase client configuration and anonymous authentication are isolated in shared modules.
- TV creates short-lived pairing sessions and displays a QR code.
- Phone requests pairing; TV owner explicitly approves or rejects the phone.
- The current pairing model allows one active controller per TV session.
- The approved phone can send allow-listed commands: Start, Next, Back, Up, Down, Left, Right, Select and Home.
- TV displays a four-tile services hub and updates the selected tile from phone navigation commands.
- The Games tile opens a five-question general-knowledge quiz on the TV.
- The phone controls answer selection and submission; the TV displays four choices, feedback, short explanations and the final score.
- The quiz is a single-controller local prototype, not a multiplayer room game.
- Realtime Database rules default to deny-all and constrain session ownership, pairing, commands and lifecycle transitions.
- Emulator tests cover unauthenticated access, ownership, approval, single-controller access, sequential allow-listed commands, expiry, unknown fields and revocation.
- GitHub Actions validation run #173 (run ID 50395986319) completed successfully on 2026-12-18. Both the JavaScript/project validation job and the Firebase database-rules job passed.
- Web QR pairing, phone-to-TV interaction, session ending/reconnect and second-phone rejection were exercised by the owner in the web prototype.
- Android TV WebView wrapper APK built successfully in an earlier GitHub Actions run; it has not yet been installed and tested on the physical TV.

## Audit finding fixed
- The TV client attempted to reveal a `renew-session` button when a pending QR session expired, but the TV HTML did not contain that button. The missing button was added.

## Known issue found during latest source review
- Quiz directional navigation needs a small correction: left/right currently move linearly through the four answers, which can cross from one row to another in the two-column layout. Correct the movement so left/right stay in the same row and up/down stay in the same column, then validate it.

## Remaining functional gaps
- The four home tiles are entry points; only the Games tile currently opens a playable destination. The other experiences/services are not built yet.
- The current pairing model remains intentionally single-controller. There is no multi-phone player room model.
- The ten agreed games, global multiplayer, messaging/voice, shared digital world, educational exploration, innovation lab, intelligent services, user profiles and full localization are not implemented yet.
- The Android TV wrapper is a lightweight WebView shell loading the hosted TV page and requires internet access.
- Physical TV installation and end-to-end tests inside the APK are still outstanding.

## Required next work
1. Correct and validate the quiz's two-column directional navigation.
2. Obtain the current Android TV APK build, install it on the physical Téléfunken Android 11 TV, and complete `docs/PHYSICAL-TV-TEST.md`.
3. Fix any issues found in the physical-device test and repeat the affected checks.
4. Only after successful physical testing, proceed to the next agreed project stage and implement further service/game destinations.
5. Design a separate room/player data model for multiplayer; do not weaken the existing single-controller security rules.
6. Add emulator tests for every new command and room permission before enabling those features.

## Quality and release rules
- Never mark a feature complete because it is only planned or represented by a static screen.
- Distinguish implemented, automated-tested, web-prototype-tested and physical-device-tested status.
- Do not weaken database rules to make a demo work.
- Keep public Pages deployment manual. Do not publish a public release without the owner's explicit approval.
- Do not attach Firebase billing without the owner's explicit approval.
