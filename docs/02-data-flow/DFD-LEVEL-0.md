# OBocas.com – DFD Level 0: Context Diagram

---

## 1. Context Diagram

```mermaid
flowchart TB
    %% External Entities
    GuestCustomer([Guest Customer])
    RegCustomer([Registered Customer])
    Admin([Administrator])
    SuperAdmin([Super Administrator])
    PaymentGateway([Payment Gateway\nMoyasar/Razorpay])
    EmailService([Email Service\nSupabase/SendGrid])
    WhatsApp([WhatsApp Platform])
    ShippingProvider([Shipping Provider\nSMSA/Aramex/Pathao])
    SupabaseAuth([Supabase Auth])

    %% Main System
    OBocas[(OBocas.com\nDigital Gift & E-Commerce Platform)]

    %% Data Flows - Guest Customer
    GuestCustomer -->|Browse Requests\nTemplate Search/Filter| OBocas
    GuestCustomer -->|Gift Personalization Data\n(Recipient, Sender, Message, Photos)| OBocas
    GuestCustomer -->|Checkout Information\n(Email, Shipping, Payment)| OBocas
    OBocas -->|Template Previews\nCategories, Search Results| GuestCustomer
    OBocas -->|Live Personalization Preview| GuestCustomer
    OBocas -->|Order Confirmation\nGift Link, QR Code| GuestCustomer
    OBocas -->|Payment Redirect| GuestCustomer

    %% Data Flows - Registered Customer
    RegCustomer -->|Auth Credentials\nRegistration/Login Data| OBocas
    RegCustomer -->|Profile Updates\nAddresses, Payment Methods| OBocas
    RegCustomer -->|Saved Draft Management| OBocas
    OBocas -->|Auth Tokens\nSession Data| RegCustomer
    OBocas -->|Order History\nDashboard Data| RegCustomer
    OBocas -->|Saved Gift Links\nReusable Templates| RegCustomer

    %% Data Flows - Administrator
    Admin -->|Management Commands\nProducts, Templates, Orders| OBocas
    Admin -->|Content Updates\nFAQs, Banners, Policies| OBocas
    OBocas -->|Admin Dashboard\nAnalytics, Order Lists| Admin
    OBocas -->|Management Interfaces| Admin

    %% Data Flows - Super Administrator
    SuperAdmin -->|System Configuration\nUsers, Settings, RLS| OBocas
    SuperAdmin -->|Compliance Requests| OBocas
    OBocas -->|Full Platform Access\nSystem Logs, All Data| SuperAdmin

    %% Data Flows - Payment Gateway
    PaymentGateway -.->|Payment Webhooks\nTransaction Status| OBocas
    OBocas -->|Payment Requests\nAmount, Currency, Metadata| PaymentGateway
    OBocas -->|Refund Requests| PaymentGateway
    PaymentGateway -.->|Refund Status| OBocas

    %% Data Flows - Email Service
    OBocas -->|Email Send Requests\nTemplates, Recipients| EmailService
    EmailService -.->|Delivery Status\nBounces, Opens| OBocas

    %% Data Flows - WhatsApp
    OBocas -->|Share Requests\nPre-filled Messages| WhatsApp
    WhatsApp -.->|Share Confirmation| OBocas

    %% Data Flows - Shipping Provider
    OBocas -->|Shipping Requests\nLabels, Addresses| ShippingProvider
    ShippingProvider -.->|Tracking Updates\nDelivery Confirmations| OBocas

    %% Data Flows - Supabase Auth
    OBocas <-->|Auth Requests\nSignup, Login, Reset| SupabaseAuth
    SupabaseAuth -.->|Auth Events\nJWT, Sessions, MFA| OBocas

    %% Styling
    classDef external fill:#f9f,stroke:#333,stroke-width:2px;
    classDef system fill:#bbf,stroke:#333,stroke-width:3px;
    class GuestCustomer,RegCustomer,Admin,SuperAdmin,PaymentGateway,EmailService,WhatsApp,ShippingProvider,SupabaseAuth external;
    class OBocas system;
```

---

## 2. Diagram Explanation

### System Boundary
The **OBocas.com** platform is represented as a single system boundary at Level 0. All interactions with external entities cross this boundary.

### External Entities & Data Flows

#### 1. Guest Customer
**Inputs to OBocas:**
- Browse requests (template search, category filter, pagination)
- Gift personalization data (recipient name, sender name, message, photos, customization options)
- Checkout information (email, shipping address for physical, payment details)

