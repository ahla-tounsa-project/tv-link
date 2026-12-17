# TV LINK — Authentication setup

## Current state
- The dedicated Firebase web app is registered.
- Realtime Database is in the Belgium region and remains locked.
- This step enables anonymous Firebase Authentication for each browser installation.
- It does not open database access or enable pairing/commands.

## Console steps
1. Open the dedicated Firebase project: `tv-link-12a7a`.
2. Open **Build → Authentication** (Arabic UI may show **إنشاء → المصادقة**).
3. Choose **Get started / البدء** if shown.
4. Open **Sign-in method / طريقة تسجيل الدخول**.
5. Find **Anonymous / مجهول** and enable it, then save.
6. In Authentication settings, check **Authorized domains / النطاقات المصرّح بها**. Add `ahla-tounsa-project.github.io` if it is not already listed; this is the GitHub Pages host for the dedicated TV LINK repository.
7. Do not enable billing, Blaze, phone/SMS sign-in, or any paid add-on.

## Security boundary
Anonymous Authentication gives each app installation a Firebase UID. It does not, by itself, authorize database access. Realtime Database remains locked until a reviewed ruleset is deliberately deployed.

The phone controller must not become active merely because anonymous sign-in succeeds. The intended flow is:
- TV creates a short-lived session.
- Phone sends a join request.
- TV explicitly approves the phone UID.
- Only an approved UID can send the small command schema.
- Expired sessions are rejected by database rules.

Do not use public read/write rules, permanent pairing codes, or service-account credentials in browser code. Do not claim server-issued tokens or server-side rate limiting: no trusted backend has been deployed.
