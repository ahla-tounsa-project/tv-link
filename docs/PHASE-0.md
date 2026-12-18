# TV LINK — Phase 0

## Goal

Prove a simple, secure connection between one smart TV and one phone before building any interactive content.

## Current repository state

- Arabic-first TV display prototype: `web/tv/`.
- Mobile controller prototype: `web/controller/`.
- Shared lightweight client code: `web/shared/`.
- Firebase Realtime Database client and session-pairing flow are implemented in the working branch, but live pairing remains explicitly disabled by `PAIRING_ENABLED = false`.
- The repository contains no service-account credentials or privileged backend secrets.
- A successful CI rules test does not mean Firebase production rules have been deployed or that device-to-device pairing has been tested.

## Backend decision

Use the dedicated Firebase project with Realtime Database on the no-cost Spark plan for the initial experiment. This keeps TV LINK independent from the Supabase projects used by other applications.

Do not attach a billing account or upgrade to Blaze without explicit owner approval.

## Implemented pairing protocol (not enabled for production)

1. TV and phone authenticate with Firebase Anonymous Authentication. The Anonymous provider must be enabled in the Firebase project before a live test can work.
2. The TV creates a cryptographically random session identifier using `crypto.getRandomValues`, then writes a session under `sessions/{sessionId}`.
3. Session IDs are 32–64 URL-safe characters. The current TV client generates 32 random bytes and encodes them as URL-safe Base64.
4. A session starts with `ownerUid`, `status: "pending"`, and `expiresAt`. The client lifetime is five minutes.
5. The phone requests access by setting `pendingControllerUid` to its authenticated UID.
6. The TV owner must explicitly approve the request. Approval changes the status to `paired`, sets `controllerUid`, and clears `pendingControllerUid`. The TV can decline by clearing the pending UID.
7. Only the approved controller may submit commands. The currently allow-listed actions are `start`, `next`, and `back`; each command has an integer sequence number beginning at 1 and increasing by exactly one.
8. The TV owner can close the session. Closed sessions cannot be reopened, joined, or read by the controller.
9. Database rules reject expired session joins, reads by the controller, and commands. The owner can still read their own session to observe its state.

## Session data shape

- Required: `ownerUid` (string), `status` (`pending | paired | closed`), `expiresAt` (numeric Unix time in milliseconds).
- Optional: `pendingControllerUid` (string), `controllerUid` (string), `command` containing only `action` (allow-listed string) and `seq` (positive integer).
- Unknown session fields and unknown command fields are rejected by validation rules.
- Session IDs are validated against `^[A-Za-z0-9_-]{32,64}$`.

## Security model and known limits

- Root database reads and writes are denied by default.
- Session access requires authentication and is scoped to the TV owner, the requesting phone, or the approved phone as appropriate to the session state.
- Client-generated random pairing identifiers are bearer capabilities: anyone who obtains the live QR code may request pairing until the session expires. TV-side manual approval is mandatory.
- There is no trusted server-side token issuance, strong rate limiting, or server-side abuse prevention yet. Do not claim these protections exist.
- Anonymous authentication identifies an app installation/session identity, not a verified human identity.
- Never put service-account credentials, private keys, or privileged secrets in browser or Android client code.
- Never use permanent pairing codes.
- Keep all TV LINK data and credentials separate from other projects.

## Clock and expiry caveat

- The TV currently calculates `expiresAt` with its local `Date.now()`; the phone and TV also use their local clocks for UI countdown/expiry messages.
- Realtime Database security rules compare expiry against server-side `now`. Device clock skew can therefore make the UI display an expired/active state that differs from the database's authoritative decision.
- The rules remain authoritative for access, but the client-side clock discrepancy has not yet been resolved. Before enabling live pairing, use a server-authoritative time strategy or explicitly validate a safe clock-skew design, then add tests for it. Do not treat the current local countdown as a security control.

## CI and verification

- `npm run test:rules` runs the Realtime Database rules suite in the Firebase Emulator.
- The current working branch has 11 rule tests covering authentication, ownership, approval, allow-listed sequential commands, protected fields, unknown fields, expiry, and closed-session behavior.
- CI passing verifies the tested rules against the emulator only. It does not verify Firebase Console settings, deployed production rules, Hosting, QR scanning on the target TV, or actual network behavior.

## Implementation sequence

1. Keep the Firebase project dedicated to TV LINK and on Spark unless the owner explicitly approves a change.
2. Review and test database rules in CI before any production deployment.
3. Verify Anonymous Authentication configuration in Firebase Console before a device test.
4. Resolve the client/server clock-skew issue and review pairing abuse limits.
5. Verify hosting paths, HTTPS delivery, and QR scanning on the target TV.
6. Only after explicit owner approval, deploy reviewed rules and enable live pairing.
7. Test with the phone and TV on the same phone hotspot: pairing, approval/decline, commands, expiry, close, reconnect, unauthorized access, and responsiveness.

## Not in Phase 0

Split screen, simultaneous WhatsApp/YouTube/live TV, control of third-party TV apps, non-smart TV support, HDMI adapters, 3D scenes, and heavy effects.
