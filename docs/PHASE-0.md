# TV LINK — Phase 0

## Goal

Prove a simple, secure connection between one smart TV and one phone before building any interactive content.

## Current repository state

- Arabic-first TV display prototype: `web/tv/`
- Mobile controller prototype: `web/controller/`
- Shared lightweight styling: `web/shared/`
- No backend credentials, pairing tokens, or live realtime connection are present.
- Controller actions are intentionally disabled until the backend and authorization model exist.

## Backend decision

Use a dedicated Firebase project with Realtime Database on the no-cost Spark plan for the initial experiment. This keeps TV LINK independent from the existing Supabase organizations used by other projects.

Official Spark Realtime Database quotas currently include:
- 1 GB stored data.
- 10 GB/month downloads.
- 100 simultaneous connections.

The free plan caps usage; exceeding a quota can make the affected service unavailable until the quota resets. Never attach a billing account or upgrade to Blaze without explicit owner approval.

## Implementation sequence

1. Owner creates a separate Firebase project and selects Spark (no billing account).
2. Enable Realtime Database and choose a region deliberately.
3. Configure database rules before connecting either client.
4. Add only the Firebase public web configuration to the client; never add service-account credentials or private keys.
5. Generate high-entropy, short-lived pairing identifiers on the TV and display them as QR codes.
6. Require Firebase Authentication and restrict reads/writes to the relevant session path.
7. Allow only a small, validated command schema; expire sessions using database rules and timestamps.
8. Connect the TV listener and phone controller.
9. Test expiry, invalid identifiers, unauthorized reads/writes, reconnects, and responsiveness on the target TV.

## Security limits to be explicit about

- Client-generated random pairing identifiers are bearer capabilities: anyone who obtains the live QR code may control that paired session until expiry.
- Keep identifiers unpredictable, short-lived, and scoped to one session.
- Do not claim privileged server-side token issuance, strong rate limiting, or abuse prevention until a trusted backend is implemented and verified.
- Do not put service-account credentials, private keys, or privileged secrets in browser or Android client code.
- Do not use permanent pairing codes.
- Reject commands for expired or unpaired sessions.
- Keep all TV LINK data and credentials separate from other projects.

## Not in Phase 0

Split screen, control of third-party TV apps, non-smart TV support, HDMI adapters, 3D scenes, and heavy effects.
