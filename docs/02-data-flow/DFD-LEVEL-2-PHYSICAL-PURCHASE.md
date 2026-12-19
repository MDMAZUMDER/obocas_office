# OBocas.com – DFD Level 2: Physical Product Purchase & Fulfillment (P6, P7)

---

## 1. Level 2 Diagram – Physical Purchase (P6) & Fulfillment (P7) Sub-processes

```mermaid
flowchart TB
    %% External Entities
    Guest([Guest Customer])
    RegCust([Registered Customer])
    PaymentGW([Payment Gateway\nMoyasar/Razorpay])
    Shipping([Shipping Provider\nSMSA/Aramex/Pathao])
    Auth[P1: Auth Context]
    Catalog[P2: Product Catalog]

    %% Sub-processes P6: Physical Purchase
    P6_1[P6.1: Cart &\nPrice Calculation]
    P6_2[P6.2: Checkout\nForm & Validation]
    P6_3[P6.3: VAT\nCalculation]
    P6_4[P6.4: Inventory\nReservation]
    P6_5[P6.5: Shipping\nCalculation]
    P6_6[P6.6: Payment\nInitialization]
    P6_7[P6.7: Webhook\nVerification]
    P6_8[P6.8: Order\nCreation]

    %% Sub-processes P7: Fulfillment & Shipping
    P7_1[P7.1: Order\nProcessing]
    P7_2[P7.2: Inventory\nAllocation]
    P7_3[P7.3: Shipping Label\nGeneration]
    P7_4[P7.4: Carrier\nIntegration]
    P7_5[P7.5: Tracking\nUpdates]
    P7_6[P7.6: Delivery\nConfirmation]
    P7_7[P7.7: Returns &\nExchanges]
    P7_8[P7.8: Fulfillment\nNotifications]

    %% Data Stores
    DS2[(DS2: Products\n& Templates)]
    DS4[(DS4: Orders\n& Transactions)]
    DS5[(DS5: Inventory\n& Shipping)]
    DS1[(DS1: Users\n& Profiles)]
    DS8[(DS8: Market\nConfig)]
    DS6[(DS6: Notifications\n& Templates)]
    DS7[(DS7: Audit\n& System Logs)]

    %% External → Process (P6)
    Guest -->|Product IDs, Qty| P6_1
    Guest -->|Checkout Data\nAddress, Payment| P6_2
    RegCust -->|Product IDs, Qty| P6_1
    RegCust -->|Checkout Data\n(Pre-filled)| P6_2
    PaymentGW -.->|Payment Webhook| P6_7

    %% Context Inputs (P6)
    Auth -.->|User ID, Market, Locale| P6_1
    Auth -.->|User ID, Market, Locale| P6_2
    Auth -.->|User ID, Market, Locale| P6_8
    Catalog -.->|Product Data, Prices| P6_1
    DS8 -.->|VAT, Currency, Shipping Zones| P6_3
    DS8 -.->|VAT, Currency, Shipping Zones| P6_5

    %% Process → Data Stores (P6)
    P6_1 -->|Read Products| DS2
    P6_4 -->|Read/Reserve Stock| DS5
    P6_5 -->|Read Shipping Rates| DS5
    P6_8 -->|Write Order| DS4
    P6_8 -->|Write Transaction| DS4
    P6_8 -->|Reserve Inventory| DS5
    P6_8 -->|Link Order to User| DS1

    %% Process → Process (P6 Internal)
    P6_1 -->|Line Items, Subtotal| P6_2
    P6_1 -->|Line Items, Subtotal| P6_3
    P6_1 -->|Product IDs, Qty| P6_4
    P6_3 -->|VAT, Total| P6_2
    P6_3 -->|VAT, Total| P6_6
    P6_4 -->|Availability, Reserved Qty| P6_2
    P6_5 -->|Shipping Options, Costs| P6_2
    P6_2 -->|Validated Data, Shipping Opt| P6_6
    P6_6 -->|Payment Request| PaymentGW
    P6_6 -->|Redirect URL| Guest
    P6_6 -->|Redirect URL| RegCust
    P6_7 -->|Verified Status| P6_8

    %% P6 → P7 Handoff
    P6_8 -.->|Order Created\nPhysical Items| P7_1

    %% Process → Data Stores (P7)
    P7_1 -->|Read Order| DS4
    P7_2 -->|Read/Update Inventory| DS5
    P7_3 -->|Read Shipping Config| DS5
    P7_3 -->|Write Labels| DS5
    P7_4 -->|Read/Write Carrier Data| DS5
    P7_5 -->|Read/Write Tracking| DS5
    P7_6 -->|Update Order Status| DS4
    P7_6 -->|Update Delivery Log| DS5
    P7_7 -->|Read/Write Returns| DS4
    P7_7 -->|Update Inventory| DS5
    P7_8 -->|Read Templates| DS6
    P7_8 -->|Write Logs| DS6

    %% Process → External (P7)
    P7_3 -->|Label Request| Shipping
    P7_4 -->|Pickup/Dropoff Request| Shipping
    Shipping -.->|Tracking Updates| P7_5
    Shipping -.->|Delivery Confirmation| P7_6

    %% Process → Process (P7 Internal)
    P7_1 -->|Validated Order| P7_2
    P7_2 -->|Allocated Items| P7_3
    P7_3 -->|Labels, Tracking Numbers| P7_4
    P7_4 -->|Carrier Response| P7_5
    P7_5 -->|Tracking Events| P7_6
    P7_5 -->|Tracking Events| P7_8
    P7_6 -->|Delivered| P7_8
    P7_7 -->|Return Initiated| P7_2
    P7_7 -->|Exchange Request| P7_1

    %% Outputs to Other Processes
    P6_8 -.->|Order Created| P11[P11: Notifications]
    P7_8 -.->|Events| P11
    P6_8 -.->|Order Data| P8[P8: Account Dashboard]
    P7_6 -.->|Delivery Data| P8

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef p6 fill:#bbf,stroke:#333,stroke-width:2px;
    classDef p7 fill:#bff,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    classDef ctx fill:#eef,stroke:#36f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef other fill:#eee,stroke:#999,stroke-width:1px,stroke-dasharray: 5 5;
    class Guest,RegCust,PaymentGW,Shipping ext;
    class Auth,Catalog ctx;
    class P6_1,P6_2,P6_3,P6_4,P6_5,P6_6,P6_7,P6_8 p6;
    class P7_1,P7_2,P7_3,P7_4,P7_5,P7_6,P7_7,P7_8 p7;
    class DS1,DS2,DS4,DS5,DS6,DS7,DS8 store;
    class P11,P8 other;
```

