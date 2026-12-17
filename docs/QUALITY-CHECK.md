# TV LINK — quality and readiness status

## Verified in the repository
- The TV page loads its Firebase module.
- The phone page loads its controller module from inside the document body.
- Both TV and phone code request anonymous Firebase Authentication.
- The public Firebase web configuration is isolated from application logic.
- The phone controls remain disabled.
- Realtime Database is still intended to remain locked.
- A lightweight Node.js static validator and GitHub Actions workflow have been added.

## Not yet verified
- The GitHub Actions workflow has not yet returned a run result for the new commits.
- Anonymous sign-in has not been confirmed enabled in the Firebase Console.
- GitHub Pages authorized-domain configuration has not been confirmed.
- A live Firebase authentication session has not been tested in a browser.
- No TV-to-phone pairing session or realtime command has been implemented.
- No test has been performed on the physical Téléfunken TV or Android phone.

## Security decision
Do not deploy permissive database rules and do not enable controller commands until the session ownership, join approval, expiry, validation, and negative-access tests are designed and checked. Firebase's Local Emulator Suite should be used to test rules before any production deployment.

## Honest release gate
Phase 0 is not complete until a real TV and phone can pair, an approved phone action visibly updates the TV, unauthorized and expired sessions are rejected, and reconnect behavior is tested. Static code checks alone do not prove any of these runtime properties.
