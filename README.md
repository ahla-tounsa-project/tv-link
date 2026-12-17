# TV LINK

TV LINK is a lightweight interactive family-room experience for compatible smart TVs.

## Phase 0: prove the connection

The first milestone is deliberately small:

1. The TV displays a temporary QR code for a pairing session.
2. A phone scans the QR code and opens a mobile web controller.
3. The controller offers a few simple actions.
4. An action changes visible content on the TV through a separate TV LINK backend.
5. Test pairing, expiry, reconnects, and responsiveness on the target TV.

## Initial target

- TV: Téléfunken SWTV-22AE (Android 11 / Google TV, as reported by the owner).
- Phone: Android smartphone browser.
- UI: Arabic-first, lightweight 2D interface.
- Backend: a new, dedicated Supabase project for TV LINK only.

## Security principles

- Never put a Supabase service-role key in the TV app or phone page.
- Use short-lived pairing sessions and narrowly scoped permissions.
- Expire sessions and validate every control action.
- Keep TV LINK isolated from the Ahla Tounsa and Zad Alkhair projects.

## Explicitly out of scope for Phase 0

- Split-screen or multi-app control.
- Controlling third-party TV apps.
- Support for non-smart TVs or HDMI adapters.
- 3D scenes, heavy effects, or a large content platform.

## Development status

- Repository setup completed.
- Lightweight Arabic-first TV and phone web interface prototypes committed under `web/`.
- Phase-zero implementation notes are in `docs/PHASE-0.md`.
- The phone controls are intentionally disabled until the dedicated backend and secure pairing flow are implemented.
- No live QR pairing, realtime connection, APK build, or device compatibility test has been claimed yet.
