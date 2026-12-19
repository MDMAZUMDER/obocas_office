# OBocas.com – Product Requirements Document (Stage 1 PRD)

---

## 1. Product Vision Statement

**OBocas** is the first premium, Saudi-cultured digital gift creation platform that empowers anyone—without coding knowledge—to build deeply personal, interactive, and emotionally moving digital gift experiences delivered instantly via WhatsApp, email, or QR code. Together with curated physical luxury gifts, OBocas creates the ultimate heartfelt gifting ecosystem for the modern Saudi consumer.

---

## 2. Business Objectives

### 2.1 Primary Business Goals

| Objective | Metric | Target |
| :--- | :--- | :--- |
| **Customer Acquisition** | Monthly Unique Website Visitors (MUV) | 10,000+ by Month 12 |
| **Conversion Rate** | Guest-to-purchase conversion | 5%+ in MVP |
| **Monthly Revenue** | Sales recurring revenue (MRR) | 120,000+ SAR by Month 12 |
| **Digital Gift Share Rate** | % of gift links shared on WhatsApp within 24h | 60%+ |
| **Repeat Purchases** | % of customers who purchase again within 90 days | 25%+ |

### 2.2 MVP Success Criteria (First 6 Months)

1. Core Digital Gift Creation & Sharing Flow: Fully functional on Arabic (RTL) and English (LTR)
2. Basic E-commerce Checkout: Guest checkout with payment integration (Moyasar/PayTabs)
3. Template Library: Minimum 50 fully styled and tested templates across 4 categories
4. Physical Gift Integration: Basic product catalog and separate checkout flow
5. Admin Dashboard: Product management, order viewing, and basic analytics

---

## 3. Target Customers

### 3.1 Customer Segments

| Segment | Description | Key Needs |
| :--- | :--- | :--- |
| **Romantic Givers** | Young adults (18–35) sending love messages, romantic surprises | Intimate, touching, photo-rich with music or animations |
| **Birthday enthusiasts** | Friends and family members creating interactive birthday wishes | Celebration-focused, customizable themes, touches for memories |
| **Apology & Reconciliation** | Users wishing to send thoughtful apology messages | Sincere, customizable, guilt-relieving with personal touches |
| **Corporate/Professional** | Companies seeking branded greeting cards for holidays/anniversaries | Brand consistency, bulk ordering capability, invoice payments |
| **Gift Buyers** | People sending physical gifts with complementary digital links | One-click purchase, seamless link copy from purchase confirmation |

---

## 4. Core User Roles

### 4.1 Guest

**Definition**: Visitors who browse the website and may create/view gifts without registering.

**Capabilities (Read Only)**:
- Browse and preview all free templates
- View template previews in both Arabic and English
- View purchased gifts via unique gift link (no account needed)

**Capabilities (Write - Requires Email)**:
- Start gift creation session (limited by device/session)
- Preview partial customization (names, messages)
- Purchase gift template with guest checkout

**No-Login Capabilities**:
- Receive digital gift via unique link
- View purchased gift with optional passcode entry

---

### 4.2 Registered Customer

**Definition**: Users who create an account and can manage their personal data and gift history.

**Capabilities (Read Only)**:
- Browse all templates and products
- View receipt and order details
- View purchased gift history
- View gift creation history

**Capabilities (Write)**:
- Create and edit full customizations (photos, themes, messages)
- Save gift drafts for editing later
- Purchase digital gifts with registered checkout
- Purchase physical gifts with delivery tracking
- Manage personal profile (name, phone, address)
- Manage saved payment methods
- Request refunds for eligible purchases

**Account-Specific Capabilities**:
- Save favorite templates
- View WhatsApp sharing history
- Access gift link statistics (views, shares, repeat views)

---

### 4.3 Administrator

**Definition**: Staff member managing products, orders, content, and platform configuration.

**Capabilities (Read Only)**:
- View all orders with customer filtering
- View all template inventory
- View content (articles, banners, FAQs)
- View analytics dashboard

**Capabilities (Write)**:
- Create/edit/delete physical products
- Create/edit/delete digital gift templates
- View and process orders
- Handle customer support tickets
- Create/edit coupons/discounts
- Edit content (banners, FAQs, static pages)
- View basic analytics (revenue, top products)

**No Capabilities**:
- Access customer personal data (phone, shipping address)
- Delete user accounts
- Modify system-level security settings

---

### 4.4 Super Administrator

**Definition**: Full platform administrator with all access rights.

**Capabilities (Full)**:
- All Administrator capabilities
- Access and export customer data (ROI compliant)
- User account management (enable/disable accounts)
- System security configuration
- RLS policies management
- Database backups and restoration
- Platform settings including payment gateway configuration, email templates

---

## 5. Functional Requirements

### 5.1 Homepage & Navigation

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-HO-001** | **Homepage Header** | Must | Display OBocas logo, language selector (AR/EN/BN), and navigation links (Categories, Templates, Physical Gifts, FAQ, Contact) |
| **FR-HO-002** | **Hero Section** | Must | Showcase three gift categories with imagery: Romantic, Party/Celebration, Corporate. Include "Create Your Gift" CTA |
| **FR-HO-003** | **Featured Templates Banner** | Must | Carousel showcasing best-selling digital templates with "View Template" CTA |
| **FR-HO-004** | **Physical Products Banner** | Must | High-quality promotional banner for physical gift store with scrollable product images |
| **FR-HO-005** | **Language Toggle** | Must | Immediate switch between Arabic (RTL) and English (LTR) for entire site (no page reload required) |
| **FR-HO-006** | **Search Bar** | Should | Search templates and products by name/description in selected language. Show dropdown suggestions |
| **FR-HO-007** | **Footer** | Must | Links: Privacy Policy, Terms of Service, Refund Policy, Customer Support, Social Media links, Copyright 2026 OBocas |

---

