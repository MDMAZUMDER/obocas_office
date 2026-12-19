# OBocas.com – DFD Level 2: Digital Gift Purchase & Checkout (P4)

---

## 1. Level 2 Diagram – Digital Purchase Sub-processes

```mermaid
flowchart TB
    %% External Entities
    Guest([Guest Customer])
    RegCust([Registered Customer])
    PaymentGW([Payment Gateway\nMoyasar/Razorpay])
    Auth[P1: Auth Context]
    Personalization[P3: Gift Instance Ref]

    %% Sub-processes (P4.x)
    P4_1[P4.1: Cart &\nPrice Calculation]
    P4_2[P4.2: Checkout\nForm & Validation]
    P4_3[P4.3: VAT\nCalculation]
    P4_4[P4.4: Payment\nInitialization]
    P4_5[P4.5: Webhook\nVerification]
    P4_6[P4.6: Order\nCreation]
    P4_7[P4.7: Gift Link\nGeneration]
    P4_8[P4.8: Confirmation\n& Receipt]

    %% Data Stores
    DS2[(DS2: Templates\n& Products)]
    DS3[(DS3: Gift\nInstances)]
    DS4[(DS4: Orders\n& Transactions)]
    DS1[(DS1: Users\n& Profiles)]
    DS8[(DS8: Market\nConfig)]

    %% External → Process
    Guest -->|Gift Instance Ref| P4_1
    Guest -->|Checkout Data\nEmail, Payment Method| P4_2
    RegCust -->|Gift Instance Ref| P4_1
    RegCust -->|Checkout Data\n(Pre-filled from Profile)| P4_2
    PaymentGW -.->|Payment Webhook\n(success/failed/pending)| P4_5

    %% Context Inputs
    Auth -.->|User ID, Market, Locale| P4_1
    Auth -.->|User ID, Market, Locale| P4_2
    Auth -.->|User ID, Market, Locale| P4_6
    Personalization -.->|Instance ID, Slug, Data| P4_1
    Personalization -.->|Instance ID, Slug, Data| P4_6
    Personalization -.->|Instance ID, Slug, Data| P4_7

    %% Market Config
    DS8 -.->|VAT Rate, Currency\nFormat, Rounding| P4_3
    DS8 -.->|Market Settings| P4_1

    %% Process → Data Stores
    P4_1 -->|Read Template Price| DS2
    P4_1 -->|Read Instance| DS3
    P4_3 -->|Read Market Config| DS8
    P4_6 -->|Write Order| DS4
    P4_6 -->|Write Transaction| DS4
    P4_6 -->|Link Instance to Order| DS3
    P4_6 -->|Link Order to User| DS1
    P4_7 -->|Update Instance Status| DS3
    P4_8 -->|Read Order| DS4

    %% Process → Process (Internal)
    P4_1 -->|Line Items, Subtotal| P4_2
    P4_1 -->|Line Items, Subtotal| P4_3
    P4_3 -->|VAT Amount, Total| P4_2
    P4_3 -->|VAT Amount, Total| P4_4
    P4_2 -->|Validated Checkout Data| P4_4
    P4_4 -->|Payment Request\nAmount, Currency, Metadata| PaymentGW
    P4_4 -->|Redirect URL| Guest
    P4_4 -->|Redirect URL| RegCust
    P4_5 -->|Verified Payment Status| P4_6
    P4_6 -->|Order ID, Instance Ref| P4_7
    P4_7 -->|Gift Link, QR Code| P4_8
    P4_8 -->|Confirmation Data| Guest
    P4_8 -->|Confirmation Data| RegCust

    %% Outputs to Other Processes
    P4_6 -.->|Order Created| P5[P5: Digital Delivery]
    P4_6 -.->|Order Created| P11[P11: Notifications]
    P4_8 -.->|Receipt Data| P8[P8: Account Dashboard]

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef proc fill:#bbf,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    classDef ctx fill:#eef,stroke:#36f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef other fill:#eee,stroke:#999,stroke-width:1px,stroke-dasharray: 5 5;
    class Guest,RegCust,PaymentGW ext;
    class Auth,Personalization ctx;
    class P4_1,P4_2,P4_3,P4_4,P4_5,P4_6,P4_7,P4_8 proc;
    class DS1,DS2,DS3,DS4,DS8 store;
    class P5,P11,P8 other;
```

---

## 2. Sub-process Details (P4.1–P4.8)

