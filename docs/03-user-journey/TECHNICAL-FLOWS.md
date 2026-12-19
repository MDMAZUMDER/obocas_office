# OBocas.com – Technical Flows

---

## 1. Technical Flow Structure Template

Every major journey follows this technical pattern:

1. **User Action:** (e.g., Submit Order)
2. **Frontend Event:** (e.g., `onSubmit`)
3. **Input Validation:** (Frontend Schema - Zod)
4. **Backend Request:** (Edge Function POST)
5. **Auth Check:** (JWT Validation)
6. **Authorization Check:** (Row Level Security Policy Check)
7. **Business Logic:** (VAT calc, Inventory check)
8. **Supabase Interaction:** (DB/Storage)
9. **External Service Interaction:** (Payment/Shipping API)
10. **Response:** (JSON success/error)
11. **UI State Update:** (Success message/Redirect)
12. **Error Handling:** (Structured JSON error code)

---

## 2. Technical Flows Table

| Flow | Logic |
|------|-------|
| [[PAYMENT-FLOW.md]] | Webhook + Idempotency |
| [[DIGITAL-DELIVERY-FLOW.md]] | Queue + Access Control |
| [[SCHEDULED-DELIVERY-FLOW.md]] | Cron + State machine |
