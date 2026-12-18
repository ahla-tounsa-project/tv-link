# TV LINK — quality and readiness status

## Verified in the repository and review branch
- The TV page loads its Firebase module.
- The phone page loads its controller module from inside the document body.
- Both TV and phone code request anonymous Firebase Authentication.
- The public Firebase web configuration is isolated from application logic.
- The phone controls remain disabled.
- Production Realtime Database rules remain deny-all in the Firebase Console.
- A draft `database.rules.json` ruleset is maintained on the review branch only.
- Firebase Emulator tests cover unauthenticated access, TV ownership, phone join requests, explicit TV approval, single-controller access, allow-listed sequential commands, expiry, unknown fields, and invalid session identifiers.
- GitHub Actions runs static validation and Firebase Emulator rules tests.

## Not yet verified
- The reviewed rules have not been deployed to the live Firebase Console.
- Anonymous sign-in and the GitHub Pages authorized domain have not been independently verified in a live browser during this review.
- A live Firebase authentication session has not been tested in a browser.
- No live TV-to-phone pairing session or realtime command has been run.
- No test has been performed on the physical Téléfunken TV or Android phone.

## Security decision
Do not deploy permissive database rules and do not enable controller commands until the emulator checks pass on the final reviewed commit and the client flow is ready. Production rules must remain deny-all until then.

## Honest release gate
Phase 0 is not complete until a real TV and phone can pair, the TV explicitly approves the phone, an approved phone action visibly updates the TV, unauthorized and expired sessions are rejected, and reconnect behavior is tested. Emulator tests and static checks do not prove these real-device properties.
