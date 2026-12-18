# TV LINK — next owner step before the real-device test

## Verified hosting state

The GitHub Actions Pages workflow has successfully built and deployed the web preview for commit `ed20a0bc3465b8317da76022b676ff2478e40675`.

Preview URLs:
- TV: https://ahla-tounsa-project.github.io/tv-link/tv/
- Phone: https://ahla-tounsa-project.github.io/tv-link/controller/

The latest deployment workflow is:
https://github.com/ahla-tounsa-project/tv-link/actions/runs/50361720521

The latest validation workflow is:
https://github.com/ahla-tounsa-project/tv-link/actions/runs/50361720623

Both workflows completed successfully. This confirms the Pages artifact was built and deployed; it does not by itself prove browser rendering or compatibility on the physical TV.

## Safe preview behavior

- `PAIRING_ENABLED = false` remains enforced.
- The TV and phone preview paths return before importing the Firebase client.
- Firebase client modules are dynamically imported only inside the live-pairing path.
- The validation workflow checks that these lazy-loading safeguards remain in place.
- Database rules remain deny-by-default until a separate security review and explicit approval.

## One supervised device smoke test

1. On the phone, enable mobile data and turn on the phone hotspot.
2. Connect the Téléfunken smart TV to that hotspot.
3. Open the TV preview URL in the TV browser.
4. Open the phone preview URL on the same phone.
5. Confirm both pages display the preview-only message and the phone controls stay disabled.

Because live pairing is intentionally disabled, a QR pairing session and real remote commands are not expected yet. Do not treat this preview check as proof of live pairing.

## Remaining before live pairing

- Confirm both preview pages render correctly on the actual phone and Téléfunken TV.
- Review Firebase Anonymous Authentication, authorized domains, and production Realtime Database rules.
- Run a supervised live-pairing test only after those checks and explicit approval.
- Build a native Android TV app only after the web pairing flow is proven on the target device.

Do not enable `PAIRING_ENABLED`, deploy database rules, enable billing, or claim native remote-control support as part of this preview-only step.