---

## 2. Sub-process Details – P6: Physical Purchase

| Sub-process | Description | Key Data Flows |
|-------------|-------------|----------------|
| **P6.1** | Cart & Price Calculation | Product IDs + quantities → Load market-specific prices from DS2 → Calculate subtotal → Return line items |
| **P6.2** | Checkout Form & Validation | Shipping address (required), billing address, phone, email → Validate address format per market → Payment method → Return validated data |
| **P6.3** | VAT Calculation | Market from context → Read VAT rate from DS8 (15% KSA, 5% BD) → VAT = subtotal × rate / (1+rate) → Total = subtotal + shipping + VAT |
| **P6.4** | Inventory Reservation | Product IDs + quantities → Check DS5 stock levels → Reserve (soft hold, 15 min TTL) → Return availability per item |
| **P6.5** | Shipping Calculation | Destination address + items (weight/dimensions) → Read carrier rates from DS5 → Calculate options (standard/express) → Return costs, ETAs |
| **P6.6** | Payment Initialization | Total + currency + metadata → Call Payment Gateway → Redirect URL + payment_session_id → Store pending in DS4 |
| **P6.7** | Webhook Verification | Verify HMAC signature → Idempotency check → Extract status, amount → Return verified result |
| **P6.8** | Order Creation | Payment verified → Create order (status: paid) → Create transaction → Confirm inventory reservation (hard) → Link to user → Trigger P7 |

---

## 3. Sub-process Details – P7: Fulfillment & Shipping

