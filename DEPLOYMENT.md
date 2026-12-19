# OBocas Office · free cards

This release builds on MDMAZUMDER/obocas at 25af09918671e903a5bab627dc442263f3d48a45.
There is no payment, database or email service required. Leave both Supabase variables unset for this release. No migrations are required.

## Vercel

Import the populated obocas_office repository with main as production branch. Select Next.js, Node.js 24.x, repository root and npm ci. Use the default build command and output. Use a stable HTTPS domain before sharing cards. Preview URLs may be private or disappear.

## Node.js

Use Node.js 24. Run the following from the extracted project directory.

    npm ci
    npm test
    npm run type-check
    npm run build
    npm start

Serve behind HTTPS and preserve the localized paths. The server uses port 3000 unless PORT is set. Static hosting cannot run the locale proxy.

## Release checks

Verify / redirects and /en, /ar and /bn render. Create an ordinary and a password-protected gift. Open each link in a fresh browser and check the message and Arabic direction. Check rejection of a wrong password. Scan a QR code on a second device before publishing. If checks fail, restore the previous working deployment.

## Privacy and compatibility

The gift travels in the URL fragment. Unprotected links contain readable encoded data. Anyone who receives the URL can copy it, including messaging services, browser history and clipboard tools. Keep sensitive information out of cards. Use a strong unique passphrase for encryption and send it separately. An attacker with the link can try guesses offline. Passwords cannot be recovered and links cannot be revoked. Avoid third-party scripts and analytics that read URLs. Keep support for v1 and p1 when releasing future versions.

Email and WhatsApp open a draft for the sender. Long links may exceed some messaging clients' limits. Copy the full link directly if this occurs. The page does not track delivery or store cards. Scheduled dispatch, uploaded media, account management and checkout are outside this free release.
