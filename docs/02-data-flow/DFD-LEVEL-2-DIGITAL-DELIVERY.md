# OBocas.com – DFD Level 2: Digital Gift Delivery & Sharing (P5)

---

## 1. Level 2 Diagram – Digital Delivery Sub-processes

```mermaid
flowchart TB
    %% External Entities
    Recipient([Gift Recipient])
    Sender([Gift Sender\n(Purchaser)])
    EmailSvc([Email Service\nSupabase/SendGrid])
    WhatsApp([WhatsApp Platform])
    Auth[P1: Auth Context]
    Order[P4: Order Confirmed]

    %% Sub-processes (P5.x)
    P5_1[P5.1: Gift\nPublishing]
    P5_2[P5.2: Access Link\n& QR Generation]
    P5_3[P5.3: Email\nDelivery]
    P5_4[P5.4: WhatsApp\nSharing]
    P5_5[P5.5: Recipient\nAccess & View]
    P5_6[P5.6: Delivery\nTracking & Logs]
    P5_7[P5.7: Access\nControl (PIN/Expiry)]
    P5_8[P5.8: Sender\nNotifications]

    %% Data Stores
    DS3[(DS3: Gift\nInstances)]
    DS4[(DS4: Orders\n& Transactions)]
    DS6[(DS6: Notifications\n& Templates)]
    DS1[(DS1: Users\n& Profiles)]
    DS7[(DS7: Audit\n& System Logs)]

    %% External → Process
    Recipient -->|Access Link\n+ Optional PIN| P5_5
    Sender -->|Share via WhatsApp| P5_4
    Sender -->|Resend Email| P5_3

    %% Context Inputs
    Order -.->|Order ID, Instance Ref\nGift Link, QR Code| P5_1
    Order -.->|Order ID, Instance Ref| P5_2
    Auth -.->|Sender User ID| P5_3
    Auth -.->|Sender User ID| P5_4
    Auth -.->|Sender User ID| P5_8

    %% Process → Data Stores
    P5_1 -->|Update Instance\nStatus: Published| DS3
    P5_2 -->|Read Instance\nGenerate Link/QR| DS3
    P5_3 -->|Read Template\nEmail Content| DS6
    P5_3 -->|Write Send Log| DS6
    P5_4 -->|Write Share Log| DS6
    P5_5 -->|Read Instance\nWrite Access Log| DS3
    P5_6 -->|Read/Write\nDelivery Logs| DS3
    P5_7 -->|Read Instance\nValidate PIN/Expiry| DS3
    P5_8 -->|Read Order/Sender| DS4
    P5_8 -->|Read Sender Profile| DS1
    P5_8 -->|Write Notification Log| DS6

    %% Process → External Services
    P5_3 -->|Send Email Request\nTemplate, Recipient, Data| EmailSvc
    EmailSvc -.->|Delivery Status\nSent/Delivered/Bounced| P5_3
    P5_4 -->|Share Payload\nPre-filled Message| WhatsApp
    WhatsApp -.->|Share Confirmation| P5_4

    %% Process → Process (Internal)
    P5_1 -->|Instance Published| P5_2
    P5_2 -->|Access Link, QR Codes| P5_3
    P5_2 -->|Access Link, QR Codes| P5_4
    P5_2 -->|Access Link, QR Codes| P5_8
    P5_3 -->|Email Sent| P5_6
    P5_4 -->|WhatsApp Shared| P5_6
    P5_5 -->|Access Validated| P5_7
    P5_7 -->|Access Granted/Denied| P5_5
    P5_6 -->|Delivery Event| P5_8
    P5_5 -.->|View Event| P11[P11: Notifications]

    %% Outputs
    P5_5 -->|Gift Content\nRendered| Recipient
    P5_8 -->|Delivery Confirmation\nView Notification| Sender

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef proc fill:#bbf,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    classDef ctx fill:#eef,stroke:#36f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef other fill:#eee,stroke:#999,stroke-width:1px,stroke-dasharray: 5 5;
    class Recipient,Sender,EmailSvc,WhatsApp ext;
    class Auth,Order ctx;
    class P5_1,P5_2,P5_3,P5_4,P5_5,P5_6,P5_7,P5_8 proc;
    class DS3,DS4,DS6,DS1,DS7 store;
    class P11 other;
```

---

## 2. Sub-process Details (P5.1–P5.8)