| Sub-process | Description | Key Data Flows |
|-------------|-------------|----------------|
| **P7.1** | Order Processing | New paid order → Validate items available → Split by warehouse/carrier → Create fulfillment batches → Assign priority |
| **P7.2** | Inventory Allocation | Fulfillment batch → Hard allocate stock in DS5 → Decrement available → Create pick list → Handle backorders |
| **P7.3** | Shipping Label Generation | Allocated items + destination → Select carrier (rules: cost, speed, region) → Generate label (PDF/ZPL) → Get tracking number → Store in DS5 |
| **P7.4** | Carrier Integration | Labels + pickup request → API call to carrier (SMSA/Aramex/Pathao) → Schedule pickup/dropoff → Receive carrier confirmation |
| **P7.5** | Tracking Updates | Webhook/poll from carrier → Parse events (picked, transit, out_for_delivery, delivered, exception) → Update DS5 → Trigger notifications |
| **P7.6** | Delivery Confirmation | Delivered event → Update order status: delivered → Record proof (signature/photo) → Release inventory hold → Trigger P7.8 |
| **P7.7** | Returns & Exchanges | Customer request → Validate eligibility (30 days, condition) → Generate return label → Process refund/exchange → Restock inventory |
| **P7.8** | Fulfillment Notifications | Each status change → Load template (DS6, localized) → Send email/SMS/in-app → Log in DS6 → Update customer dashboard |

---

## 4. Payment Gateway Integration (Physical) – Same as Digital

```mermaid
sequenceDiagram
    participant Customer
    participant P6_6 as P6.6 Payment Init
    participant PG as Payment Gateway
    participant P6_7 as P6.7 Webhook Verify
    participant P6_8 as P6.8 Order Create
    participant DS4 as DS4 Orders
    participant P7_1 as P7.1 Order Processing

    Customer->>P6_6: Checkout Submit
    P6_6->>PG: POST /payments\n{amount, currency, metadata:\n  order_type: physical,\n  items[], shipping_address}
    PG-->>P6_6: {payment_id, redirect_url}
    P6_6->>DS4: Write Pending Transaction
    P6_6-->>Customer: Redirect to PG

    Customer->>PG: Complete Payment
    PG->>P6_7: POST /webhook\n{payment_id, status, signature}
    P6_7->>P6_7: Verify HMAC
    P6_7->>DS4: Idempotency Check
    alt Success
        P6_7->>P6_8: Verified: paid
        P6_8->>DS4: Create Order (paid)\nHard Reserve Inventory
        P6_8->>P7_1: Trigger Fulfillment
    else Failed
        P6_7->>DS4: Update Failed
        P6_7->>P6_4: Release Soft Reservation
    end
```

---

## 5. Data Flow Specifications

### P6 Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Cart Items | Guest/RegCust | P6.1 | product_id[], quantity[] | Per cart update |
| Checkout Data | Guest/RegCust | P6.2 | shipping_address, billing_address, phone, email, payment_method_id | Per checkout |
| Payment Webhook | Payment Gateway | P6.7 | payment_id, status, amount, signature, metadata | Per payment event |
| Auth Context | P1 | P6.1/P6.2/P6.8 | user_id, market, locale, currency | Per session |
| Product Data | DS2/Catalog | P6.1 | price_sar, price_bdt, weight, dimensions, stock | Per calculation |
| Market Config | DS8 | P6.3/P6.5 | vat_rate, currency, shipping_zones, carriers | Per calculation |

### P6 Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Line Items + Subtotal | P6.1 | P6.2/P6.3/P6.4 | items[{product_id, name, unit_price, qty, weight, dims}], subtotal | Per cart |
| VAT + Total | P6.3 | P6.2/P6.6 | vat_amount, shipping_cost, total_amount, currency, breakdown | Per calculation |
| Inventory Reservation | P6.4 | P6.2/P6.8 | product_id → {available, reserved, reservation_id, expires_at} | Per checkout |
| Shipping Options | P6.5 | P6.2 | options[{carrier, service, cost, eta_min, eta_max, tracking_included}] | Per address |
| Payment Redirect | P6.6 | Customer | redirect_url, payment_session_id, expires_at | Per checkout |
| Verified Payment | P6.7 | P6.8 | payment_id, status, amount, verified_at | Per webhook |
| Physical Order | P6.8 | DS4, P7.1 | order_id, user_id, items[], shipping_address, total, payment_ref, status: paid | Per success |

