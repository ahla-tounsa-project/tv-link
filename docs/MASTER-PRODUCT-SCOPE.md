# TV LINK — Master Product Scope

**Product direction:** a global platform that connects smartphones and smart TVs. The phone is the control and participation device; the television is the shared large-screen experience.

This document is the product source of truth. A feature listed here is planned until its implementation and acceptance tests are recorded as passing.

## Product pillars

1. **Phone remote:** navigation and control buttons, command delivery, visible TV feedback, connection state, pairing, reconnect and session end.
2. **Interactive TV experience:** phone actions immediately update the TV experience; TV screens and phone controls stay synchronized.
3. **TV services hub:** a TV-first service catalogue operated from the phone, with modular services that can be added over time.
4. **Shared experiences:** multiple phones participate in the same activity displayed on one TV.
5. **Multiplayer games:** ten initial games:
   - Trivia and general knowledge
   - Word challenge
   - Logic and puzzles
   - Quick maths
   - Guess the picture
   - True or false
   - Memory and concentration
   - Arrange letters and words
   - Speed and points race
   - Team challenge
6. **Multiplayer room system:** TV creates a room and QR code; each phone joins as an independent player with a name and colour; synchronized rounds, scoring, rankings, winner announcement, replay and room reset. Initial acceptance target: four simultaneous players; expand to eight or more only after load tests.
7. **Global communication and play:** people in different locations and countries can join shared activities and competitions. Text communication is in scope; voice is a later option subject to privacy, moderation and technical review.
8. **Shared digital world:** interactive destinations and experiences for discovery, culture and entertainment.
9. **Learning and exploration:** interactive experiences covering history, civilizations, science, space, inventions and future technology.
10. **Global innovation lab:** idea submissions, collaborative challenges, voting and results.
11. **Intelligent services:** an in-product assistant and useful information/service experiences, introduced incrementally with clear source and privacy boundaries.
12. **Global identity and preferences:** user accounts, profiles, language preferences, privacy controls and continuity across supported TVs.
13. **Extensible platform:** modular services and a future developer integration model; Android TV and Google TV first, other smart-TV platforms evaluated later.

## Explicit exclusions

- No 2-way or 4-way split-screen feature.
- No simultaneous WhatsApp, YouTube and live TV-channel usage.
- No claim of full control over every third-party TV app.
- No camera or hand-gesture control.
- No heavy 3D in the initial versions.
- No support for old non-smart TVs or external HDMI adapters.

## Delivery sequence

1. Finish and device-test the TV APK wrapper and the existing QR pairing flow.
2. Deliver the first complete experience package: remote controls, immediate TV feedback, TV services hub and shared interaction.
3. Build the room/player foundation, including multi-phone membership, permissions, synchronized state and scoring.
4. Deliver three complete games for user testing.
5. Deliver the remaining seven initial games.
6. Add remote/global play and communication between locations.
7. Add shared digital-world and educational exploration experiences.
8. Add the innovation lab, intelligent services and broader service catalogue.
9. Harden security, privacy, reliability, localization, compatibility and scale.
10. Prepare distribution only after showing the exact release preview and receiving the user's approval.

## Acceptance and reporting rules

- Do not mark a feature complete because it is mentioned in a plan or appears as a static screen.
- A feature is **implemented** only when its code exists and passes automated checks.
- A feature is **verified** only after its relevant integration/device test passes.
- Report planned, implemented, automated-tested and device-tested status separately.
- Test reconnects, expired sessions, unauthorized access, multiple simultaneous players, duplicate commands and interrupted network conditions.
- Keep the project independent from Ahla Tounsa and Zad Al-Khair, including source code, backend and data.

## Verified baseline at 2026-12-18

- Web QR pairing, phone-to-TV command/message interaction, session ending/reconnect and single-active-controller behaviour have been exercised successfully in the web prototype.
- The Android TV WebView wrapper APK built successfully in GitHub Actions.
- The APK has not yet been installed or tested on the physical TV.
- The current pairing model is single-controller. Multi-player rooms, all ten games, global communication, the shared digital world, innovation lab and intelligent services are not implemented yet.
- The Android wrapper loads the hosted TV web page and therefore requires internet access.