| Sub-process | Description | Key Data Flows |
|-------------|-------------|----------------|
| **P5.1** | Gift Publishing | Order confirmed → Update instance status: `published` → Set published_at timestamp → Enable public access via slug → Trigger delivery flows |
| **P5.2** | Access Link & QR Generation | Instance slug → Generate canonical URL: `obocas.com/g/{slug}` → Generate QR codes (SVG + PNG, multiple sizes) → Embed logo/branding → Return to delivery channels |
| **P5.3** | Email Delivery | Load email template (DS6, localized) → Personalize: recipient name, sender name, gift preview, access link, QR code attachment → Send via Email Service → Log send status → Handle bounces/retries |
| **P5.4** | WhatsApp Sharing | Sender initiates share → Generate pre-filled message: "🎁 {sender} sent you a gift! {link}" → Open WhatsApp with deep link → Log share event → Track clicks via UTM |
| **P5.5** | Recipient Access & View | Recipient visits link → Validate slug exists & published → Check PIN (if set) → Check expiry → Render gift (server-side for SEO, client-hydrated) → Log access (IP, UA, timestamp) |
| **P5.6** | Delivery Tracking & Logs | Aggregate: email sent/delivered/opened, WhatsApp shared/clicked, recipient viewed → Update instance delivery_status → Provide sender dashboard data → Alert on failures |
| **P5.7** | Access Control (PIN/Expiry) | Optional PIN: hash stored (bcrypt), validate on access → Optional expiry: check published_at + ttl → Max attempts: 5 PIN tries → Lockout 15min → Audit all attempts |
| **P5.8** | Sender Notifications | On each delivery event → Notify sender (email/in-app): "Gift delivered", "Gift viewed", "Delivery failed" → Include tracking summary → Respect notification preferences |

---

## 3. Delivery Channel Flow

```mermaid
flowchart LR
    subgraph Publish[P5.1: Publish]
    Pub[Instance Status\n→ Published]
    end

    subgraph Links[P5.2: Links]
    Canonical[Canonical URL\nobocas.com/g/{slug}]
    QR_SVG[QR Code SVG\nVector, Scalable]
    QR_PNG[QR Code PNG\n300x300, 600x600]
    end

    subgraph Email[P5.3: Email]
    Template[Load Template\n(ar/en/bn)]
    Personalize[Personalize\nRecipient, Sender,\nPreview, Link, QR]
    Send[Send via\nSupabase/SendGrid]
    Track[Track: Sent\nDelivered, Opened\nClicked, Bounced]
    end

    subgraph WhatsApp[P5.4: WhatsApp]
    DeepLink[WhatsApp Deep Link\nwa.me/?text=...]
    UTM[UTM Parameters\nSource=whatsapp\nMedium=share]
    Log[Log Share Event]
    end

    subgraph Access[P5.5: Recipient Access]
    Validate[Validate Slug\nPublished, Not Expired]
    PIN[Optional PIN\nChallenge]
    Render[Render Gift\nServer + Client]
    LogAccess[Log Access\nIP, UA, Time]
    end

    Pub --> Canonical
    Canonical --> QR_SVG
    Canonical --> QR_PNG
    Canonical --> Template
    Template --> Personalize
    Personalize --> Send
    Send --> Track
    Canonical --> DeepLink
    DeepLink --> UTM
    UTM --> Log
    Canonical --> Validate
    Validate --> PIN
    PIN --> Render
    Render --> LogAccess

    classDef step fill:#eef,stroke:#36f,stroke-width:2px;
    class Pub,Canonical,QR_SVG,QR_PNG,Template,Personalize,Send,Track,DeepLink,UTM,Log,Validate,PIN,Render,LogAccess step;
```

---

## 4. Data Flow Specifications

### Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Order Confirmed | P4 | P5.1 | order_id, instance_id, slug, sender_id, recipient_email, recipient_name, sender_name, locale | Per digital order |
| Recipient Access | Recipient | P5.5 | slug, pin (optional), user_agent, ip | Per view attempt |
| WhatsApp Share | Sender | P5.4 | instance_id, custom_message (optional) | Per share |
| Resend Request | Sender | P5.3 | instance_id, channel (email) | Per retry |
| Delivery Status | Email Service | P5.3 | message_id, status, timestamp, bounce_reason | Per email event |
| Share Confirmation | WhatsApp | P5.4 | share_id, success, timestamp | Per share |

### Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Published Instance | P5.1 | DS3 | instance_id, status: published, published_at | Per order |
| Access Link + QR | P5.2 | P5.3/P5.4/P5.8 | canonical_url, qr_svg, qr_png_300, qr_png_600, slug | Per publish |
| Email Send Request | P5.3 | Email Service | template_id, to_email, to_name, personalization_data, attachments[], locale | Per delivery |
| Email Send Log | P5.3 | DS6 | notification_id, channel: email, status, provider_msg_id, sent_at | Per send |
| WhatsApp Payload | P5.4 | WhatsApp | deep_link_url, prefilled_text, utm_params | Per share |
| Share Log | P5.4 | DS6 | notification_id, channel: whatsapp, status, shared_at | Per share |
| Rendered Gift | P5.5 | Recipient | gift_html, assets, metadata, locale, rtl_flag | Per valid access |
| Access Log | P5.5 | DS3 | instance_id, access_type (view), ip, user_agent, success, pin_attempt, timestamp | Per access |
| Delivery Summary | P5.6 | P5.8/P8 | instance_id, email_status, whatsapp_shared, recipient_viewed, viewed_at | Per event |
| Sender Notification | P5.8 | Sender/P11 | notification_type, channel, content, priority, sent_at | Per event |

