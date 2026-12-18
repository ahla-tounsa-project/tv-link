# TV LINK — Manual HTTPS preview

## What is prepared

- The static web app lives under `web/`.
- `web/index.html` is the preview entry page and links to the TV and phone interfaces.
- Relative links are used so the app works from a GitHub project-pages subpath.
- `.github/workflows/pages-preview.yml` is manual-only. It runs only after an owner explicitly starts the workflow from GitHub Actions.

## Owner action required before a preview can be published

1. Review and merge the pull request containing this preparation.
2. In the repository settings, enable GitHub Pages with GitHub Actions as the deployment source if GitHub requests this setup.
3. Review the workflow and explicitly run **TV LINK manual Pages preview** from the Actions tab.

No automatic deployment is configured. No Firebase rules are deployed, no Firebase Console settings are changed, and live pairing remains disabled.

## Expected project URL

After GitHub Pages is enabled and the manual workflow succeeds, GitHub reports the exact HTTPS page URL in the deployment result. Do not assume a URL before that result exists.

## Device test

For the first local-network test, connect the TV to the phone hotspot and open the published TV interface on the TV browser. Open the phone controller from the same HTTPS origin. The current build still displays the disabled-pairing state until Firebase Authentication, reviewed production rules, and the explicit live-pairing approval are completed.

## Safety boundary

Publishing these static prototype screens does not enable pairing. Keep `PAIRING_ENABLED = false` until the separate Firebase deployment and device-test checklist is approved.