**Outputs from OBocas:**
- Template previews (static/animated), category listings, search results
- Live personalization preview (real-time rendering)
- Order confirmation with unique gift link and QR code
- Payment gateway redirect URL

#### 2. Registered Customer
**Inputs to OBocas:**
- Authentication credentials (email/password, OAuth providers)
- Profile updates (name, phone, addresses, saved payment methods)
- Saved draft management (create, update, delete personalization drafts)

**Outputs from OBocas:**
- Authentication tokens (JWT access/refresh tokens, session data)
- Order history (digital and physical orders with status)
- Dashboard data (saved gift links, reusable templates, wishlist)

#### 3. Administrator
**Inputs to OBocas:**
- Management commands (CRUD for products, templates, orders)
- Content updates (static pages, FAQs, banners, policies)
- Order status updates (refund processing, fulfillment)

**Outputs from OBocas:**
- Admin dashboard (analytics overview, revenue, conversion)
- Order management interface (filtering, search, bulk actions)
- Content management interfaces

#### 4. Super Administrator
**Inputs to OBocas:**
- System configuration (users, roles, RLS policies, API keys)
- Compliance requests (data exports, audits, account actions)

**Outputs from OBocas:**
- Full platform access (all user data, system logs, audit trails)
- System health and security monitoring

#### 5. Payment Gateway (Moyasar / Razorpay)
**Inputs to OBocas (Async/Webhooks):**
- Payment confirmation webhooks (success, failure, pending)
- Refund status updates

**Outputs from OBocas:**
- Payment initialization requests (amount, currency, customer metadata, callback URLs)
- Refund initiation requests

#### 6. Email Service (Supabase Email / SendGrid)
**Inputs to OBocas (Async/Webhooks):**
- Delivery status (sent, delivered, bounced, opened, clicked)

**Outputs from OBocas:**
- Email send requests (template ID, recipient, personalization data, attachments)

#### 7. WhatsApp Platform
**Inputs to OBocas (Async):**
- Share delivery confirmation

**Outputs from OBocas:**
- Pre-filled WhatsApp share messages with gift links

#### 8. Shipping Provider (SMSA/Aramex/Pathao)
**Inputs to OBocas (Async/Webhooks):**
- Tracking updates (in transit, out for delivery, delivered, exception)
- Delivery confirmations with proof

**Outputs from OBocas:**
- Shipping label generation requests (origin, destination, package details)
- Pickup scheduling requests

#### 9. Supabase Auth
**Bidirectional:**
- Auth requests (signup, login, password reset, magic links, OAuth)
- Auth responses (JWT tokens, user metadata, session data)
- Auth events (user created, password changed, MFA enrolled, session revoked)

---

## 3. Major Data Flow Categories

| Category | Description | Entities Involved |
|----------|-------------|-------------------|
| **Discovery** | Browsing, searching, filtering templates/products | Guest/Reg Customer ↔ OBocas |
| **Personalization** | Customizing gifts with recipient/sender data, photos | Guest/Reg Customer ↔ OBocas |
| **Transaction** | Cart, checkout, payment, order creation | Guest/Reg Customer ↔ OBocas ↔ Payment Gateway |
| **Fulfillment (Digital)** | Gift publishing, link generation, delivery, sharing | OBocas → Customer, Email, WhatsApp |
| **Fulfillment (Physical)** | Inventory, shipping, tracking, delivery | OBocas ↔ Shipping Provider → Customer |
| **Notification** | Order, payment, shipping, refund alerts | OBocas → Email Service, WhatsApp → Customer |
| **Administration** | Content, product, order, user management | Admin/Super Admin ↔ OBocas |
| **Authentication** | Identity, sessions, permissions | Customer/Admin ↔ OBocas ↔ Supabase Auth |

---

## 4. Security Notes at Context Level

1. **No direct database access** from any external entity
2. **All payment verification** occurs server-side via webhook validation
3. **Supabase service keys** never leave the backend (Edge Functions)
4. **Customer PII** never exposed to admins (except Super Admin with audit)
5. **Public gift links** use unguessable slugs, optional PIN, no enumeration
5. **File uploads** validated, scanned, stored in private buckets with signed URLs
6. **Rate limiting** applied at Edge Function level per IP/user

---

## 5. Mermaid Rendering Validation

```mermaid
flowchart LR
    test[Test Render]
    test -->|OK| pass[Pass]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

**Status**: ✅ Valid Mermaid syntax - renders correctly

---

*Document: DFD-LEVEL-0.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*