### 5.2 Digital Gift Template System

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-TM-001** | **Template Library View** | Must | Grid display of all digital templates with filterable by category (Anniversaries, Birthdays, Romantic, Corporate, Apologies, Thanks). Show preview thumbnail, title (dual-language), price, rating |
| **FR-TM-002** | **Template Detail View** | Must | Expandable view with full preview (animated or static), description, customization options, price, "Select Template" CTA |
| **FR-TM-003** | **Template Bulk Pricing** | Should | Allow purchase of bulk templates for corporate clients with invoice payment (quantity >5) |
| **FR-TM-004** | **Download Image** | Could | Allow user to download a static image preview of their custom gift for sharing (lower quality) |
| **FR-TM-005** | **Template Categories** | Must | Predefined categories: Anniversary, Birthday, New Year, Valentine's Day, Mother's Day, Father's Day, Graduation, Corporate, Thank You, Apology, Ramadan/Eid, Saudi National Day |
| **FR-TM-006** | **Template Favorite** | Should | Allow users to save templates to favorites for quick access |
| **FR-TM-007** | **Free Templates** | Should | Include 5–10 free templates for users to try the platform |

---

### 5.3 Personalization Editor

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-ED-001** | **Step-by-Step Creation Wizard** | Must | Clear 3-step flow: 1) Pick Template, 2) Customization, 3) Review & Purchase |
| **FR-ED-002** | **Customizable Fields (Required)** | Must | Recipient Name, Sender Name, Personal Message, Photo Upload |
| **FR-ED-003** | **Photo Upload Restrictions** | Must | Max 5 photos per gift. Max file size 5MB. JPG, PNG supported. Local processing and upload only |
| **FR-ED-004** | **Customizable Fields (Conditional)** | Should | Step/Song Title, Background Theme Color, Music Track (if applicable), Font Style |
| **FR-ED-005** | **Live Preview Window** | Must | Real-time preview updating as user types or uploads. Preview shown on phone-sized ratio window (375x667px) |
| **FR-ED-006** | **Mobile Preview Toggle** | Should | Allow user to view how gift appears on iPhone vs Android screen sizes |
| **FR-ED-007** | **Form Validation** | Must | Show error messages for: no recipient name, empty message, invalid email format. Prevent proceeding until fixed |
| **FR-ED-008** | **Draft Persistence** | Should | Save partial changes on back navigation, auto-save every 30 seconds. Restore draft on return |
| **FR-ED-009** | **Email to Recipient Copy** | Could | Optional field to include recipient in email regarding personalized content details |
| **FR-ED-010** | **Photo Orientation Adjustment** | Could | Allow user to crop or flip photos within the preview area |
| **FR-ED-011** | **Message Character Limit** | Must | Show character count for message fields. Arabic messages have lower character limit than English for text scaling |
| **FR-ED-012** | **Multiple Gift Creation** | Should | Allow users to create multiple gifts in same session (clearer session management) |

---

### 5.4 Interactive Gift Experience

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-IG-001** | **Private Gift Link** | Must | Only accessible via unique token: `obocas.com/g/{gift_slug}`. No user login required |
| **FR-IG-002** | **QR Code Display** | Must | Generate and display QR code on purchase confirmation within gift view |
| **FR-IG-003** | **WhatsApp Share** | Must | One-click button to share gift link via WhatsApp (pre-filled text) |
| **FR-IG-004** | **Animated Presentation** | Must | Templates with animations must autoplay on first visit (with "Play" button for tapping in-app players) |
| **FR-IG-005** | **Background Music** | Could | Optional audio track embedded in gift (must auto-play only after user interaction). Volume control included |
| **FR-IG-006** | **Multiple Audio Tracks** | Could | Allow selection of music within template customization |
| **FR-IG-007** | **Auto-Play Video Assist** | Must | For video-enabled templates, optional "Auto-Play" toggle with message explaining audio limitations |
| **FR-IG-008** | **Passcode Protection** | Should | Optional 4-digit pin entry screen before showing gift content |
| **FR-IG-009** | **Gift View Statistics (Internal)** | Should | Track view counts, repeat views, and shares for purchased gifts |
| **FR-IG-010** | **Offline Capability** | Could | Allow gift link to open even without internet connection (static HTML/CSS cached) |
| **FR-IG-011** | **Deep Link Mobile Apps** | Could | Detect and open gift link in WhatsApp/iMessage if possible |

---

### 5.5 Digital Gift Delivery

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-DE-001** | **Instant Link Delivery** | Must | After purchase, instantly display custom gift link and QR code on screen and email receipt |
| **FR-DE-002** | **Unique Gift Slug** | Must | Generated secure UUID/random string for each gift. Format: `obocas.com/g/gift_abc12xyz` |
| **FR-DE-003** | **Manual Link Copy** | Must | One-click button to copy full link to clipboard |
| **FR-DE-004** | **WhatsApp Gift Link** | Must | Pre-filled WhatsApp message with custom text including link and optional greeting |
| **FR-DE-005** | **Email Delivery (Optional)** | Should | Checkbox to send gift share to recipient's email at purchase stage |
| **FR-DE-006** | **Gift Access Period** | Must | Purchased gift remains active for 90 days after first view (configurable) |
| **FR-DE-007** | **Gift Access Limits** | Should | Optional "One-time view only" mode for first-recipient-only gifts |
| **FR-DE-008** | **Visible Recipient Identity** | Could | Option to include sender name on gift link page or QR label |
| **FR-DE-009** | **Manual Gift Link Reshare** | Should | Allow purchaser to resave and resend gift link via WhatsApp or email from their dashboard |

---

### 5.6 Physical Gift Store

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-PG-001** | **Physical Product Catalog** | Must | Grid display of physical gifts with preview images, descriptions, prices |
| **FR-PG-002** | **Product Categories** | Must | Categories: Flowers, Chocolates, Premium Gifts, Customizable Boxes, Accessories, Gift Hampers |
| **FR-PG-003** | **Product Variations** | Should | Size, color, and add-on options for products (e.g., flower arrangement size) |
| **FR-PG-004** | **Inventory Management** | Admin | Admin can see low-stock alerts and adjust inventory counts |
| **FR-PG-005** | **Delivery Address Form** | Must | Shipping address field with phone validation |
| **FR-PG-006** | **Standard Shipping Options** | Must | 2–3 day delivery options within KSA. Range: Same Day (Jeddah/Riyadh) to 7-day national |
| **FR-PG-007** | **Vehicle Delivery Info** | Should | Include delivery by courier vs. pickup information per product |
| **FR-PG-008** | **Delivery Date Selection** | Should | Allow users to select preferred delivery date (min 2 days from order) |
| **FR-PG-009** | **Gift Orders + Digital Links** | Could | Option to purchase a digital gift link alongside a physical gift (combo offer) |
| **FR-PG-010** | **Return Policy Display** | Must | Expandable section explaining return/refund policy for physical items |
| **FR-PG-011** | **Delivery Tracking** | Must | Display order status (Processing, Out for Delivery, Delivered) on order confirmation screen and customer dashboard |

