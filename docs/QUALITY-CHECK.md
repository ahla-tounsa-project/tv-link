# TV LINK — quality and readiness status

## Verified in the repository
- The TV page loads its Firebase module.
- The phone page loads its controller module from inside the document body.
- Both TV and phone code request anonymous Firebase Authentication.
- The public Firebase web configuration is isolated from application logic.
- The TV/phone pairing client flow is implemented in a review branch and remains explicitly disabled by `PAIRING_ENABLED = false`.
- Production Realtime Database rules remain deny-all in the Firebase Console.
- The reviewed `database.rules.json` ruleset is merged into the repository but has not been deployed to production.
- Firebase Emulator tests cover unauthenticated access, TV ownership, phone join requests, explicit TV approval, single-controller access, allow-listed sequential commands, expiry, unknown fields, and invalid session identifiers.
- The five emulator tests passed in GitHub Actions; static validation also passed.

## Not yet verified
- The reviewed rules have not been deployed to the live Firebase Console.
- Anonymous sign-in and the GitHub Pages authorized domain have not been independently verified in a live browser during this review.
- QR rendering through the external QR library has not been tested on the physical TV browser.
- No live TV-to-phone pairing session or realtime command has been run.
- A step-by-step real-device smoke-test checklist is documented in `docs/CLIENT-SMOKE-TEST.md`.
- No test has been performed on the physical Téléfunken TV or Android phone.

## Security decision
Keep `PAIRING_ENABLED = false` and production database rules deny-all until the client branch is reviewed, the rules are deployed deliberately, and the production smoke test is ready. Never use public read/write rules.

## Honest release gate
Phase 0 is not complete until a real TV and phone can pair, the TV explicitly approves the phone, an approved phone action visibly updates the TV, unauthorized and expired sessions are rejected, and reconnect behavior is tested. Emulator tests and static checks do not prove these real-device properties.
