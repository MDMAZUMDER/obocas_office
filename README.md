# OBocas Office

Free multilingual digital gifts. Use Node 24 and run npm ci, npm test, npm run build, then npm run dev to serve the compiled Worker locally. Rebuild after edits. The preview uses temporary in-memory storage, so its links expire when preview stops. Use npm run dev:next only for UI work.

Publish dist/server/index.js as a Worker with D1 binding DB and R2 binding BUCKET. Apply the ordered SQL files in drizzle before first use. The Worker contains the exported pages. A static host alone cannot handle gift links.

Keys are held in URL fragments. Keep those links private. Small encrypted gifts use D1 and larger ones use R2. Saving a link in the My Gifts view is opt-in. Removing a saved link only removes the local shortcut. There is no automated expiry or account recovery. Deploy provider-side rate limits and monitor storage usage before promoting the service at scale.

The language menus open a new page. Finish a draft before switching languages. The moon indicator uses an approximate lunar cycle. Timeline events are displayed in the order entered.

## Accounts and support

Open My account, create an account and keep the generated code private. The code is the credential for signing in on a second device. There is no email reset. Save up to 200 gift links per account. Removing a bookmark does not revoke its gift. The optional 90-day limit stops retrieval without deleting stored content. Tickets are readable by their author and support. Users may submit up to 10 tickets per day. The support inbox shows unanswered tickets first. Refresh it regularly to reply and moderate reviews. No mail is sent automatically.

For independent hosting apply migrations 0000 and 0001 once in order. Configure SUPPORT_DIGEST using the lowercase SHA-256 hex digest of an independently generated 64-character random hex support key, excluding the newline. Store only the digest in the Worker. The original key is never part of the repository. Open /bn/?staff=1 to enter the key. Change the digest to rotate staff access. Verify the public email address in account.tsx before reusing this project.