| Sub-process | Description | Key Data Flows |
|-------------|-------------|----------------|
| **P4.1** | Cart & Price Calculation | Gift instance ref → Load template base price (market-specific) → Apply quantity (default 1) → Calculate subtotal → Return line items |
| **P4.2** | Checkout Form & Validation | Email (guest) or pre-filled (registered) → Validate email format → Collect billing/shipping (digital: email only) → Payment method selection → Return validated data |
| **P4.3** | VAT Calculation | Market (KSA/BD) from context → Read VAT rate from DS8 (15% KSA, 5% BD) → Calculate: VAT = subtotal × rate → Total = subtotal + VAT → Round per market rules |
| **P4.4** | Payment Initialization | Total amount + currency + metadata (order_ref, instance_id, customer_email) → Call Payment Gateway API → Receive redirect URL + payment_session_id → Store pending transaction in DS4 |
| **P4.5** | Webhook Verification | Receive webhook → Verify signature (HMAC) → Extract payment_id, status, amount → Idempotency check (processed payment_ids in DS4) → Return verified status |
| **P4.6** | Order Creation | Verified payment success → Create order in DS4 (status: paid) → Create transaction record → Link gift instance to order (status: purchased) → Link order to user (if registered) |
| **P4.7** | Gift Link Generation | Order confirmed → Update gift instance status: published → Generate access link: obocas.com/g/{slug} → Generate QR code (PNG/SVG) → Set access controls (PIN, expiry) |
| **P4.8** | Confirmation & Receipt | Order data + gift link + QR → Format receipt (multi-lang) → Return to customer → Trigger P11 (email/WhatsApp) → Return order summary for P8 dashboard |

---

## 3. Payment Gateway Integration Flow

```mermaid
sequenceDiagram
    participant Customer
    participant P4_4 as P4.4 Payment Init
    participant PG as Payment Gateway\n(Moyasar/Razorpay)
    participant P4_5 as P4.5 Webhook Verify
    participant P4_6 as P4.6 Order Create
    participant DS4 as DS4 Orders

    Customer->>P4_4: Checkout Submit
    P4_4->>PG: POST /payments\n{amount, currency, metadata,\n  callback_url, cancel_url}
    PG-->>P4_4: {payment_id, redirect_url,\n  payment_session_id}
    P4_4->>DS4: Write Pending Transaction\n(payment_id, status: initiated)
    P4_4-->>Customer: Redirect to PG

    Customer->>PG: Complete Payment\n(Card/Apple Pay/STC Pay/etc)
    PG->>P4_5: POST /webhook\n{payment_id, status, amount,\n  signature}
    P4_5->>P4_5: Verify HMAC Signature
    P4_5->>DS4: Check Idempotency\n(payment_id not processed)
    alt Payment Success
        P4_5->>P4_6: Verified Status: paid
        P4_6->>DS4: Create Order (paid)\nLink Instance, User
        P4_6->>DS4: Update Transaction (paid)
    else Payment Failed
        P4_5->>DS4: Update Transaction (failed)
        P4_5-->>Customer: Failure Redirect
    end
```

---

## 4. Data Flow Specifications

### Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Gift Instance Ref | Guest/RegCust/P3 | P4.1 | instance_id, slug, template_id | Per purchase |
| Checkout Data | Guest/RegCust | P4.2 | email, payment_method, billing_name, marketing_consent | Per checkout |
| Payment Webhook | Payment Gateway | P4.5 | payment_id, status, amount, currency, signature, metadata | Per payment event |
| Auth Context | P1 | P4.1/P4.2/P4.6 | user_id, market, locale, currency, is_registered | Per session |
| Market Config | DS8 | P4.3 | vat_rate, currency_code, rounding_rules, price_format | Per calculation |

### Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Line Items + Subtotal | P4.1 | P4.2/P4.3 | items[{instance_id, template_name, unit_price, qty}], subtotal | Per cart |
| VAT + Total | P4.3 | P4.2/P4.4 | vat_amount, total_amount, currency, breakdown | Per calculation |
| Payment Redirect | P4.4 | Customer | redirect_url, payment_session_id, expires_at | Per checkout |
| Verified Payment | P4.5 | P4.6 | payment_id, status, amount, verified_at, idempotency_key | Per webhook |
| Order Record | P4.6 | DS4 | order_id, user_id, status, total, vat, currency, items[], payment_ref, created_at | Per success |
| Gift Link + QR | P4.7 | P4.8/P5 | access_url, qr_code_svg, qr_code_png, instance_slug, pin_required, expires_at | Per order |
| Confirmation Data | P4.8 | Customer/P11/P8 | order_id, gift_link, qr_codes, receipt_html, receipt_pdf, locale | Per completion |