---

### 5.7 E-commerce Shopping Cart & Checkout

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-CR-001** | **Shopping Cart (Session)** | Must | Persist cart items in browser storage during user session only |
| **FR-CR-002** | **Cart View** | Must | Show selected items with quantities, subtotal, tax estimate. Allow removal of items |
| **FR-CR-003** | **Apply Coupon Code** | Should | Apply discount codes from custom coupons created by admin. Show validation errors |
| **FR-CR-004** | **Guest Checkout Flow** | Must | Email capture, password creation option, shipping/address form for physical items |
| **FR-CR-005** | **Registered Checkout Flow** | Must | Pre-fills shipping address, payment method from saved details |
| **FR-CR-006** | **Multiple Payment Methods** | Must | Credit/Debit card, Mada, STC Pay, Apple Pay. Payment selection dropdown |
| **FR-CR-007** | **Tax Calculation** | Must | Standard KSA VAT (15%) calculated and displayed on cart and checkout pages |
| **FR-CR-008** | **Order Summary** | Must | Itemized display: subtotal, tax, shipping (if applicable), total in SAR |
| **FR-CR-009** | **Secure Payment Processing** | Must | All payment processing goes through payment gateway only. No payment details stored |
| **FR-CR-010** | **Order Confirmation** | Must | Show unique order number with full order details and links to purchased items |
| **FR-CR-011** | **Order Receipt Email** | Must | Send detailed receipt via Supabase Email (or SendGrid) upon successful order |
| **FR-CR-012** | **Payment Failure Handling** | Must | Clear message and option to retry with alternative payment method or go back |

---

### 5.8 Customer Dashboard

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-DU-001** | **Dashboard Home** | Must | Quick access tiles: Purchased Gifts, Digital Orders, Physical Orders, Gift Links, Address Book, Wishlist |
| **FR-DU-002** | **Order History (Digital)** | Must | List all purchased digital gift templates with order number, date, and View/Copy Link actions |
| **FR-DU-003** | **Order History (Physical)** | Must | List physical orders with tracking info and delivery status |
| **FR-DU-004** | **My Gifts Section** | Must | Button to open paged list of reusable digital gift links with copy/share per gift |
| **FR-DU-005** | **Profile Management** | Must | Edit full name, phone number, email, and password. Profile validation required |
| **FR-DU-006** | **Saved Addresses** | Must | Add/modify/delete saved shipping addresses. Mark default address |
| **FR-DU-007** | **Saved Payment Methods** | Should | Save card/tokenized payment methods. Show last 4 digits and expiry date |
| **FR-DU-008** | **Wishlist** | Should | Save favorite templates. Show "Add to Cart" button directly from wishlist |
| **FR-DU-009** | **Refund Requests** | Should | Option to submit refund request for purchased items. Display initial request status |
| **FR-DU-010** | **Support Tickets** | Should | Form to submit support requests with subject and category |
| **FR-DU-011** | **Account Deletion** | Should | Option to delete account (with respectful messaging explaining data retention policies) |

---

### 5.9 Admin Dashboard

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-AD-001** | **Analytics Overview** | Must | Key metrics cards: Total Users, Active Templates, Revenue, Today's Orders |
| **FR-AD-002** | **Orders Management** | Must | Filterable table of all orders with customer information, items, amount, status. Click to view details |
| **FR-AD-003** | **Refund Orders** | Must | Mark orders as refunded with reason. Apply reversal to payment gateway |
| **FR-AD-004** | **Template Management** | Must | Table listing all digital templates with status (Active/Inactive), price, popularity. Edit and delete options |
| **FR-AD-005** | **Product Management** | Must | Add/Edit physical products with images, descriptions, categories, pricing, inventory levels |
| **FR-AD-006** | **Content Management** | Must | Edit static pages (FAQ, About, Contact). Add/Edit banners for homepage carousel |
| **FR-AD-007** | **Coupon Management** | Must | Create codes with specific discount amounts, usage limits, expiration dates |
| **FR-AD-008** | **Template Theme Upload** | Should | Upload custom template assets (HTML/CSS/JS) for new gift templates |
| **FR-AD-009** | **User Management** | Should | View registered users with basic info. No profile detail access ( protects privacy ) |
| **FR-AD-010** | **Analytics Reports** | Should | Download CSV reports for revenue, sales by template, downloads/shares stats |
| **FR-AD-011** | **Platform Settings** | Should | Configure VAT rate, refund policy text, email notification settings |

---

### 5.10 Marketing & Communication

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-MK-001** | **WhatsApp Sending Confirmation** | Must | Display native WhatsApp send app link with pre-filled recipient and message after user adds link |
| **FR-MK-002** | **Email Receipt** | Must | Send purchase and delivery receipts via email with links and QR codes |
| **FR-MK-003** | **Welcome Email (New User)** | Should | Send after registration with platform overview and first gift link |
| **FR-MK-004** | **Coupon Notification** | Should | Email when created with code details for distributor sharing |
| **FR-MK-005** | **Abandoned Cart Recovery** | Could | Send email reminder if checkout abandoned >2 hours. Single follow-up only |
| **FR-MK-006** | **Social Media Integration** | Should | Display social media share buttons (Instagram, TikTok, YouTube) for purchased gifts |

---

### 5.11 System & Security

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-SY-001** | **User Authentication** | Must | Sign up, login, password reset, email verification |
| **FR-SY-002** | **Multi-Factor Authentication (Optional)** | Could | SMS/OTP login for registered users |
| **FR-SY-003** | **Session Management** | Must | Auto-logout after 30 minutes of inactivity |
| **FR-SY-004** | **Rate Limiting** | Must | Prevent brute force login attacks and API abuse (e.g., 10 attempts per minute) |
| **FR-SY-005** | **File Security** | Must | Uploaded photos processed on client side. No raw files stored is sensitive format |
| **FR-SY-006** | **Supabase RLS Enforcement** | Must | All user data read/writes enforced by RLS policies for admin separation |
| **FR-SY-007** | **Secure Gift Links** | Must | Random token generation for gift links. Tokens must not be predictable or guessable |
| **FR-SY-008** | **Input Validation** | Must | All form inputs validated before sending to backend |
| **FR-SY-009** | **XSS Protection** | Must | All user-submitted content rendered safely in templates |
| **FR-SY-010** | **SQL Injection Prevention** | Must | All queries parameterized through Supabase ORM/generic client |
| **FR-SY-011** | **Password Hashing** | Must | Passwords hashed using bcrypt with salt rounds (>=12) |
| **FR-SY-012** | **Secure Cookie Flags** | Must | Cookies set with `httpOnly`, `secure`, `sameSite` attributes |
| **FR-SY-013** | **HTTPS Enforcement** | Must | All traffic enforced through HTTPS only |

