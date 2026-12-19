# TV LINK — Pairing Design (Phase 0)

Status: the browser pairing client and an initial Realtime Database ruleset are present in `main`. The checked-in `web/shared/pairing-config.js` currently sets `PAIRING_ENABLED = true`, while this document previously claimed it was false. The repository alone cannot prove which rules are deployed in the Firebase console. Treat production rule deployment and live pairing safety as unverified until the owner checks the dedicated Firebase project's actual rules. PR #11 adds server-time expiry enforcement for paired sessions and remains unmerged.

## Decision

Keep the first experiment on the dedicated TV LINK Firebase project and Realtime Database Spark plan. Do not use Cloudflare, Supabase, or services belonging to Ahla Tounsa or Zad Alkhair. Keep the database rules closed until the complete ruleset is deliberately deployed after review.

The current browser clients use Firebase Anonymous Authentication. An anonymous UID identifies an installation/session for access-control checks; it does not prove a person's identity and must not be treated as a trusted secret.

## Proposed first-run flow

1. The TV signs in anonymously and creates a new pairing session using a cryptographically strong random identifier generated with the Web Crypto API.
2. The TV shows a QR code containing only the TV LINK origin and that session's unguessable identifier. Never use a fixed or reusable pairing code.
3. The phone scans the QR code, signs in anonymously, and submits a single pending join request for that session.
4. The TV displays a clear pending request and requires an explicit approval on the TV itself. No controller command is accepted while the session is pending.
5. After approval, the TV and the one approved phone UID may exchange only the small, documented command/state fields needed for the demo.
6. The TV can end the session at any time. The session must also become unusable after its short expiry, even if stale data remains stored.

## Data model

Use one session record under a dedicated TV LINK namespace. Fields:

- `ownerUid`: anonymous UID of the TV that created the session; immutable after creation.
- `status`: `pending`, `paired`, or `closed`.
- `expiresAt`: expiry time checked against the Realtime Database server's `now` in Security Rules.
- `controllerUid`: absent until a join request is accepted; set once and immutable after approval.
- `pendingControllerUid`: optional single pending request, cleared on approval/rejection.
- `command`: a strictly allow-listed command object with a small payload and sequence value; no arbitrary paths or executable content.

Do not store personal details, phone numbers, contact lists, or unrelated device data.

## Authorization requirements

- Deny all reads and writes by default.
- Require Firebase Authentication for every permitted operation.
- Only the authenticated TV UID may create, close, or approve its own session.
- The session owner UID must be immutable.
- A phone may request to join only a currently pending, unexpired session.
- Only the TV owner may approve or reject a pending request.
- Only the approved controller UID may submit allow-listed commands, and only while the session is paired and unexpired.
- The TV may read only its own session; the phone may read only the minimum session state needed after presenting the QR session identifier.
- Validate exact field names, types, lengths, allowed command values, and state transitions in rules. Reject unknown fields and oversized payloads.
- Never let a phone change `ownerUid`, `status`, `expiresAt`, or another phone's identity.
- Check expiry in rules using server time; client clocks alone are not authoritative.
- Keep a session single-controller for this first milestone.

## Important security limits

- The QR identifier is a bearer capability: anyone who obtains a live QR can attempt to request access. TV-side approval is mandatory.
- Anonymous Authentication is not identity verification. It does not stop a determined person from creating many anonymous accounts.
- Client-only Firebase code cannot provide trustworthy privileged token issuance or strong server-side rate limiting. Do not claim those protections.
- A TV approval screen reduces accidental pairing but does not by itself prevent automated abuse or all race conditions.
- Realtime Database expiry checks can deny access after expiry, but stale records are not automatically deleted just because they expired. Cleanup is a separate operational concern.
- If stronger abuse prevention, reliable one-time code issuance, or automated cleanup becomes necessary, pause and obtain explicit approval before introducing any trusted backend or paid service.

## Test gate before enabling live writes

1. Unauthenticated read and write are denied.
2. A different TV UID cannot read, modify, approve, or close another TV's session.
3. A phone cannot issue commands before TV approval.
4. A second phone cannot replace the approved controller.
5. A phone cannot alter owner, status, expiry, or other protected fields.
6. Unknown commands, extra fields, invalid types, and oversized payloads are rejected.
7. Expired sessions reject all join and command operations.
8. Closed sessions reject all further operations.
9. Reconnects do not silently restore an expired or closed session.
10. The TV remains responsive on the target Téléfunken device.

Do not enable live pairing or advertise it as ready until every applicable test passes.

## Current state

The pairing client and an initial ruleset are committed to `main`. The code feature gate is currently on (`PAIRING_ENABLED = true`); the checked-in rules permit authenticated pairing, but the actual deployed Firebase rules have not been independently verified in the console. PR #11 adds expiry enforcement for paired sessions and is not yet merged. Do not infer production security or readiness from the code flag or passing emulator tests. Physical Android TV / remote compatibility remains unverified.
