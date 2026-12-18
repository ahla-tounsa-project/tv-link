# TV LINK — next owner step before the real-device test

## Current verified hosting state

The GitHub repository currently reports GitHub Pages as disabled (`has_pages: false`). The browser pairing client is in the repository, but there is no verified public TV or controller page to open on the Téléfunken and phone yet.

Do not treat the repository URL as the running app.

## Enable hosting when ready

1. Open the TV LINK repository: https://github.com/ahla-tounsa-project/tv-link
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch** only if the owner explicitly wants a simple static preview; select the `main` branch and the `/web` folder if GitHub offers it. If `/web` is not offered, stop and ask for a reviewed GitHub Actions deployment workflow instead.
4. Save and wait for GitHub Pages to publish.
5. Confirm the exact public URL in Settings → Pages. Expected project-site paths, if the standard GitHub Pages host is used, are:
   - TV: `https://ahla-tounsa-project.github.io/tv-link/tv/`
   - Phone: `https://ahla-tounsa-project.github.io/tv-link/controller/`
6. Add only the confirmed hostname to Firebase Authentication → Settings → Authorized domains if it is missing.

## Safety gate

- Keep `PAIRING_ENABLED = false`.
- Keep the production Realtime Database rules deny-all.
- Do not publish rules from `database.rules.json` until the production deployment plan and live security checks are reviewed.
- Do not enable live pairing until the public pages load correctly and the physical-device smoke test can be supervised.

This document does not enable GitHub Pages, change Firebase settings, deploy code, or publish live pairing.