---

### 5.12 Localization (RTL & LTR) — Three Language Support

| ID | Requirement | Priority | Description |
| :--- | :--- | :--- | :--- |
| **FR-LO-001** | **Arabic (RTL)** | Must | Full Arabic interface with proper bidirectional text handling, proper number formatting in Arabic numerals. Default language for Saudi Arabia market. |
| **FR-LO-002** | **English (LTR)** | Must | Full English interface. Available as fallback/secondary language for all markets. |
| **FR-LO-003** | **Bengali (LTR)** | Must | Full Bengali (বাংলা) interface with proper text handling. Default language for Bangladesh market. |
| **FR-LO-004** | **Right-to-Left Fonts** | Must | Use Noto Kufi Arabic and Noto Sans Arabic for Arabic UI text |
| **FR-LO-005** | **Bengali Fonts** | Must | Use Noto Sans Bengali and Noto Serif Bengali for Bengali UI text |
| **FR-LO-006** | **Arabic Address Format** | Must | Saudi address format validation and display (District/Zone, Street, Building, Apartment Number) |
| **FR-LO-007** | **Bangladesh Address Format** | Must | Bangladesh address format validation and display (District, Upazila/Thana, Union/Ward, Village/Road/House) |
| **FR-LO-008** | **RTL Web Safe Templates** | Must | Digital gift templates must render correctly in both RTL and LTR modes where applicable |
| **FR-LO-009** | **Language Selector** | Must | Persistent language selector (AR/EN/BN) in header. Independent of market/currency. User preference stored in localStorage/session. |
| **FR-LO-010** | **Market-Currency-Language Independence** | Must | Language, market (KSA/BD), and currency (SAR/BDT) are independently configurable. No auto-detection forcing. |
| **FR-LO-011** | **Translation Dictionary Architecture** | Must | All UI text, validation messages, emails, notifications, checkout flows, dashboards use i18n translation dictionaries. No hardcoded strings. |
| **FR-LO-012** | **Date/Time Localization** | Must | Locale-specific date/time formatting for AR (Hijri/Gregorian), EN (Gregorian), BN (Bangla calendar/Gregorian) |
| **FR-LO-013** | **Number Formatting** | Must | Arabic numerals in Arabic UI, Western numerals in English/Bengali UI. Currency symbols: SAR, BDT, $ appropriately placed. |
| **FR-LO-014** | **Email/Notification Localization** | Must | All transactional emails (order receipt, password reset, welcome) rendered in user's selected language |
| **FR-LO-015** | **Checkout Localization** | Must | Full checkout flow (cart, shipping, payment, confirmation) localized in all three languages |

---

## 6. Non-Functional Requirements

### 6.1 Security Requirements

| Dimension | Requirement | Description |
| :--- | :--- | :--- |
| **Authentication** | Authenticated users authenticated via Supabase Auth. Session duration 30 minutes after inactivity. |
| **Authorization** | Row Level Security (RLS) policies enforce users can only access their own orders and profile data. |
| **Data Encryption** | All data transmitted over HTTPS using TLS. Passwords hashed with bcrypt. Database columns encrypted at rest where sensitive. |
| **File Security** | Uploaded photos processed on client side and scaled to standard sizes. Raw files never stored. |
| **XSS Prevention** | All user-generated content rendered safely through template engines. Proper encoding. |
| **CSRF Protection** | Supabase Auth automatically handles CSRF tokens for protected routes. |
| **DDoS Protection** | Supabase provides basic rate limiting and protection. Enterprise cloud provider firewall may be needed for scale. |
| **Audit Logging** | Track login attempts, password resets, order changes for security compliance. |

---

### 6.2 Performance Requirements

| Dimension | Requirement | Target |
| :--- | :--- | :--- |
| **Page Load** | Homepage load within 2 seconds on 3G networks. Editor load within 3 seconds. |
| **Gift Link Load** | Average gift viewer load time < 2 seconds. |
| **Database Response** | Query response time < 200ms for typical operations. |
| **Photo Upload** | Upload time < 10 seconds for 5MB photo. |
| **API Response** | REST API endpoints < 300ms to respond (p95). |
| **Cache Strategy** | Static template assets CDN-cached. CDN for all public assets. |

---

### 6.3 Scalability Requirements

| Dimension | Requirement | Description |
| :--- | :--- | :--- |
| **User Scaling** | Platform supports 10,000+ concurrent users |
| **Database** | PostgreSQL queries optimized for scale. Read replicas for analytics if needed. |
| **File Storage** | Supabase Storage with automatic scaling for image uploads |
| **Autoscaling** | Hosted infrastructure maintains availability during traffic spikes |
| **Webhook Handling** | Retriable webhook processing for payment notifications |

---

### 6.4 Availability Requirements

| Dimension | Requirement | Target |
| :--- | :--- | :--- |
| **Uptime** | Platform availability > 99.5% (target) |
| **Latency** | < 500ms latency to global regions |
| **Disaster Recovery** | Database backups with 14-day retention |
| **Monitoring** | Real-time error tracking and uptime monitoring |

---

### 6.5 Maintainability Requirements

| Dimension | Requirement | Description |
| :--- | :--- | :--- |
| **Code Reorganization** | Frontend components reusable across templates. Shared UI components in separate library |
| **Documentation** | Code documentation in JSDoc/TSDoc format for all functions and classes |
| **Database Schema** | Migration files for all schema changes. Clear naming conventions |
| **Testing** | Unit tests for critical business logic. Integration tests for API endpoints |
| **Decoupling** | Digital gift templates decoupled from main application codebase |

---

