# Abuse controls

worker/limits.mjs uses the Cloudflare-supplied CF-Connecting-IP, never X-Forwarded-For. Only deploy behind an edge which overwrites the trusted header. The address is hashed with a server secret. The database keeps the scope, digest, count and expiry. Expired rows become inactive immediately. Sampled cleanup removes old records in batches. Without trusted address metadata only a shared in-memory burst ceiling and authenticated account limits apply.

| Scope | Allowed | Window | Excess requests before a 15-minute ban |
|---|---:|---:|---:|
| Google sign-in per IP | 10 | 5 min | 5 |
| Failed admin keys per account | 5 | 5 min | 3 |
| Gift publishing per account | 6 | 1 min | 4 |
| Gift writes per IP | 12 | 1 min | 5 |
| Gift retrieval per IP | 120 | 1 min | 20 |
| Checkout starts or claims per account, separate | 8 | 5 min | 4 |
| Checkout polling per account | 30 | 1 min | 10 |
| Payment API per IP | 90 | 1 min | 15 |
| Wallet receiver per IP | 240 | 1 min | 30 |

Each window begins on its first request. The server responds with HTTP 429 and Retry-After in seconds. Bans expire without operator action. No permanent block or global ban is imposed on a shared connection. The receiver uses two calls per matching notification. Staff failures are shared across inbox and admin settings. Regular reads and writes have separate quotas. The site returns private, non-cacheable API responses and restricts framing.

This application-level layer consumes D1 capacity. Configure edge DDoS controls and monitor traffic and D1 quotas before scaling. Multi-IP abuse, compromised devices, offline PIN guessing and fraudulent wallet notifications need additional controls. Never load-test a production checkout.