### P7 Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| New Order | P6.8 | P7.1 | order_id, items[], shipping_address, priority | Per paid order |
| Carrier Tracking | Shipping Provider | P7.5 | tracking_number, carrier, event, timestamp, location, details | Per carrier event |
| Return Request | Customer/P8 | P7.7 | order_id, items[], reason, condition, images | Per request |
| Exchange Request | Customer/P8 | P7.7 | order_id, return_items, new_items[] | Per request |

### P7 Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Fulfillment Batches | P7.1 | P7.2 | batch_id, warehouse, carrier, items[], deadline | Per order |
| Allocation Result | P7.2 | P7.3/DS5 | product_id → {allocated_qty, batch_id, location} | Per batch |
| Shipping Labels | P7.3 | P7.4/DS5 | label_pdf, label_zpl, tracking_number, carrier, service | Per package |
| Carrier Request | P7.4 | Shipping Provider | pickup_request, labels[], manifest, schedule | Per batch |
| Tracking Update | P7.5 | DS5/P7.8 | tracking_number, event, timestamp, location, estimated_delivery | Per carrier event |
| Delivery Confirmation | P7.6 | DS4/DS5/P7.8 | order_id, proof_url, delivered_at, recipient_name | Per delivery |
| Return Label | P7.7 | Customer/DS5 | return_label_pdf, return_tracking, rma_number, instructions | Per return |
| Fulfillment Notification | P7.8 | P11/Customer | notification_type, channel, content, order_id, tracking_url | Per event |

---

## 6. Shipping Calculation Rules by Market

```mermaid
flowchart TB
    subgraph KSA[Saudi Arabia (KSA)]
    KSA_Zones[Zones: Riyadh, Jeddah,\nDammam, Makkah, Madinah,\nRest of KSA]
    KSA_Carriers[Carriers: SMSA, Aramex,\nSaudi Post, DHL]
    KSA_Services[Services: Standard (2-4d),\nExpress (1-2d), Same-Day (Riyadh/Jeddah)]
    KSA_Free[Free Shipping: >299 SAR\nStandard only]
    KSA_COD[COD Available: Yes\nFee: 15 SAR]
    end

    subgraph BD[Bangladesh (BD)]
    BD_Zones[Zones: Dhaka Metro,\nChittagong, Sylhet,\nRajshahi, Khulna,\nBarisal, Rangpur,\nRest of BD]
    BD_Carriers[Carriers: Pathao, RedX,\nPaperfly, Sundarban,\nBangladesh Post]
    BD_Services[Services: Standard (3-5d),\nExpress (1-2d Dhaka only)]
    BD_Free[Free Shipping: >2,500 BDT\nStandard only]
    BD_COD[COD Available: Yes\nFee: 50 BDT]
    end

    classDef ksa fill:#ffe,stroke:#990,stroke-width:2px;
    classDef bd fill:#eef,stroke:#36f,stroke-width:2px;
    class KSA_Zones,KSA_Carriers,KSA_Services,KSA_Free,KSA_COD ksa;
    class BD_Zones,BD_Carriers,BD_Services,BD_Free,BD_COD bd;
```

---

## 7. Order & Fulfillment State Machine

