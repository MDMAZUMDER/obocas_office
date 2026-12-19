# OBocas.com – Email & Digital Delivery Architecture

## 1. Overview

Digital gifts are delivered via **email** and **WhatsApp**. Delivery is triggered server-side (Edge Function) after a gift is published (payment verified). No physical delivery, shipping, or courier is involved.

## 2. Delivery Channels (verified)

| Channel | Purpose | Verified? |
|---------|---------|-----------|
| Email | Gift link + QR code sent to recipient email | Verified (Stage 4/7, DFD delivery) |
| WhatsApp | Gift link + QR code sent to recipient phone | Verified as channel (Stage 4/7, DEC-007) |
| Manual share | Sender copies link to share via any channel | Verified (gift viewer is public bearer link) |

**WhatsApp provider:** UltraMsg / Twilio mentioned in DEC-007 but **not confirmed**. Provider is **unverified**.

**Email provider:** Supabase Email / SendGrid mentioned in DFD overview but **not confirmed**. Provider is **unverified**.

## 3. Delivery Flow (architecture)

```mermaid
sequenceDiagram
    participant EF as Edge Function `send-delivery`
    participant DB as PostgreSQL + RLS
    participant QR as QR Generator (server-side)
    participant EM as Email Service
    participant WA as WhatsApp Service
    participant R as Recipient

    autonumber

    DB->>EF: Trigger (gift published, order paid)
    EF->>EF: Generate access link: obocas.com/g/{slug}
    EF->>QR: Generate QR code (slug URL image, no sensitive data)
    QR-->>EF: QR image
    EF->>EM: Send link + QR to recipient_email
    EF->>WA: Send link + QR to recipient_phone
    EF->>DB: INSERT gift_delivery_schedules (channel, scheduled_at, status)

    alt Email channel
        EM-->>R: Receive email with link + QR
    else WhatsApp channel
        WA-->>R: Receive WhatsApp message with link + QR
    end

    R->>R: Click link or scan QR → obocas.com/g/{slug}
    R->>DB: GET /g/{slug} (public bearer link)
    DB->>DB: Lookup access_slug_hash + status='published'
    alt Found & published
        DB-->>R: Render gift viewer
        DB->>DB: INSERT gift_access_logs (view)
    else Not found / draft / expired
        DB-->>R: 404
    end

    note over R, DB: Bearer link — no login required.\nRecipient identity verification is an open decision.\nLink possession = access.
```

### Text flow (summary)

Payment verified → `send-delivery` triggered → Generate access link + QR code → Email + WhatsApp delivery → Insert delivery schedule → Recipient opens link (bearer, public) → Gift viewer rendered + access log recorded

## 4. Gift Delivery Schedules (from Stage 4 schema)

| Field | Purpose |
|-------|---------|
| `recipient_email` | Email address for delivery |
| `recipient_phone` | Phone number for WhatsApp delivery |
| `delivery_channel` | email / sms / whatsapp / manual_share |
| `scheduled_at` | When delivery should occur |
| `sent_at` | When delivery was actually sent |
| `status` | Delivery status (pending/sent/failed) |

## 5. Email Template Structure (multi-language)

| Field | Content |
|-------|---------|
| Subject | Translated per language (ar/en/bn) |
| Body | Gift message from sender, gift preview |
| Access Link | `obocas.com/g/{slug}` (bearer link) |
| QR Code | Image of access link URL (no sensitive data) |
| Branding | OBocas premium design |

Templates stored per language; selected based on recipient/language preference. Language is independent of market/currency.

## 6. QR Code (verified)

- QR encodes the access slug URL: `obocas.com/g/{slug}`
- Generated **server-side** (Edge Function)
- **No sensitive data encoded** in QR
- **No separate QR table** (QR is a visual of the URL)
- Displayed in email and on gift viewer page

## 7. Recipient Access State Machine (verified)

```
gift_view (public link)
      │
      ▼
[slug hash lookup] → gift_instance?
      │
      ├─► Not found / not published → 404
      └─► Found + published → render gift viewer
            │
            ├─► Record gift_access_logs (view)
            └─► [Optional PIN challenge — open decision, see 14-open-decisions.md]
```

**Bearer-link limitation:** Anyone with the link can view the gift. No authentication required by design. Recipient identity verification (OTP, login, PIN) is an **open decision requiring owner approval** — not assumed by default.

## 8. Verification Status

| Decision | Status |
|----------|--------|
| Email + WhatsApp delivery channels | Verified (Stage 4/7) |
| Delivery triggered after webhook verification | Verified (DFD delivery) |
| QR = slug URL visual, server-side, no sensitive data | Verified (Stage 4/7) |
| No separate QR table | Verified (Stage 4/7) |
| Bearer link public access | Verified (Stage 4/7) |
| Email provider (SendGrid vs Supabase Email) | **Unverified** |
| WhatsApp provider (UltraMsg vs Twilio) | **Unverified** |
| Optional recipient PIN / identity verification | **Unverified** (open decision) |

---

*Document: 06-email-delivery-architecture.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*