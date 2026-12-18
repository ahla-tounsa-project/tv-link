# TV LINK — Free MVP Build Plan

Status: planning document only. No Firebase rules or live pairing are changed by this file.

## Goal

Prove one reliable, low-cost experience on the target Téléfunken Android TV and one Android phone before adding advanced features.

## Non-negotiable boundaries

- Keep TV LINK isolated from Ahla Tounsa and Zad Alkhair.
- Use the dedicated TV LINK Firebase project only.
- Stay on Firebase Spark while the free quota is sufficient; never upgrade billing without explicit approval.
- Do not reconnect or use Cloudflare. Do not use Supabase.
- Keep Realtime Database deny-all until a complete ruleset passes the test gate.
- Do not put service-account credentials or private keys in browser code.
- Smart TVs only. No old-TV/HDMI-adapter scope.
- No split-screen, simultaneous third-party app control, or claims of controlling every TV app.
- Keep the interface lightweight and responsive for the target TV.

## Free MVP feature set

1. TV welcome screen with clear connection status.
2. Phone controller page with large, accessible Arabic controls.
3. QR-based pairing only after secure session authorization is implemented and tested.
4. TV-side approval and rejection of a phone request.
5. One approved controller per TV session.
6. A small allow-list of in-app commands: start, next, back, and disconnect.
7. Visible paired/disconnected/expired states.
8. Session expiry and explicit close behavior.
9. Basic reconnect handling that never revives an expired or closed session.

The QR screen and controls remain placeholders/disabled until the security test gate passes.

## Build order

### Milestone A — Local UI readiness
- Review and improve the TV and phone layouts for remote-control use.
- Keep all actions visibly disabled until pairing is secure.
- Verify Arabic RTL layout, keyboard/focus navigation on TV, and small-screen phone layout.
- Avoid heavy animation, 3D, and unnecessary libraries.

### Milestone B — Authorization design and rules tests
- Finalize the exact Realtime Database data schema and state transitions.
- Write a complete deny-by-default rules draft.
- Test it with Firebase Emulator Suite and separate TV/phone identities.
- Verify unauthorized reads/writes, cross-session access, second-controller attempts, invalid commands, expired sessions, and closed sessions are denied.
- Do not deploy rules or enable writes until every applicable test passes.

### Milestone C — Controlled pairing prototype
- Implement short-lived random session identifiers using Web Crypto.
- QR contains only the TV LINK origin and the temporary session identifier.
- TV explicitly approves or rejects the pending phone request.
- Only the approved phone can send the allow-listed commands.
- Test reconnect, expiry, and close behavior on the target TV.

### Milestone D — Device test
- Measure page load, button response, and reconnect behavior on the Téléfunken TV.
- Fix focus, remote navigation, and browser compatibility issues.
- Test on at least one additional Android phone/browser before wider claims.

## Cost policy

- Prefer static hosting and the existing Firebase Spark plan for the first prototype.
- Monitor Firebase usage and quotas; free tier does not mean unlimited usage.
- No paid AI API, paid backend, billing upgrade, or additional service is introduced without the owner's explicit approval.
- Advanced features such as AI, remote multiplayer, and a public extension store are deferred until the MVP works and their ongoing costs are known.

## Definition of MVP success

The first milestone is successful only when:
- the TV can create a temporary session;
- the phone can request to join by QR;
- the TV must approve the request;
- only that approved phone can send the permitted in-app commands;
- unauthorized and expired operations are rejected by tested rules;
- the experience remains responsive on the target TV.

## Current verified starting point

- Dedicated Firebase project and Anonymous Authentication are configured.
- Realtime Database rules are intended to remain deny-all.
- Existing TV and phone pages are prototypes; QR pairing and controller actions are not live.
- This plan does not claim that pairing, live synchronization, or device compatibility has been completed.
