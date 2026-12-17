# TV LINK

TV LINK is a lightweight interactive family-room experience for compatible smart TVs.

## Phase 0: prove the connection

The first milestone is deliberately small:

1. The TV displays a temporary QR code for a pairing session.
2. A phone scans the QR code and opens a mobile web controller.
3. The controller offers a few simple actions.
4. An action changes visible content on the TV through TV LINK's own realtime backend.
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

- Repository setup completed.
- Lightweight Arabic-first TV and phone web interface prototypes committed under `web/`.
- Phase-zero implementation notes are in `docs/PHASE-0.md`.
- Phone controls remain disabled until the dedicated Firebase project, database rules, and pairing flow are configured and tested.
- No live QR pairing, realtime connection, APK build, or device compatibility test has been claimed yet.
