# OBocas Office

[Cloudflare + Supabase বাংলা সেটআপ গাইড](docs/cloudflare-supabase-bn.md)

Multilingual digital gifts with optional payment verification. Use Node 24 and run npm ci, npm test, npm run build, then npm run dev to serve the compiled Worker locally. Rebuild after edits. The preview uses temporary in-memory storage, so its links expire when preview stops. Use npm run dev:next only for UI work.

Publish dist/server/index.js as a Worker with D1 binding DB and R2 binding BUCKET. Apply the ordered SQL files in drizzle before first use. The Worker contains the exported pages. A static host alone cannot handle gift links.

Keys are held in URL fragments. Keep those links private. Small encrypted gifts use D1 and larger ones use R2. Saving a link in the My Gifts view is opt-in. Removing a saved link only removes the local shortcut. There is no automated expiry or account recovery. Deploy provider-side rate limits and monitor storage usage before promoting the service at scale.

The language menus open a new page. Finish a draft before switching languages. The moon indicator uses an approximate lunar cycle. Timeline events are displayed in the order entered.

## Accounts and support

Open My account, create an account and keep the generated code private. The code is the credential for signing in on a second device. There is no email reset. Save up to 200 gift links per account. Removing a bookmark does not revoke its gift. The optional 90-day limit stops retrieval without deleting stored content. Support uses email and WhatsApp. Legacy tickets remain archived without application access.

For independent hosting apply migrations 0000 through 0017 once in order. Configure SUPPORT_DIGEST using the lowercase SHA-256 hex digest of an independently generated 64-character random hex support key, excluding the newline. Store only the digest in the Worker. The original key is never part of the repository. Open /bn/admin/ and choose Set or reset password. Supply the original key, an ID and a unique password (8–12 characters). Until setup, use admin and the original key. Keep the key offline for recovery. Google is not required for the dashboard. Change the digest to rotate staff access. Verify the public email address in shop.tsx before reusing this project.

## Google sign-in

In Google Auth Platform create a Web application client and add the exact HTTPS origin of the site to Authorized JavaScript origins. Configure the consent screen and audience. Set GOOGLE_VAULT_SECRET in the Worker secret store to a new random 32-byte value encoded as hex. Keep it backed up, since replacing it breaks access to Google-linked bookmarks. Set GOOGLE_CLIENT_ID to the public Web client ID to activate login. No client secret is used.

When enabled, the Worker checks Google ID tokens and issues a seven-day revocable HttpOnly session. Both homepages, support contacts, approved reviews and gift links allow public access. Theme selection resumes after login. Reading encrypted gift data remains public. Creating gifts and accessing accounts require a session. My Gifts includes sign-out and import from an old private code. Only saved bookmarks are copied. Device shortcuts remain on the device. Google-linked accounts rely on the Worker to derive their vault key.

Without GOOGLE_CLIENT_ID the original private-code flow remains available. Set both bindings before public rollout of a login-required site. Test a real sign-in, sign-out, and a recipient link in a separate signed-out browser.

## Store operations

The admin page requires Google sign-in on production and a separate support key. Enter it only in the panel. Keep it out of source control, URLs, logs, and screenshots. Lock the panel after work. The panel reloads after 15 idle minutes. The sessions view lists up to 100 other active sessions. Ending a session requires a fresh login but does not ban the account. Review decisions update immediately. Public settings use version checks. Reload if another manager has published changes.

Use Business to replace the demo placeholders with confirmed Bangladesh registration details before commercial use. Add the licence or DBID label along with its value. Policy overrides and theme names are per language. Clear an override to restore the default. Pausing creation blocks new uploads on the server while existing gifts remain readable. Theme visibility is a catalogue setting. The server cannot inspect the theme inside encrypted gift content. Profile names, avatar selection, favourite IDs and optional sender signatures are stored separately from encrypted bookmarks. Avoid entering secrets in profile fields.

In Customers, sign out everywhere invalidates all Google sessions of one account. Suspend also prevents future sign-ins. Reactivation requires a fresh sign-in. Old session entries remain listed until their next request or expiry. Public gift links and saved data are unaffected. Changes require staff access and cannot target your own account.

Age is optional and entered manually on the profile. Google sign-in does not request birthdays. Business reports use Dhaka dates and count retained records only.

### Staff roles

The original account remains the only super admin. In Admin team, assign individual IDs and unique 8–12 character passwords. New admins have no permissions until you check their tasks. Existing admins keep their prior access. Expand Permissions on an account, select tasks and save. The server checks grants on each request. Refresh the panel to update visible tabs.

| Permission | Scope |
| --- | --- |
| 0 | Announcements and pause |
| 1 | Featured theme, visibility and names |
| 2 | Business reports |
| 3 | Review moderation |
| 4 | View and revoke customer sessions |
| 5 | Home sections |
| 6 | Customer directory |
| 7 | Custom templates |
| 8 | Payment ledger |
| 9 | Digital gift designs, names, visibility and templates |
| 11 | Suspend, restore or sign out customers, requires 6 |
| 12 | Confirm receipts, requires 8 |
| 13 | Edit individual prices, requires 9 |

Tab 10 is reserved for the super admin. Payment destinations, receiver keys, business identity and policies also remain owner-only. Disable, reset or remove an account to invalidate sessions. Keep the recovery key private.

In Admin team, use Add admin or search for an existing ID. Changing an ID signs that admin out. Deletion is permanent. Disable an account to pause access without deleting it. Session counts reflect unexpired sessions at refresh. The team history shows the latest 100 administrative changes in Dhaka time. Creation dates are unavailable for accounts that predate migration 0017. Last login is recorded from this release onward.

### Selected payment SMS (Android 11+)

Super Admin → Payments → Payment SMS. Register a sender for bKash or Nagad and install Obocas SMS Import alongside the existing receiver. Share one incoming payment text from Messages. Check the ID, whole taka amount and Dhaka time before opening the admin page. The three values travel in a URL fragment cleared on page load. Choose the sender and explicitly save. The app has no inbox, network or notification permissions. Sender labels are operator selections. They do not authenticate a payment.

The server records a provider/ID pair once and compares amount and time (first hour of the order). Refresh to compare later claims. Manual payment approval is disabled for all roles. Only the existing authenticated receipt path can automatically settle an order. Never publish signing keys. Run sms-import/build.sh with SDK, KEYSTORE and PASS configured privately and update the APK checksum in worker/build.mjs after verification.

### Interactive ZIP gifts

In Admin → My templates, drop one trusted ZIP to publish it immediately. Use one index.html, relative paths to local assets, and optional template.json as in the downloadable example. The limit is 8 MiB compressed, 20 MiB unpacked, 200 entries and a 32 MiB resource budget after embedding. Keep private files and keys out of the archive. Anyone with the template reference can download it. Stored versions remain available for previously shared gifts.

Bundle dependencies into a single browser script before exporting. Inline scripts and local script tags run inside an opaque sandbox. External libraries, network APIs, storage, workers, relative module imports and server-side code are unsupported. Reference images in HTML or CSS and use the DOM to access them from JavaScript. Use {{to}}, {{from}}, {{date}}, {{intro}}, {{title}} and {{note}} in visible text, and {{photo1}} through {{photo6}} in image src attributes. Only upload code you trust with these values.