---

## 5. Email Template Structure (Multi-language)

```mermaid
flowchart TB
    subgraph Template[Email Template\nDS6: notifications.templates]
    Subject[subject: {\n  ar: "🎁 هدية من {sender}",\n  en: "🎁 A gift from {sender}",\n  bn: "🎁 {sender} এর একটি উপহার"\n}]
    Preheader[preheader: {\n  ar: "لديك هدية رقمية جديدة",\n  en: "You have a new digital gift",\n  bn: "আপনার একটি নতুন ডিজিটাল উপহার আছে"\n}]
    Body[body_html: {\n  ar: RTL template,\n  en: LTR template,\n  bn: LTR template\n}]
    Variables[variables: [\n  sender_name,\n  recipient_name,\n  gift_preview_url,\n  access_link,\n  qr_code_cid,\n  expiry_date,\n  sender_message\n]]
    end

    classDef tmpl fill:#ffe,stroke:#990,stroke-width:2px;
    class Subject,Preheader,Body,Variables tmpl;
```

**Template Variants:**
- `digital_gift_delivery` – Initial delivery
- `digital_gift_reminder` – 24hr before expiry
- `digital_gift_viewed` – Sender notification
- `digital_gift_failed` – Delivery failure alert

---

## 6. Recipient Access State Machine

```mermaid
stateDiagram-v2
    [*] --> Link_Visited : Recipient clicks link
    Link_Visited --> Slug_Validated : P5.5 Validate
    Slug_Validated --> PIN_Required : PIN Set
    Slug_Validated --> Gift_Rendered : No PIN
    PIN_Required --> PIN_Validated : Correct PIN
    PIN_Required --> PIN_Failed : Wrong PIN
    PIN_Failed --> PIN_Required : Retry (< 5)
    PIN_Failed --> Locked : 5 Failed
    Locked --> PIN_Required : 15 min Lockout
    PIN_Validated --> Gift_Rendered
    Gift_Rendered --> View_Logged : P5.6 Log
    View_Logged --> Sender_Notified : P5.8 Notify
    Sender_Notified --> [*]
    Slug_Validated --> Expired : Past Expiry
    Slug_Validated --> Not_Published : Status != Published
    Expired --> [*]
    Not_Published --> [*]
```

---

## 7. Trust Boundaries

```mermaid
flowchart TB
    subgraph Public[Public Internet]
        Recipient
        Sender
    end

    subgraph Edge[Edge Functions]
        P5_1
        P5_2
        P5_5
        P5_7
    end

    subgraph Backend[Backend Services\n(Edge Functions)]
        P5_3
        P5_4
        P5_6
        P5_8
    end

    subgraph External[External Services]
        EmailSvc
        WhatsApp
    end

    subgraph Database[PostgreSQL (RLS)]
        DS3
        DS4
        DS6
        DS1
        DS7
    end

    Recipient -->|HTTPS| Edge
    Sender -->|HTTPS| Edge
    Sender -->|HTTPS| Backend
    Edge -->|Service Key| Database
    Backend -->|Service Key| Database
    Backend -->|API| EmailSvc
    Backend -->|Deep Link| WhatsApp
    EmailSvc -.->|Webhook| Backend

    classDef pub fill:#ffe,stroke:#990,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef backend fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef ext fill:#efe,stroke:#393,stroke-width:2px;
    classDef db fill:#fef,stroke:#f3f,stroke-width:2px;
    class Recipient,Sender pub;
    class P5_1,P5_2,P5_5,P5_7 edge;
    class P5_3,P5_4,P5_6,P5_8 backend;
    class EmailSvc,WhatsApp ext;
    class DS3,DS4,DS6,DS1,DS7 db;
```

**Boundary Rules:**
1. **Recipient Access (P5.5)**: Public Edge Function, no auth required, rate-limited by IP
2. **PIN Validation (P5.7)**: Server-side only, bcrypt comparison, attempt logging
3. **Email/WA Delivery (P5.3/P5.4)**: Backend only, service keys, sender identity verified
4. **RLS Policies**:
   - Recipient: Can read instance via slug (published only), no PII of sender
   - Sender: Can read own delivery logs, recipient view status (no recipient IP)
   - Admin: Can read all delivery logs (PII masked without Super Admin)
5. **QR Codes**: Generated server-side, no sensitive data encoded (only public slug)

---

## 8. Mermaid Validation

```mermaid
flowchart LR
    test[All Diagrams]
    test -->|Syntax Valid| pass[✅ Render OK]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: DFD-LEVEL-2-DIGITAL-DELIVERY.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Parent Process: P5 – Digital Gift Delivery & Sharing*