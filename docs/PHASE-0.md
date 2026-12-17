# TV LINK — Phase 0

## Goal
Prove a simple, secure connection between one smart TV and one phone before building any interactive content.

## Current repository state
- Arabic-first TV display prototype: `web/tv/`
- Mobile controller prototype: `web/controller/`
- Shared lightweight styling: `web/shared/`
- No backend credentials, pairing tokens, or live realtime connection are present.
- Controller actions are intentionally disabled until the backend and authorization model exist.

## Next implementation steps
1. Create a new Supabase project dedicated to TV LINK.
2. Define short-lived pairing sessions and server-side token issuance.
3. Apply database policies and narrowly scoped permissions.
4. Connect the TV screen to session creation and display a real QR code.
5. Connect the phone controller to the same session and send validated commands.
6. Test expiry, invalid tokens, reconnects, and responsiveness on the target TV.

## Security requirements
- Never expose the Supabase service-role key in browser or Android client code.
- Do not use permanent pairing codes.
- Expire pairing sessions and reject commands for expired or unpaired sessions.
- Keep all TV LINK data and credentials separate from other projects.

## Not in phase zero
Split screen, control of third-party TV apps, non-smart TV support, HDMI adapters, 3D scenes, and heavy effects.
