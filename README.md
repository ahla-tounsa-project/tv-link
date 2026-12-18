# TV LINK

TV LINK is being developed as a global platform connecting smartphones and smart TVs: remote control, interactive TV services, shared experiences, multiplayer games, global communication, learning and innovation.

## Complete product direction

The full agreed product scope, exclusions, delivery sequence and acceptance rules are documented in [docs/MASTER-PRODUCT-SCOPE.md](docs/MASTER-PRODUCT-SCOPE.md). The first release is intentionally lightweight; the long-term scope is global and modular.

## Current technical baseline

The initial connection prototype supports:

1. The TV displays a temporary QR code for a pairing session.
2. A phone scans the QR code and opens a mobile web controller.
3. The controller offers a few simple actions.
4. Phone commands update visible content on the TV through the dedicated realtime backend.
5. Test pairing, expiry, reconnects, and responsiveness on the target TV.

## Initial target

- TV: Téléfunken SWTV-22AE (Android 11 / Google TV, as reported by the owner).
- Phone: Android smartphone browser.
- UI: Arabic-first, lightweight 2D interface.
- Backend direction: a dedicated Firebase project using Realtime Database on the no-cost Spark plan, subject to account setup and quota verification.
- No Supabase project will be created under the existing Ahla Tounsa or Zad Alkhair organizations.

## Security principles

- Never put server credentials or privileged secrets in TV or phone client code.
- Use high-entropy, short-lived pairing tokens and minimal command payloads.
- Enforce authentication and database rules before enabling writes.
- Expire sessions and reject commands for expired or unpaired sessions.
- Do not claim server-side rate limiting or privileged token issuance unless a trusted backend is actually deployed.
- Keep TV LINK data and credentials separate from Ahla Tounsa and Zad Alkhair.

## Free-plan constraints

Firebase Realtime Database on Spark currently includes 1 GB stored data, 10 GB/month downloads, and 100 simultaneous connections. Spark quotas are capped; exceeding a quota can make the affected service unavailable until the quota resets. Do not attach billing or upgrade to Blaze without the owner's explicit approval.

## Explicitly out of scope for Phase 0

- Split-screen or multi-app control.
- Controlling third-party TV apps.
- Support for non-smart TVs or HDMI adapters.
- 3D scenes, heavy effects, or a large content platform.

## Development status

- Web QR pairing, phone-to-TV commands, session ending/reconnect and single-active-controller behaviour have been exercised successfully in the web prototype.
- Android TV WebView wrapper and GitHub Actions build workflow are committed; the debug APK build succeeded.
- The APK has not yet been installed or tested on the physical TV.
- Current pairing supports one controller; multi-player rooms and the ten games remain to be implemented.
- Global communication, shared digital world, learning experiences, innovation lab and intelligent services are part of the agreed product scope, not yet implemented.
