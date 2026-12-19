# OBocas.com – Data Lifecycle & Retention

---

## 1. Data Retention Rules
- **Drafts:** `gift_instances` with `status = 'draft'` are deleted after 30 days of inactivity.
- **Abandoned Orders:** `orders` with `status = 'pending'` are archived/deleted after 7 days if not updated.
- **Published Gifts:** Retained indefinitely to ensure recipients can access their gifts (unless legally requested otherwise).
- **Payment Logs:** `payment_transactions` retained for 7 years for financial auditing (KSA/BD requirements).

---

## 2. Archival Strategy
- Use a `deleted_at` timestamp for soft deletes in `profiles` and `orders`.
- Use a periodic Supabase Cron job (`pg_cron`) to move expired drafts/abandoned orders to an archive table or remove them entirely to manage storage costs.

---

## 3. Data Privacy
- Personal identifiers (full name, phone, email) must be encrypted at rest if they contain sensitive PII.
- Follow GDPR/NDMO (Saudi) and BD data localization compliance by ensuring KSA data residency is handled via Supabase region selection.