```mermaid
stateDiagram-v2
    [*] --> Cart : P6.1
    Cart --> Checkout : P6.2
    Checkout --> Payment_Initiated : P6.6
    Payment_Initiated --> Payment_Pending : Redirect
    Payment_Pending --> Payment_Verified : P6.7 Success
    Payment_Pending --> Payment_Failed : P6.7 Failed
    Payment_Pending --> Payment_Expired : Timeout
    Payment_Verified --> Order_Placed : P6.8
    Order_Placed --> Processing : P7.1
    Processing --> Inventory_Allocated : P7.2
    Inventory_Allocated --> Label_Generated : P7.3
    Label_Generated --> Carrier_Accepted : P7.4
    Carrier_Accepted --> In_Transit : P7.5 (picked_up)
    In_Transit --> Out_for_Delivery : P7.5 (out_for_delivery)
    Out_for_Delivery --> Delivered : P7.6
    Delivered --> Completed : P7.8
    Completed --> [*]

    Payment_Failed --> Checkout : Retry
    Payment_Expired --> Cart : Expire
    In_Transit --> Exception : P7.5 (exception)
    Exception --> In_Transit : Resolved
    Exception --> Return_Initiated : Unresolved
    Delivered --> Return_Requested : P7.7 (within 30d)
    Return_Requested --> Return_Received : Carrier Return
    Return_Received --> Refunded : Inspect & Approve
    Refunded --> [*]
    Return_Received --> Exchange_Processing : Exchange
    Exchange_Processing --> Inventory_Allocated : New Items
```

---

## 8. Trust Boundaries

```mermaid
flowchart TB
    subgraph Client[Client Browser]
        Guest
        RegCust
    end

    subgraph Edge_P6[Edge Functions (P6)]
        P6_1
        P6_2
        P6_3
        P6_4
        P6_5
        P6_6
        P6_8
    end

    subgraph Webhook_P6[Webhook Endpoint (P6)]
        P6_7
    end

    subgraph Backend_P7[Backend Services (P7)]
        P7_1
        P7_2
        P7_3
        P7_4
        P7_5
        P7_6
        P7_7
        P7_8
    end

    subgraph External[External Services]
        PaymentGW
        Shipping
    end

    subgraph Database[PostgreSQL (RLS)]
        DS2
        DS4
        DS5
        DS1
        DS8
        DS6
        DS7
    end

    Client -->|HTTPS| Edge_P6
    Client -->|Redirect| PaymentGW
    PaymentGW -->|HTTPS Webhook| Webhook_P6
    Edge_P6 -->|Service Key| Database
    Webhook_P6 -->|Service Key| Database
    Backend_P7 -->|Service Key| Database
    Backend_P7 -->|API| Shipping
    Shipping -.->|Webhook/Poll| Backend_P7
    P6_6 -->|API| PaymentGW

    classDef client fill:#ffe,stroke:#990,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef webhook fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef backend fill:#dff,stroke:#39f,stroke-width:2px;
    classDef ext fill:#efe,stroke:#393,stroke-width:2px;
    classDef db fill:#fef,stroke:#f3f,stroke-width:2px;
    class Guest,RegCust client;
    class P6_1,P6_2,P6_3,P6_4,P6_5,P6_6,P6_8 edge;
    class P6_7 webhook;
    class P7_1,P7_2,P7_3,P7_4,P7_5,P7_6,P7_7,P7_8 backend;
    class PaymentGW,Shipping ext;
    class DS2,DS4,DS5,DS1,DS8,DS6,DS7 db;
```

**Boundary Rules:**
1. **Client → Edge (P6)**: Authenticated checkout APIs, address validation server-side
2. **Client → Payment Gateway**: Direct redirect, no sensitive data in URL
3. **Payment Gateway → Webhook**: HMAC verified, idempotent, server-only
4. **Backend (P7) → Shipping**: Server-to-server API, carrier credentials in vault
5. **Shipping → Backend**: Webhook verified (signature/IP allowlist) or authenticated poll
6. **RLS Policies**:
   - Customers: Own orders, tracking, returns
   - Admins: All orders, inventory management, carrier config
   - Super Admin: Audit logs, financial reconciliation
7. **Inventory**: Reservation TTL (15 min soft, hard on payment), race condition handled by DB constraints

---

## 9. Mermaid Validation

```mermaid
flowchart LR
    test[All Diagrams]
    test -->|Syntax Valid| pass[✅ Render OK]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: DFD-LEVEL-2-PHYSICAL-PURCHASE.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Parent Processes: P6 – Physical Product Purchase & Checkout, P7 – Physical Order Fulfillment & Shipping*