### 6.6 Data Privacy Requirements (KSA/GCC applicable)

| Dimension | Requirement | Description |
| :--- | :--- | :--- |
| **Personal Data** | Customer name, phone, address stored in Saudi-registered region of Supabase |
| **Data Access** | Minimal admin access. Customer data not visible to regular admin |
| **Data Retention** | Order data retained indefinitely. User accounts can be deleted on request |
| **COPPA/GDPR Standards** | Age verification (18+ for platform) min. compliance. Options for account deletion |
| **Audit Trail** | All account changes, refunds logged for financial compliance |
| **Data Portability** | Users can export their order and profile data on request |

---

### 6.7 Accessibility Requirements

| Dimension | Requirement | Target |
| :--- | :--- | :--- |
| **WCAG 2.1** | Minimum level AA compliance for main user flows |
| **Screen Reader** | All forms, buttons, and interactive elements properly labeled |
| **Keyboard Navigation** | Full keyboard navigation support across all pages |
| **Color Contrast** | Sufficient contrast ratio for text legibility |
| **Mobile Accessibility** | Touch target sizes min 44x44px |

---

### 6.8 Localization Requirements (Three Language Support)

| Dimension | Requirement | Description |
| :--- | :--- | :--- |
| **Languages** | Arabic (RTL), English (LTR), Bengali (LTR) — all three supported equally |
| **RTL/LTR** | Bidirectional layout switching with proper CSS logical properties |
| **Date/Time** | Locale-specific: AR (Hijri + Gregorian), EN (Gregorian), BN (Bangla + Gregorian) |
| **Number** | Arabic numerals in Arabic UI; Western numerals in English/Bengali UI. Currency: SAR (KSA), BDT (Bangladesh) |
| **Address** | Saudi format (District, Street, Building, Apt) + Bangladesh format (District, Upazila, Union/Ward, Village/Road/House) |
| **Time Zones** | KSA Time (AST = UTC+3) for Saudi market; Bangladesh Time (BST = UTC+6) for Bangladesh market |
| **Market Defaults** | Saudi Arabia → Arabic default + SAR; Bangladesh → Bengali default + BDT. User can override language independently. |
| **Translation Architecture** | JSON-based i18n dictionaries for all UI, validation, emails, notifications, checkout, dashboards |
| **Email Templates** | All transactional emails localized in AR/EN/BN with locale-aware formatting |

---

## 7. Business Workflows

### 7.1 Guest Digital Gift Creation & Purchase

```
1. Guest visits obocas.com (default Arabic interface)
2. Browses templates via Categories or Featured banners
3. Clicks "Select Template" on desired digital gift template
4. Selects template customization options:
   a. Recipient name entered
   b. Sender name entered
   c. Personal message entered
   d. Photos uploaded (max 5, max 5MB each)
   e. Theme/selectable options (if applicable)
5. User sees "Live Preview" updating real-time
6. Clicks "Continue to Purchase"
7. Guest checkout form:
   a. Email required for order receipt
   b. Password (optional) for future account creation
8. Payment selection (Credit Card / Mada / etc.)
9. Payment processed by gateway (Razorpay/PayTabs)
10. Payment success:
    a. Order confirmed with order number
    b. Custom gift link displayed: obocas.com/g/gift_abc12xyz
    c. QR code displayed
    d. Button to copy link
    e. WhatsApp sharing button with prefilled message
    f. Email receipt sent to buyer's email
11. User may log in to save link for later access
```

---

### 7.2 Registered Customer Digital Gift Workflow

```
1. User logs in or registers to OBocas
2. Views dashboard with tiles: My Gifts, Orders, etc.
3. Clicks "New Digital Gift" (or directly visits template library)
4. Follows same template selection and customization steps as guest
5. On final page, Register Checkout collects:
   a. Shipping address (required for physical gifts, optional for digital)
   b. Saved payment method (if available) or new card
   c. Billing address
6. Order creation and payment processing
7. Gift link created and stored in user's "My Gifts"
8. User can view and share gift links from dashboard
```

---

### 7.3 Physical Gift Purchase Workflow

```
1. User navigates to "Physical Gifts" section
2. Browses product catalog filtered by category
3. Selects specific product and optionally variations (size, color)
4. If multiple items, adds to cart
5. Checkout:
   a. Shipping address selection (saved or new)
   b. Delivery date selection (if supported)
   c. Payment method selection
6. Order creation with physical product details
7. Payment processing via payment gateway
8. Payment success:
   a. Order confirmation with order number and tracking
   b. Delivery pick-up or courier assigned
   c. Email/SMS notification of order confirmation
9. Customer receives delivery updates via dashboard or email/SMS
```

---

### 7.4 Admin Order Management Workflow

```
1. Admin logs into Admin Dashboard
2. Views dashboard with key metrics
3. Accesses Orders section:
   a. Filters by date range, type (digital/physical), status
   b. Views complete order details
4. Refund action:
   a. Selects order to refund
   b. Entains reason, enters refund amount (or full)
   c. Confirms refund
   d. Payment gateway reversal processed
   e. Status updated to "Refunded" in order record
```

---

### 7.5 Digital Gift Recipient View Workflow

```
1. Recipient receives gift link via WhatsApp message
2. Clicks link: obocas.com/g/gift_abc12xyz
3. Gift link loads:
   a. Recipient name pre-displayed (if option enabled)
   b. Option to enter 4-digit password (if set)
4. After password entry (if required), gift content shows
5. Recipient sees:
   a. Template animations and interactive elements
   b. Custom photos, message, sender name
   c. WhatsApp share and QR code for sharing to others
6. Link remains accessible for 90 days from first view
7. After expiry, link shows message: "This gift has expired"
```

---

### 7.6 Admin Template Management Workflow

```
1. Admin accesses Template Management section
2. Table shows all templates with: Title, Price, Status, Sales Count
3. Creates new template:
   a. Enters Arabic and English title and description
   b. Sets price in SAR
   c. Sets template category
   d. Uploads preview image
   e. Submits template details
4. Existing template modifications:
   a. Clicks edit on template row
   b. Updates any fields
   c. Saves changes
5. Template Deactivation:
   a. Clicks "Deactivate" for template that is temporarily unavailable
   b. Active templates excluded from public catalog
```

---

## 8. Digital Gift Product Architecture

### 8.1 Definition Distinction

