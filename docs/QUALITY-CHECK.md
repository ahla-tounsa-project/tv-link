# TV LINK — quality and readiness status

Last reviewed: 2026-12-19 (Android TV APK 0.1.1 build)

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
- Web QR pairing, phone-to-TV interaction, session ending/reconnect and second-phone rejection were exercised by the owner in the web prototype.

## Automated checks and Android build — verified 2026-12-19
- Quiz directional-navigation tests passed in GitHub Actions run #1 (run ID 50450750138).
- Added command-sequence tests for refresh/reconnect replay protection, duplicate/out-of-order commands, invalid sequence numbers and unknown actions. The combined interaction-test workflow is triggered by these changes; its result is pending.
- Main TV LINK validation run #180 (run ID 50450750105) completed successfully, including the Firebase Realtime Database rules job.
- Main TV LINK validation run #181 (run ID 50450785162) completed successfully.
- Android TV debug APK build run #3 (run ID 50451895228) completed successfully. Both the Gradle build and artifact upload steps passed.
- The Android app version is 0.1.1 (versionCode 2), committed as df2487c511d88b05723c9b063c90ce9c0174597e.
- The workflow artifact is named tv-link-android-tv-debug and is available until 2027-01-02 06:01 UTC.
- The extracted APK was inspected as an Android package. This confirms package-file structure, not installation or runtime behaviour.

## Audit finding fixed
- The TV client attempted to reveal a renew-session button when a pending QR session expired, but the TV HTML did not contain that button. The missing button was added.

## Quiz navigation fix completed
- Quiz directional movement is isolated in web/shared/quiz-navigation.js and used by the TV client.
- Left/right remain within the current row; up/down remain within the current column; movement is clamped at grid edges.
- Automated tests cover all four directions, all four grid edges, unknown commands and invalid positions.
- Dedicated quiz-navigation tests and the main JavaScript validation job passed in GitHub Actions. Physical TV confirmation remains outstanding.

## Remaining functional gaps
- The four home tiles are entry points; only the Games tile currently opens a playable destination. The other experiences/services are not built yet.
- The current pairing model remains intentionally single-controller. There is no multi-phone player room model.
- The ten agreed games, global multiplayer, messaging/voice, shared digital world, educational exploration, innovation lab, intelligent services, user profiles and full localization are not implemented yet.
- The Android TV wrapper is a lightweight WebView shell loading the hosted TV page and requires internet access.
- The latest successful public Pages deployment is run #27 at commit `7e7d70511c08255e528e7ac1e817b88f7c1ea12a`, which predates the current main-branch fixes. The APK therefore loads the last published web version until a new Pages deployment is explicitly approved. Do not assume the latest source changes are already live on the TV.
- Physical TV installation and end-to-end tests inside the APK are still outstanding.

## Required next work
1. Install Android TV APK 0.1.1 on the physical Téléfunken Android 11 TV and complete docs/PHYSICAL-TV-TEST.md.
2. Fix any issues found in the physical-device test and repeat the affected checks.
3. Only after successful physical testing, proceed to the next agreed project stage and implement further service/game destinations.
4. Design a separate room/player data model for multiplayer; do not weaken the existing single-controller security rules.
5. Add emulator tests for every new command and room permission before enabling those features.

## Quality and release rules
- Never mark a feature complete because it is only planned or represented by a static screen.
- Distinguish implemented, automated-tested, web-prototype-tested and physical-device-tested status.
- Do not weaken database rules to make a demo work.
- Keep public Pages deployment manual. Do not publish a public release without the owner's explicit approval.
- Do not attach Firebase billing without the owner's explicit approval.
