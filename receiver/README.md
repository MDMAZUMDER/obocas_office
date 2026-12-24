# Obocas Receiver · test build

Only use with your own Android 11+ business phone and a wallet authorized by the provider for commercial receipts. This is a notification relay, not a bKash or Nagad settlement API. No provider endorsement or production validation is implied. Keep the store free until you have verified the wallet terms, refund process, notification format and actual end-to-end behavior with both providers.

## Setup

1. Apply drizzle/0007_payments.sql with the existing migrations. In Admin → Payments set the receiving numbers in local 11-digit format and one price per gift in whole BDT. Leave charging off until ready. Publish the settings. With charging enabled, signed-in customers create a one-hour order by selecting a wallet before sending money. They submit the sender number and TrxID within 24 hours. Only one stored gift can be published per verified order. Reading previously issued links remains free.
2. For manual operation, leave the app disconnected. Compare each claim with the actual wallet ledger (credit, sender, receiver, amount, time, TrxID). Never rely on a screenshot. Confirm from a separate administrator account. Incorrect, late, masked, reversed or missing credits require customer support. Never ask for wallet credentials, an OTP or a PIN. Do not request a second transfer.
3. For controlled testing, use the test APK or build with your own signing key. Generate a receiver key from Payments, copy it directly into the receiver, check the active receiving numbers in Admin against the signed-in wallets before pairing, consent, enable and grant notification access. Use only Google Play installations of bKash and Nagad. A connected device key can attest credits and must be protected like a payment credential. If lost, immediately disconnect in the admin panel. Disable the listener and remove Android notification access when done. No secrets belong in Git.
4. Check a separate test checkout against the wallet ledger. Confirm that the account logged into each app is the configured receiving account. Android notification access is broad. The listener only processes matching app packages and strict English credit text with an unmasked sender, whole BDT and transaction ID. It does not read SMS, capture OTPs or send raw notifications. It can send matching personal transfers too. Only use a dedicated device and wallets. It cannot prove settlement or detect reversals, fake notifications, clock drift or a change of wallet login. For production use an authenticated provider feed. No background retries on connectivity loss. Check manually in that case.
5. The endpoint is pinned in source to the current HTTPS site URL. The app sends a bearer-authenticated POST to /api/payments/receipt containing provider (bkash or nagad), direction (credit), sender, receiver, amount (integer taka), tx (uppercase) and received (Unix seconds). A 200 response alone does not mean an order has been paid. The order must also match. Duplicate credits cannot unlock a second order. The checkout polls the authenticated server. A submitted claim only grants access after verification. Payment receipts older than 48 hours and unpaid orders older than seven days are pruned on subsequent activity. Confirmed orders retain the ledger details. The panel shows up to 100 claims, prioritizing pending claims.

## Build

Use Java 21 with Eclipse ECJ 3.39.0, Android 35 platform and Android build tools 35. Set SDK to a folder containing ecj.jar, android-35/android.jar and android-15/ (unpacked build tools). Set KEYSTORE, PASS and OUTPUT to the signing keystore path, password and absolute APK output path. Run bash receiver/build.sh. The test APK uses a disposable test certificate. Uninstall before switching signing keys. CreditTest.java contains synthetic parser tests.

### Receiver 0.3

This build uses com.obocas.receiver.ready and a new signing identity. Turn off notification access for 0.2 before pairing 0.3. Keep the signing key and password off Git and preserve them for future updates. Enter the existing receiver key if available. Generating a replacement revokes the previous one.

Tap “সার্ভার ও পেমেন্ট যাচাই করুন” to run two authenticated read-only checks. No test payment is created. Each provider also requires a connected notification listener and an enabled Play Store installation. Check the signed-in account and wallet alerts separately. Setup readiness cannot certify actual transaction delivery.

### Receiver 0.4

New installations default to manual confirmation. The server and key check works without wallet apps or notification access. Verify funds independently before approving in Admin. Existing paired installations with notification access retain automatic mode. Uncheck the optional automatic setting to stop new notification processing and revoke Android notification access if unused. Only automatic matching requires a supported wallet app.

### Receiver 0.5

Select a provider and enter the full transaction ID under পুরোনো পেমেন্ট খুঁজুন. This read-only lookup returns the status of an Obocas order for the current paired receiving number. It does not access provider history, verify funds or approve payments. A missing record alone is never a reason to request another transfer.