Under OBocas architecture, the following terms have distinct meanings and lifecycles:

| Concept | Definition | Lifecycle |
| :--- | :--- | :--- |
| **Digital Gift Template** | A pre-designed, reusable gift layout and animation structure. Think "theme" or "skin". Created by OBocas content team. Static configuration file. | Created by Admin. Once created, persists and can be viewed or purchased multiple times by different customers. |
| **Digital Gift Instance** | A specific customization of a template. The combination of a template + personalized data (name, message, photos). Created in response to each purchase. | Created at checkout. Once purchased, persists as purchased record. Rendered via unique "Gift Instance URL." |
| **Gift Recipient** | The person who opens the gift link (the target of the gift). Not a registered user unless they create an account via the gift link. | Can be any person with access to the unique gift link. No account required to view gift. |
| **Gift Delivery** | The process and mechanism of distributing the gift instance to the recipient. | Performed by generating and sharing the unique gift link, QR code, or manual delivery. Happens immediately after checkout. |
| **Gift Access Link** | The unique URL obocas.com/g/{token} that provides public, password-protected access to a specific gift instance. Generated after purchase. | Tokens are cryptographically random. Links are active for ~90 days from first view. One token per gift instance. |

### 8.2 Template Architecture

Digital templates are **declarative JSON schema** files that define:

- Structure hierarchy (sections, containers)
- Available customization options (name, message, color, etc.)
- Default content and styling
- Animation sequence and timing
- Responsiveness rules
- Platform constraints (mobile vs desktop)

Example structure (high-level):

```json
{
  "slug": "romantic-envelope",
  "title_en": "Love Letter Envelope",
  "title_ar": "صندوق الحب",
  "price": 49,
  "category": "romantic",
  "preview_image": "assets/preview_romantic-envelope.jpg",
  "schema": {
    "type": "reveal",
    "revealFrom": "top",
    "sections": [
      {
        "type": "intro-envelope",
        "animation": {
          "type": "fold",
          "duration": 1500
        },
        "dataFields": ["recipientName", "senderName"]
      },
      {
        "type": "letter-content",
        "animation": {
          "type": "slide-up",
          "delay": 2000
        },
        "dataFields": ["message", "photos"]
      },
      {
        "type": "signature"
      }
    ],
    "customization": {
      "backgroundColor": { "type": "color" },
      "musicTrack": { "type": "select" },
      "photos": { "type": "upload", "max": 5 }
    }
  }
}
```

### 8.3 Gift Instance Rendering

When a recipient visits a gift link:

1. System looks up template schema by slug
2. Fills template with personalized data from database
3. Renders template in mobile-specific browser view
4. Applies animations and interactive logic
5. Tracks view analytics

---

## 9. E-commerce Requirements

### 9.1 Cart Requirements (FR-CR-001 to FR-CR-012)

| Feature | Notes |
| :--- | :--- |
| **Session Cart** | Stored in browser localStorage. Cleared on session expiry or logout. |
| **Coupon Application** | Coupons applied at checkout. Discount stored on order object. |
| **Tax Calculation** | 15% KSA VAT applied to subtotal. Hidden from display as separate line item. |
| **Payment Gateway Integration** | Payments via Razorpay/PayTabs. Order payment status tracked separately. |
| **Refunds** | Refund amount and status stored on order. Reversal note for payment backend. |

---

### 9.2 Order Management

| Order Field | Description |
| :--- | :--- |
| `order_id` | Unique UUID order identifier |
| `user_id` | Supabase Auth user ID (null for guest orders) |
| `type` | "digital", "physical", or "combo" |
| `items` | Array of items: `{ template_id, template_name, quantity, price }` |
| `subtotal` | Total before tax and shipping |
| `tax` | 15% VAT amount |
| `shipping` | Shipping cost (null for digital) |
| `total` | Final amount |
| `status` | "pending", "paid", "refunded" |
| `payment_mode` | "card", "mada", "stc_pay", etc. |
| `created_at` | Timestamp |

---

### 9.3 Refund Policy

| Scenario | Process |
| :--- | :--- |
| **Digital Gift Orders** | Refunds processed within 24 hours. Gift link remains accessible to recipient if already viewed, or invalidated if not yet viewed. |
| **Physical Gift Orders** | Refunds processed per delivery/cancellation policy. Customer not reimbursed for physical delivery costs or customs duties. |
| **Processing Time** | Admin reviews and processes refund requests within 5 business days. |
| **Partial Refund** | Possible in cases of product defacement or modification. Requires admin approval. |

---

### 9.4 Coupon System

| Coupon Field | Description |
| :--- | :--- |
| `code` | Unique case-sensitive coupon code |
| `type` | "percentage" or "flat" |
| `value` | 10% or 50 (flat discount) |
| `min_purchase` | Minimum required subtotal |
| `usage_limit` | Total times coupon can be used |
| `usage_count` | Current usage |
| `expiry_date` | Nullable. Coupon valid through this date |
| `active` | Boolean indicating active status |

---

### 9.5 Tax Calculation

| Scenario | Calculation |
| :--- | :--- |
| **Standard Purchase** | Subtotal × 15% = Tax. Subtotal + Tax = Total |
| **Coupons Applied** | Discount applied before tax if coupon is percentage-based. Flat coupons have no tax effect on discounted amount. |
| **Shipping** | Shipping cost is VAT-exempt in KSA. Shipping is added to subtotal and taxed at same 15% rate. |

---

## 10. Security Requirements

### 10.1 Authentication & Authorization

| Security Aspect | Implementation |
| :--- | :--- |
| **User Authentication** | Supabase Auth handles sign up, login, password reset, email verification. |
| **Email Confirmation** | Required before full account access. Resend verification token feature required. |
| **Password Reset** | Send reset email with secure token. Token expires after 4 hours. |
| **Rate Limiting** | Login endpoint limited to 10 attempts per 15 minutes per IP. |
| **Session Management** | Sessions stored in browser cookies. Expire after 30 minutes of inactivity. |
| **Privilege Separation** | Admin(s) cannot access customer personal data fields (phone, address). Only basic info visible. |
| **Logout** | Clear session cookies and invalidate server session on logout. |

---

### 10.2 Row Level Security (RLS)

All user tables must have RLS policies:

**Rule: Users can see only their own data**