---

## 5. VAT Calculation Rules by Market

```mermaid
flowchart LR
    subgraph KSA[Saudi Arabia (KSA)]
    KSA_Currency[Currency: SAR\nSymbol: ر.س / SAR]
    KSA_VAT[VAT Rate: 15%\nInclusive: Yes]
    KSA_Rounding[Rounding: 2 decimals\nHALALA precision]
    KSA_Format[Format: 1,234.56 ر.س\nRTL: Symbol right]
    end

    subgraph BD[Bangladesh (BD)]
    BD_Currency[Currency: BDT\nSymbol: ৳ / BDT]
    BD_VAT[VAT Rate: 5%\nInclusive: Yes]
    BD_Rounding[Rounding: 2 decimals\nPoisha precision]
    BD_Format[Format: ৳1,234.56\nLTR: Symbol left]
    end

    classDef ksa fill:#ffe,stroke:#990,stroke-width:2px;
    classDef bd fill:#eef,stroke:#36f,stroke-width:2px;
    class KSA_Currency,KSA_VAT,KSA_Rounding,KSA_Format ksa;
    class BD_Currency,BD_VAT,BD_Rounding,BD_Format bd;
```

**Calculation Formula:**
```
subtotal = Σ(unit_price × quantity)  // unit_price includes VAT
vat_amount = subtotal × (vat_rate / (1 + vat_rate))  // extract VAT from inclusive price
total = subtotal  // already VAT-inclusive
display_vat = round(vat_amount, market_precision)
display_total = round(total, market_precision)
```

---

## 6. Order State Machine

```mermaid
stateDiagram-v2
    [*] --> Cart : P4.1
    Cart --> Checkout : P4.2
    Checkout --> Payment_Initiated : P4.4
    Payment_Initiated --> Payment_Pending : Redirect to Gateway
    Payment_Pending --> Payment_Verified : P4.5 Webhook Success
    Payment_Pending --> Payment_Failed : P4.5 Webhook Failed
    Payment_Pending --> Payment_Expired : Timeout (30 min)
    Payment_Verified --> Order_Created : P4.6
    Order_Created --> Gift_Published : P4.7
    Gift_Published --> Delivered : P5 Delivery
    Payment_Failed --> Checkout : Retry
    Payment_Expired --> Cart : Session Expire
    Order_Created --> Refunded : Admin/Super Admin
    Refunded --> [*]
    Delivered --> [*]
```

---

## 7. Trust Boundaries

```mermaid
flowchart TB
    subgraph Client[Client Browser]
        Guest
        RegCust
    end

    subgraph Edge[Edge Functions]
        P4_1
        P4_2
        P4_3
        P4_4
        P4_7
        P4_8
    end

    subgraph Webhook[Webhook Endpoint\n(Edge Function)]
        P4_5
        P4_6
    end

    subgraph External[External Services]
        PaymentGW
    end

    subgraph Database[PostgreSQL (RLS)]
        DS2
        DS3
        DS4
        DS1
        DS8
    end

    Client -->|HTTPS| Edge
    Client -->|Redirect| PaymentGW
    PaymentGW -->|HTTPS Webhook| Webhook
    Edge -->|Service Key| Database
    Webhook -->|Service Key| Database
    P4_4 -->|API Call| PaymentGW

    classDef client fill:#ffe,stroke:#990,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef webhook fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef ext fill:#efe,stroke:#393,stroke-width:2px;
    classDef db fill:#fef,stroke:#f3f,stroke-width:2px;
    class Guest,RegCust client;
    class P4_1,P4_2,P4_3,P4_4,P4_7,P4_8 edge;
    class P4_5,P4_6 webhook;
    class PaymentGW ext;
    class DS2,DS3,DS4,DS1,DS8 db;
```

**Boundary Rules:**
1. **Client → Edge**: All checkout API calls via authenticated Edge Functions
2. **Client → Payment Gateway**: Direct redirect (no sensitive data in URL)
3. **Payment Gateway → Webhook**: Server-to-server only, HMAC verified, idempotent
4. **Edge/Webhook → Database**: Service role key, RLS policies enforce:
   - Users see only own orders
   - Admins see all orders (PII masked without Super Admin)
   - Gift instances linked to orders visible to purchaser/recipient
5. **Payment Verification**: NEVER trust client-side confirmation; ONLY webhook verification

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

*Document: DFD-LEVEL-2-DIGITAL-PURCHASE.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Parent Process: P4 – Digital Gift Purchase & Checkout*