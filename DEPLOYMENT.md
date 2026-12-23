# Production deployment

For Cloudflare Workers + D1 and private Supabase Storage, follow the [বাংলা guide](docs/cloudflare-supabase-bn.md). The following describes the original R2 deployment.

Use Node 24. Run `npm ci`, `npm run type-check`, `npm test` and `npm run build`. Install Chromium and WebKit with `npx playwright install --with-deps chromium webkit` and run `npm run test:mobile` against the compiled output.

Deploy the bundled Worker from `dist/server/index.js` with the database, bucket and support settings described in [README](README.md). Retain existing bindings on upgrades so that shared gifts remain accessible. Back up data before applying any pending migrations. The Supabase files are historical.

Use `npm start` only for local testing. It stores gifts in memory.