```sql
-- Users can see own profile data
CREATE POLICY view_own_profile ON public.profiles
  USING (auth.uid() = id);

CREATE POLICY update_own_profile ON public.profiles
  USING (auth.uid() = id);
```

**Rule: Anyone can access their own purchased gifts (via gift slug)**

```sql
-- Public read access through gift_slug parameter (handled in Edge Function)
```

**Rule: Admins can view all orders**

```sql
-- Admin role check built into Supabase RLS policies
```

---

### 10.3 Private Digital Gift Link Security

| Requirement | Implementation |
| :--- | :--- |
| **Unique Token Generation** | Use crypto.randomUUID() with custom length for gift_slug. |
| **Token Uniqueness** | Comprehensive uniqueness check before insertion. |
| **No Predictability** | Tokens use upper/lowercase alphanumeric + hyphens for maximum entropy. |
| **Access Without Login** | View gift link via slug without requiring user lookup. |
| **Passcode Option** | Optional 4-digit PIN hash stored alongside order. |
| **Link Privacy** | Links not publicly searchable. Only accessible at obocas.com/g/{slug}. |
| **Auto-Expiration** | SQL triggers clean up expired gift sessions (handled in backend). |

---

### 10.4 File Upload Security

| Requirement | Implementation |
| :--- | :--- |
| **Client-Side Processing** | Images compressed and formatted before upload. |
| **File Type Restriction** | Only image/jpeg and image/png allowed. JavaScript validation before upload. |
| **File Size Limit** | Max 5MB per file enforced client-side. |
| **Security Scanning** | (Future) Add virus scanning on upload before persistence. |
| **Supabase Storage** | Use private bucket for uploaded media. Access via private signed URLs. |

---

## 11. Integration Requirements

### 11.1 Supabase Integration

| Service | Usage |
| :--- | :--- |
| **PostgreSQL Database** | Core relational data: users, orders, templates, coupons, product catalog. |
| **Auth** | User authentication, session management, password reset. |
| **Storage** | User uploaded photos, template asset files (static images), video/audio media for templates. |
| **Edge Functions** | Payment webhook handling, QR code generation, WhatsApp link creation, email sending. |
| **Realtime** | (Optional) Send purchase confirmation to dashboard when order placed. |

---

### 11.2 Email Integration

| Service | Requirement |
| :--- | :--- |
| **Provider** | Supabase Email or SendGrid (if Supabase free tier insufficient). |
| **Notifications** | Order confirmation, refund confirmation, password reset, welcome email. |
| **Transactional Email** | Must be delivered within 60 seconds of event. |

---

### 11.3 Payment Gateway Integration

| Gateway | Requirements |
| :--- | :--- |
| **Target Provider** | Moyasar, PayTabs, or Razorpay (supporting Mada, Apple Pay, STC Pay). |
| **Sandbox Access** | Test mode requires API keys and test cards. |
| **On-Sandbox** | Provide documentation for sandbox integration (not production). |
| **Webhooks** | Must be configured for payment success/failure and refund events. |
| **Manual Capture** | Payment details never stored. Removed after transaction complete. |
| **Compliance** | PCI DSS compliance handled by payment gateway. |

---

### 11.4 WhatsApp Integration

| Requirement | Implementation |
| :--- | :--- |
| **Sending** | Use native WhatsApp deep link: `https://wa.me/?text={encoded_text}`. |
| **WhatsApp Business API** | Not required with deep link method. Future consideration for bulk messaging. |
| **WhatsApp Meta Apps** | Not required for direct link sharing. |

---

### 11.5 QR Code Generation

| Requirement | Implementation |
| :--- | :--- |
| **Library** | QRCode.js or qrious in frontend, or Google Chart API / QR Server API. |
| **Integration** | Generate QR code after purchase and display on confirmation page. |
| **Deep Link** | The QR code must encode the full gift link. |

---

### 11.6 Shipping Provider (Physical Gifts)

| Provider | Requirements |
| :--- | :--- |
| **Candidate** | SMSA Express, Aramex, Saudi Post (SPL), or courier aggregator. |
| **Note** | Integration deferred to physical gift MVP. Sandbox access available. |
| **API Access** | Required for real-time tracking updates. Manual tracking by order ID for MVP. |

---

### 11.7 CRM / Analytics Integrations (Future/Optional)

| Service | Status |
| :--- | :--- |
| **Google Analytics 4** | Optional for conversion tracking. |
| **Mixpanel / Plausible** | Optional for user behavior analytics. |
| **Segment** | Optional for event tracking. |
| **Email Marketing Tools** | Mailchimp/AWS/SendinBlue integration for promotional campaigns. |

---

## 12. MVP vs Future Roadmap

### 12.1 MVP Features (Target Launch)

| Module | Features | Status |
| :--- | :--- | :--- |
| **Homepage & Nav** | Homepage, Categories, Search, Language Toggle (AR/EN/BN), Footer | Included |
| **Digital Gift Templates** | Minimum 50 templates, Categories, Favorite | Included |
| **Personalization Editor** | Names, messages, photos, live preview, form validation | Included |
| **Gift Delivery** | Private link, QR code, WhatsApp share, 90-day access | Included |
| **E-Commerce (Digital)** | Cart, guest checkout, 1 payment gateway, tax | Included |
| **Physical Gift Store** | Product catalog, shipping form, inventory management | Limited: Selected categories only |
| **Customer Dashboard** | View orders, view gift links, basic profile | Included |
| **Admin Dashboard** | Orders, template management, static content | Included |
| **Refund Policy** | Admin refund processing | Included |
| **Email Notifications** | Order receipt email | Included |
| **Localization (3 Languages)** | Arabic (RTL), English (LTR), Bengali (LTR) — all UI, validation, emails, checkout, dashboards | Included |

**MVP Physical Gift Scope**: Only 5–10 curated physical products initially. Shipping aggregator integration deferred.
**MVP Market Scope**: Saudi Arabia (Arabic default, SAR, 15% VAT) and Bangladesh (Bengali default, BDT, 5% VAT)

---

### 12.2 Roadmap: Post-MVP Features (Phase 2+)

