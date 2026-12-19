# OBocas Office

Free multilingual digital gifts. Use Node 24 and run npm ci, npm test, npm run build, then npm run dev to serve the compiled Worker locally. Rebuild after edits. The preview uses temporary in-memory storage, so its links expire when preview stops. Use npm run dev:next only for UI work.

Publish dist/server/index.js as a Worker with D1 binding DB and R2 binding BUCKET. Apply the ordered SQL files in drizzle before first use. The Worker contains the exported pages. A static host alone cannot handle gift links.

Keys are held in URL fragments. Keep those links private. Small encrypted gifts use D1 and larger ones use R2. Saving a link in the My Gifts view is opt-in. Removing a saved link only removes the local shortcut. There is no automated expiry or account recovery. Deploy provider-side rate limits and monitor storage usage before promoting the service at scale.

The language menus open a new page. Finish a draft before switching languages. The moon indicator uses an approximate lunar cycle. Timeline events are displayed in the order entered.

## Accounts and support

Open My account, create an account and keep the generated code private. The code is the credential for signing in on a second device. There is no email reset. Save up to 200 gift links per account. Removing a bookmark does not revoke its gift. The optional 90-day limit stops retrieval without deleting stored content. Tickets are readable by their author and support. Users may submit up to 10 tickets per day. The support inbox shows unanswered tickets first. Refresh it regularly to reply and moderate reviews. No mail is sent automatically.

For independent hosting apply migrations 0000, 0001 and 0002 once in order. Configure SUPPORT_DIGEST using the lowercase SHA-256 hex digest of an independently generated 64-character random hex support key, excluding the newline. Store only the digest in the Worker. The original key is never part of the repository. Open /bn/?staff=1 to enter the key. Change the digest to rotate staff access. Verify the public email address in account.tsx before reusing this project.

## Google sign-in

In Google Auth Platform create a Web application client and add the exact HTTPS origin of the site to Authorized JavaScript origins. Configure the consent screen and audience. Set GOOGLE_VAULT_SECRET in the Worker secret store to a new random 32-byte value encoded as hex. Keep it backed up, since replacing it breaks access to Google-linked bookmarks. Set GOOGLE_CLIENT_ID to the public Web client ID to activate login. No client secret is used.

When enabled, the Worker checks Google ID tokens and issues a seven-day revocable HttpOnly session. Both homepages, support contacts, approved reviews and gift links allow public access. Theme selection resumes after login. Reading encrypted gift data remains public. Creating gifts and accessing accounts require a session. My Gifts includes sign-out and import from an old private code. Only saved bookmarks are copied. Device shortcuts remain on the device. Google-linked accounts rely on the Worker to derive their vault key.

Without GOOGLE_CLIENT_ID the original private-code flow remains available. Set both bindings before public rollout of a login-required site. Test a real sign-in, sign-out, and a recipient link in a separate signed-out browser.
