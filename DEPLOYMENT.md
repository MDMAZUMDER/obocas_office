# OBocas Office deployment

Based on MDMAZUMDER/obocas at 25af09918671e903a5bab627dc442263f3d48a45.
This build serves the English, Arabic and Bengali welcome pages. The proxy refreshes existing Supabase sessions. Checkout, payments, account screens and gift delivery are still pending. Do not take customer orders with this release.

## Vercel

1. Import MDMAZUMDER/obocas_office with main as the production branch, root directory ./ and the Next.js preset. Select Node.js 24.x and npm ci for installation. Keep the default build and output settings.
2. Configure the following variables for both build and runtime. Use a separate Supabase project for preview deployments.

| Variable | Value |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | HTTPS project URL from Supabase Connect |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Publishable key or legacy anon key from the same project |

3. Deploy and verify the routes below before connecting a custom domain. Rebuild whenever either public value changes. Both are visible to browsers. Never supply secret or service role keys here. The remaining variables in .env.example are unused by this release.
4. If verification fails, roll back to the last working deployment in Vercel or disable traffic on first launch.

## Self-hosted Node.js

Set the same variables before building and starting. For local checks use an ignored .env.local file. Run these commands from the repository root with Node.js 24.

    npm ci
    npm run type-check
    npm run build
    npm start

Put the server behind an HTTPS reverse proxy. Set PORT in the process environment if needed (default 3000). Preserve cookies and avoid shared caching of session responses. Static hosting cannot run the proxy.

## Verification

Check that / redirects to a supported locale and /en, /ar and /bn return HTTP 200 with translated headings. Arabic should display right to left. Check logs for authentication errors with a real test session. Verify row-level security before connecting any project containing customer data.

No database migrations are needed for the landing page. Review and test the included SQL separately on an isolated database before any approved production migration.
