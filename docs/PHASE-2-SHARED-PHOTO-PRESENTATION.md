# TV LINK — Phase 2: Shared Photo Presentation

Status: transport framing primitives implemented; end-to-end service is not yet shipped.

## User outcome

A person paired to the TV can choose one photo on the phone and display it on the TV's large screen. The phone remains the controller. The TV shows the photo without requiring a cloud photo library or a paid storage service.

## Architecture decision

Use a short-lived WebRTC data channel between the already-approved phone and TV. Use the existing Firebase Realtime Database session only for WebRTC offer/answer and ICE signaling. Do not put image bytes, data URLs, or base64 photos in Realtime Database.

Why:
- Realtime Database is currently intentionally restricted to a small, explicit session schema.
- Photo bytes are much larger than the existing command messages and must not be written into the session record.
- WebRTC data channels provide an encrypted peer-to-peer transport; Firebase carries setup metadata only.
- No Firebase Storage, billing upgrade, Supabase, Cloudflare, or third-party upload host is required for this MVP.

## Proposed flow

1. The TV creates its existing short-lived session and displays the QR code.
2. The phone requests pairing; the TV owner explicitly approves it as today.
3. The phone opens the shared-presentation service and selects one local image.
4. The phone creates a WebRTC offer and writes only the offer metadata to a dedicated signaling child in a separate top-level `rtcSessions/$sessionId` path, alongside (not inside) the session record.
5. The TV, which owns the session, reads the offer and writes the answer. Both sides exchange ICE candidates through narrowly authorized signaling paths.
6. After the data channel opens, the phone resizes/re-encodes the selected image locally and streams bounded binary chunks. No image data is written to Firebase.
7. The TV reconstructs the image in memory, displays it with contain-fit, and provides a clear close/back action. The phone can send another image or end presentation.
8. When the session closes, either side disconnects the peer connection and clears its listeners and temporary object URLs.

## Initial limits

- One image at a time.
- JPEG, PNG, and WebP input; normalize to JPEG/WebP in the phone browser.
- Resize locally to a maximum 1600 px longest edge.
- Maximum encoded image size: 1.5 MiB.
- Chunked transfer with backpressure, bounded receive buffer, transfer timeout, and explicit success/failure status.
- Display is temporary; no image library, account sync, or cloud persistence in this milestone.
- STUN-only connectivity for the free MVP. Some restrictive networks may prevent direct peer connectivity; show a useful error instead of silently claiming success. A TURN relay is a later cost/security decision and must not be added without owner approval.

## Security requirements

- Existing QR pairing and TV approval remain mandatory.
- Signaling reads/writes are allowed only to the session owner (TV) and the currently approved controller (phone), while the session is paired.
- Offer/answer and ICE data live under a separate top-level `rtcSessions/$sessionId` path. This isolation is required because the existing session record is readable by the approved controller; putting signaling beneath it would inherit that broader read permission.
- Validate signaling shape and size; reject unknown keys and writes from strangers, pending phones, expired/closed sessions, and a second phone.
- The image payload travels only over the negotiated WebRTC data channel and is bounded on both sender and receiver.
- Closing or replacing a session tears down the data channel and all listeners.
- Do not weaken the current default-deny rules or broaden the existing command allow-list.

## Current implementation progress

- Added a pure photo framing module with supported MIME metadata checks, a 1.5 MiB cap, 16 KiB chunks, and strict ordered reconstruction.
- Added automated tests for supported/unsupported types, size boundaries, chunk round-trip, missing chunks, duplicate/reordered chunks, and malformed chunk lengths.
- Registered the new module and tests in project static validation and interaction test scripts; CI now runs the interaction/photo-framing suite as well as Firebase rules tests.
- Added dedicated Firebase Realtime Database rules under `rtcSessions/$sessionId` for one-time offer/answer records and per-sender ICE candidates. Reads and writes are scoped to the paired TV owner and approved controller; signaling shape and field sizes are bounded, ICE candidates are limited to 64 fixed numeric slots per sender, and unknown fields are rejected.
- Kept signaling outside the broadly readable session subtree so the phone cannot read its own ICE candidates or other signaling records unless explicitly authorized.
- Added emulator tests for authorized offer/answer exchange, ICE candidate ownership and peer reads, strangers, pending/closed sessions, malformed/oversized payloads, duplicate descriptions, and unexpected fields. CI is currently running these tests.
- Implemented in the draft branch: WebRTC offer/answer/ICE lifecycle, phone-side local image resizing and picker, bounded data-channel chunk sending, and TV-side full-screen photo rendering. The connection uses a public STUN server only; no TURN service or cloud image storage is configured.
- Still requires end-to-end browser/device validation. STUN-only connectivity can fail on some networks, and the TV WebView must be tested on the target Téléfunken before this service can be called complete.

## Implementation slices and acceptance checks

### A. Signaling and rules
- [x] Add a separate signaling path and narrowly scoped owner/controller permissions.
- [x] Add emulator tests for owner/approved-controller access and rejection of strangers, pending phones, closed sessions, malformed signaling, oversized descriptions/candidates, duplicate descriptions, excessive candidate counts, and unexpected fields.
- [x] Confirm the Firebase emulator rules suite and photo/interaction tests in CI (run #211).
- [ ] Validate the complete WebRTC transfer between the target Android TV and a real phone.

### B. Peer transport
- Add a small shared WebRTC transport module with deterministic lifecycle and timeout handling.
- Unit-test message framing, chunk ordering, duplicate/missing chunks, size caps, and cleanup.
- Verify no image bytes are written to Realtime Database.

### C. TV and phone experience
- Add a photo picker and transfer progress/status on the phone.
- Add a TV presentation view that fills the available TV viewport, preserves image aspect ratio, and supports close/back.
- Keep all existing remote and pairing controls working.

### D. Verification
- Run static validation, interaction tests, and Firebase emulator rules tests in CI.
- Test phone-to-TV transfer on the target Téléfunken Android TV and the user's Android phone before calling the service device-verified.
- Test interruption, reconnect, unsupported file, oversize file, and restrictive-network failure.

## Explicit non-goals for this milestone

- Multi-photo albums, video, audio, cloud storage, public links, persistent galleries, remote/global photo sharing, and multi-phone simultaneous presentation.
- No change to the current Firebase billing plan.
- No change to the project's existing product sequence or security boundaries.

## Definition of done

The service is implemented only when the phone can send a supported photo through the approved session and the TV displays it, all automated security/transport checks pass, and the target TV device test succeeds. Until then it must be reported as design, implementation, or automated-tested—not complete.
