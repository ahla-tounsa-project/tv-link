# TV LINK — quality and readiness status

Last reviewed: 2026-12-18

## Verified implementation in the repository
- Dedicated Firebase client configuration and anonymous authentication are isolated in shared modules.
- TV creates short-lived pairing sessions and displays a QR code.
- Phone requests pairing; TV owner explicitly approves or rejects the phone.
- The current pairing model allows one active controller per TV session.
- The approved phone can send allow-listed commands: Start, Next, Back, Up, Down, Left, Right, Select and Home.
- TV displays a four-tile services hub and updates the selected tile from phone navigation commands.
- Select/Start displays an acknowledgement for the selected tile; this is a navigation prototype, not yet a fully implemented destination/service.
- TV can close a session; a fresh session is created after closure.
- Realtime Database rules default to deny-all and constrain session ownership, pairing, commands and lifecycle transitions.
- Emulator tests cover unauthenticated access, ownership, approval, single-controller access, sequential allow-listed commands, expiry, unknown fields and revocation. The latest Actions run validated JavaScript and passed the database-rules test job.
- Web QR pairing, phone-to-TV interaction, session ending/reconnect and second-phone rejection were exercised by the owner in the web prototype.
- Android TV WebView wrapper APK built successfully in GitHub Actions; it has not yet been installed and tested on the physical TV.

## Audit finding fixed
- The TV client already attempted to reveal a `renew-session` button when a pending QR session expired, but the TV HTML did not contain that button. Added the missing button so the existing renewal handler can be reached from the UI.

## Remaining functional gaps
- The four home tiles are entry points only; their actual experiences/services have not been built yet.
- The current pairing model remains intentionally single-controller. There is no multi-phone player room model.
- The ten agreed games, global multiplayer, messaging/voice, shared digital world, educational exploration, innovation lab, intelligent services, user profiles and full localization are not implemented yet.
- Current Android APK is a lightweight WebView shell loading the hosted TV page and requires internet access.
- Physical TV installation and end-to-end tests inside the APK are still outstanding.

## Required next engineering work
1. Build real content destinations behind the four TV home tiles.
2. Design a separate room/player data model for multiplayer instead of weakening existing single-controller security rules.
3. Add emulator tests for every new command and room permission before enabling those features.
4. Build the first complete quiz game with authoritative scoring and synchronized state.
5. Install and test the APK on the physical TV, then repeat pairing and reconnection tests inside the APK.

## Quality and release rules
- Never mark a feature complete because it is only planned or represented by a static screen.
- Distinguish implemented, automated-tested, web-prototype-tested and physical-device-tested status.
- Do not weaken database rules to make a demo work.
- Keep public Pages deployment manual. Do not publish a public release without the owner's explicit approval.
- Do not attach Firebase billing without the owner's explicit approval.

## First playable game — implementation status
- Added a five-question general-knowledge quiz to the TV screen.
- The phone controls answer selection through the existing approved remote commands; Select/Start submits an answer, Next advances only after an answer, and Home/Back exits to the TV services hub.
- The TV shows four choices, correct/incorrect feedback, short explanations and the final score.
- This is currently a single-controller local quiz prototype. It is not yet a multi-player room game and has not been tested on the physical TV.
- Latest quiz changes require the current GitHub Actions validation and Firebase rules test to pass before this milestone is marked automated-tested.
