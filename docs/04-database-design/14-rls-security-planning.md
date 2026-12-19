# OBocas.com – RLS & Security Planning

---

## 1. Row Level Security (RLS) Strategy
Every table in the `public` schema will have RLS enabled. Access is governed by the user's role and ownership.

### Profiles Table
- **SELECT:** Authenticated user can read their own profile. Admins can read all.
- **UPDATE:** Authenticated user can update their own profile fields.

### Digital Gift Templates
- **SELECT:** Public (Guest/Customer) can read `is_active = true` templates.
- **INSERT/UPDATE/DELETE:** Restricted to `super_admin` or `market_admin`.

### Gift Instances
- **SELECT (Buyer):** `auth.uid() == buyer_id`.
- **SELECT (Recipient):** Allow access if `access_slug` matches (Public read).
- **INSERT:** Any authenticated user or anonymous session (for guest checkout).
- **UPDATE:** Only `buyer_id` and only if `status = 'draft'`.

### Orders & Items
- **SELECT:** `auth.uid() == buyer_id`.
- **INSERT:** Authenticated user or guest session.
- **UPDATE:** Restricted to Service Role (Edge Functions) only for status changes.

---

## 2. API & Edge Function Security
- **Payment Verification:** Webhook endpoints use HMAC validation. The database status is updated via `service_role` key to bypass RLS.
- **Media Storage:** Supabase Storage buckets are private. Signed URLs are generated only when a valid `access_slug` or `buyer_id` is verified.

---

## 3. High-Risk Tables (Service Role Only)
The following tables should have **NO** public or authenticated update permissions. Changes are only permitted via trusted backend logic:
1. `payment_transactions`
2. `order_items` (Post-purchase)
3. `countries` & `languages`