| Feature | Description | Priority |
| :--- | :--- | :--- |
| **Video Enabled Templates** | Video upload and playback within gift templates | High |
| **Audio Tracks Library** | Expanded music library with matching themes | Medium |
| **Custom Gift Slide decks** | User can build custom slideshows | Medium |
| **User Recurrence Messages** | Send birthday reminders for past recipients | Low |
| **Bulk Order Portal** | Corporate clients: login, view invoices | Low |
| **Advanced Analytics** | Conversion funnel, template popularity | Medium |
| **SMS Notifications** | Delivery updates via SMS for physical gifts | Medium |
| **Combined Gift Offers** | Auto-combo discount for digital + physical purchase | Medium |
| **Subscription Mode** | Monthly subscription for unlimited digital gifts | Future |
| **Marketplace** | Allow designers to submit and sell custom templates | Future |
| **Voice Messages** | Support for voice note uploads in gift content | Future |
| **Interactive Game Gifts** | Mini-games or puzzles as gift experiences | Future |

---

### 12.3 Deferred (Phase 3+)

| Feature | Rationale |
| :--- | :--- |
| **User-Generated Template Upload** | Requires advanced validation, moderation tools |
| **NFT/Blockchain Integration** | Relevant if product differentiates via digital collectibles |
| **Augmented Reality (AR) Features** | Resource-intensive to implement buena quality AR |
| **AI Content Generation** | Not core to MVP; open-source models can be added |

---

## 13. Assumptions and Open Questions

### 13.1 Business Assumptions

| Issue | Assumption | Open to Change |
| :--- | :--- | :--- |
| **Payment Gateway** | Moyasar as primary gateway. Alternative: PayTabs, HyperPay. | **Yes** – actual gateway provider may differ. |
| **Shipping Provider** | SMSA Express or Aramex for physical gifts. | **Yes** – logistics provider may differ. |
| **Tax Rate** | KSA standard 15% VAT. | **Yes** – recommended to confirm actual rate on launch date. |
| **Gift Access Period** | 90 days. | **Yes** – can be adjusted based on business preference. |
| **Email Service** | Supabase Email or SendGrid. | **Yes** – service provider may differ. |
| **Private Email Domain** | Star domain required for email sending. | **Yes** – domain and provider can be changed. |

---

### 13.2 Technical Assumptions

| Issue | Assumption | Open to Change |
| :--- | :--- | :--- |
| **Hosting Platform** | Supabase's cloud hosting. | **Yes** – Vercel is primary, but others possible. |
| **Frontend Framework** | Next.js (React) with TypeScript. | **Yes** – other modern framework could be used. |
| **Admin Access Visibility** | Admins cannot see customer personal data. | **Yes** – policy can be relaxed if regulation allows. |
| **Offline Gift Access** | Not supported in MVP. | **Yes** – can be added if demand exists. |
| **AI Content Generation** | Not implemented in MVP. | **Yes** – can be added later. |

---

### 13.3 Open Questions Requiring User Decision

| Question | Description |
| :--- | :--- |
| **Payment Gateway Preference** | Which payment gateway should be integrated first (Moyasar vs PayTabs vs Razorpay)? |
| **Shipping Provider Selection** | Which courier/logistics provider for physical gifts? |
| **Email Service Selection** | Supabase Email vs SendGrid (cost, features, deliverability differences)? |
| **Gift Logo/Brand Assets** | Create brand guidelines, logo, color palette, fonts before implementation? |
| **Template Theme Count** | How many templates for MVP? 25, 50, or more? |
| **Physical Gift Categories** | Which physical product categories for initial launch? Flowers, chocolates, hampers? |
| **Digital Gift Sharing Limit** | Can a customer copy the same gift link multiple times for different recipients? |
| **Refund Policy Timing** | Refunds processed within how many days from receipt? 24 hours, 48 hours, or 72 hours? |
| **Template Creator Commission** | If marketplace is added later, rate for template creators? (0%, 10%, 30%) |

---

## 14. PRD Validation Summary

| Check | Status |
| :--- | :--- |
| PRD reflects OBocas business model | ✅ No generic e-commerce. Focused on digital interactive gifts as primary offering |
| DigitalWishbox used as reference | ✅ Analyzed publicly available features and translated to OBocas with improvements |
| Digital vs physical workflows distinguished | ✅ Separate flows documented. Digital as primary, physical as secondary |
| Arabic, English, and Bengali requirements included | ✅ Full RTL/LTR support, trilingual fields, locale-specific formatting for AR/EN/BN |
| Supabase considered in architecture | ✅ Supabase PostgreSQL, Auth, Storage, RLS, Edge Functions specified |
| Customer and admin permissions defined | ✅ Four user roles with clear capabilities and data access rules |
| Security requirements documented | ✅ RLs, authentication, private links, file security all covered |
| MVP features separated from future features | ✅ Clear MVP feature breakdown vs roadmap |
| Unresolved decisions clearly identified | ✅ "Open Questions Requiring User Decision" section included |

---

## 15. Limitations & Unverified Reference Features

### 15.1 Reference Website Limitations

From DigitalWishbox.com analysis, the following **unverified** features could not be confirmed from public information:

| Feature | Status |
| :--- | :--- |
| **Interactive animation details** | Actual animation intensity and features could not fully verify |
| **Sound/music upload** | Not confirmed - templates may or may not support user-uploaded audio |
| **Video gift templates** | Not confirmed in public pages |
| **Advanced analytics for purchased gifts** | Not visible in public interface |
| **Gift link statistics** | Not visible to purchasers in template preview |
| **Collaborative gift creation** | Not confirmed that multiple users can edit same gift |
| **API for third-party integration** | Unknown if there's any official API for developers |
| **Delivery scheduling** | Not confirmed if delivery can be scheduled |

---

### 15.2 OBocas Design Differentiations

The following features were **improved or created** for OBocas compared to DigitalWishbox:

| Area | Improvement | Rationale |
| :--- | :--- | :--- |
| **Saudi Localization Focus** | Full KSA-specific imagery, VAT compliance, SAR currency | Target market differentiation |
| **Physical Gift Integration** | Single platform for both digital and physical gifts | Simplifies gifting decision for consumers |
| **Admin Data Protection** | Regular admins cannot view personal data fields | Privacy preserving design |
| **Passcode Protection Option** | Optional PIN for private gifts | Enhanced security for sensitive gifts |
| **Hybrid Order System** | Mixed cart with digital and physical items | Flexibility for combined gifts |

---

[End of Stage 1 PRD Document]
