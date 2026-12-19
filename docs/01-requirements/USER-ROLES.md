# OBocas.com – User Roles & Permissions

---

## 1. User Roles Overview

| Role | Description | Access Level | Backend Data Access |
| :--- | :--- | :--- | :--- |
| **Guest** | Visitor who browses or creates gifts without account | Read-only + Guest Checkout | No account data. Limited to session-based data. Language/currency via session. |
| **Registered Customer** | User with account who purchases and manages their orders | Full access to their own data | Own profile, orders, addresses, payment methods. No admin data. Language/currency preferences stored. |
| **Administrator** | Staff member managing products, orders, and content | Order management, product/content editing | Orders, products, coupons, content. No personal data fields (phone/address). RTL/LTR dashboard support. |
| **Super Administrator** | Full platform administrator | All Administrator + System Access | All user data for ROI compliance, user management, system settings. RTL/LTR dashboard support. |

---

## 2. Detailed Role Specifications

### 2.1 Guest (Not Logged In)

**Definition**: A user who has not created an OBocas account.

#### Language & Currency Preferences (Session-based)

| Preference | Default (Saudi Arabia) | Default (Bangladesh) | User Override |
| :--- | :--- | :--- | :--- |
| **Language** | Arabic (العربية) — RTL | Bengali (বাংলা) — LTR | ✅ Can switch anytime |
| **Currency** | SAR (Saudi Riyal) | BDT (Bangladeshi Taka) | ✅ Independent of language |

#### Data Model (Session-only)
| Collection | Read | Write |
| :--- | :--- | :--- |
| `{gift_creation_session}` | Partial (template choices) | Full (personalization data) |

---

#### Capabilities

| Capability | Level | Description |
| :--- | :--- | :--- |
| Browse Product Catalog | ✅ | View physical gift products and digital templates |
| View Template Previews | ✅ | See static and animated previews on website |
| Filter Templates By Category | ✅ | Select specific gift categories |
| Search Templates | ✅ | Search templates by name/description |
| Start Gift Creation Session | ✅ | Begin 3-step creation wizard |
| Customize Gift (Limited) | ✅ | Enter names, messages, upload photos |
| Live Preview | ✅ | See real-time customization preview |
| Guest Checkout | ✅ | Purchase gifts without creating account |
| View Purchased Gifts (By Link) | ✅ | Access via unique gift link `obocas.com/g/{slug}` |
| Download Gift Link & QR Code | ✅ | Upon successful purchase |
| WhatsApp Share | ✅ | Share link via WhatsApp |

---

#### Restrictions

| Restriction | Details |
| :--- | :--- |
| **Account Creation Required** | Cannot save drafts separately between sessions |
| **No Order History** | Cannot view past purchases without logging in |
| **No Gift Link Reuse** | Gift links visible only through purchase confirmation screen |
| **Limited Support** | Customer support accessible via email form only |
| **No Address Saving** | Shipping address required each time for physical purchases |

---

### 2.2 Registered Customer

**Definition**: A user who has created an OBocas account.

#### Language & Currency Preferences (Persisted)

| Preference | Default (Saudi Arabia) | Default (Bangladesh) | User Override |
| :--- | :--- | :--- | :--- |
| **Language** | Arabic (العربية) — RTL | Bengali (বাংলা) — LTR | ✅ Can switch anytime |
| **Currency** | SAR (Saudi Riyal) | BDT (Bangladeshi Taka) | ✅ Independent of language |

#### Data Model Access

| Collection | Read | Write |
| :--- | :--- | :--- |
| `public.profiles` | ✅ Own only | ✅ Own only |
| `public.orders` | ✅ Digital/Physical own only | ✅ Status only (no direct write) |
| `public.wishlist` | ✅ Own only | ✅ Own only |
| `public.addresses` | ✅ Own only | ✅ Own only |
| `public.saved_payment_methods` | ✅ Own only | ✅ Own only |
| `public.support_tickets` | ✅ Own only | ✅ New tickets only |

---

#### Capabilities

| Capability | Level | Description |
| :--- | :--- | :--- |
| **All Guest Capabilities** | ✅ | Inherits all guest features |
| Create Account | ✅ | Sign up with email and password |
| Login / Logout | ✅ | Auth session management |
| Email Verification | ✅ | Verify email address before full access |
| Profile Management | ✅ | Edit full name, email, phone, password |
| Request Password Reset | ✅ | Reset password via email token |
| Save Shipping Addresses | ✅ | Add multiple addresses, mark favorite |
| Manage Payment Methods | ✅ | Save and delete saved cards |
| View Dashboard | ✅ | Personalized home view |
| View Order History | ✅ | Digital and physical orders with amount, date, status |
| View Purchased Gift Links | ✅ | Reusable links from dashboard |
| Copy Gift Links | ✅ | One-click copy from dashboard |
| Select Templates | ✅ | See purchased template history |
| Customize Gift Further | ✅ | Edit existing partially-complete gifts |
| Save Reuse Templates | ✅ | Start new gifts from purchased template |
| View Wishlist | ✅ | See saved favorite templates |
| Add to Wishlist | ✅ | Save templates for later |
| Submit Refund Request | ✅ | Request refund for eligible purchase |
| Submit Support Ticket | ✅ | Create support ticket with subject and category |
| Account Deletion | ✅ | Delete account with data retention notice |
| Receive Email Notifications | ✅ | Order receipts, shipping updates, verification |

---

#### Restrictions

<details>
<summary>Privacy Protections (Admin cannot see)</summary>

| Privacy Field | Admin Access |
| :--- | :--- |
| Phone Number | No access |
| Shipping Address (Full) | No access |
| Billing Address | No access |
| Order Payment Details (Method) | Limited to payment status |
| Personal Messages Content | No access |

**Exception**: Super Administrator has access to all fields as per regulatory compliance.
</details>

---

### 2.3 Administrator

**Definition**: Staff member managing OBocas operations, products, and orders.

#### Data Model Access

| Collection | Read | Write |
| :--- | :--- | :--- |
| `public.orders` | ✅ All | ✅ Status updates (refund, canceled) |
| `public.digital_gift_templates` | ✅ All | ✅ Edit, activate, deactivate |
| `public.physical_products` | ✅ All | ✅ Product CRUD with images |
| `public.coupons` | ✅ All | ✅ Create, edit, deactivate |
| `public.static_content` | ✅ All | ✅ Edit FAQs, banners, pages |
| `public.support_tickets` | ✅ All | ✅ View, update status |

---

#### Capabilities

| Capability | Level | Description |
| :--- | :--- | :--- |
| Access Admin Dashboard | ✅ | View analytics overview (RTL/LTR) |
| View Order Management | ✅ | See all orders with filtering |
| Process Refund Orders | ✅ | Initiate refund to payment gateway |
| Deactivate Template | ✅ | Remove from public catalog |
| Edit Template Details | ✅ | Update price, title, description (multi-lang) |
| Upload Template Assets | ✅ | Submit new templates with preview |
| Create/Edit Physical Products | ✅ | Manage catalog with images |
| Create/Edit Coupons | ✅ | Set discount, expiry, limits |
| Edit Static Content | ✅ | FAQs, About Us, Contact, Policy pages (multi-lang) |
| View Order Analytics | ✅ | Revenue overview, sales reports |
| Export Order Data | ✅ | Generate CSV reports |
| Mark Support Tickets Resolved | ✅ | Update ticket status |
| Dashboard Language Toggle | ✅ | Switch between Arabic/English/Bengali |

---

#### Restrictions

| Restriction | Details |
| :--- | :--- |
| **No Customer Profile Access** | Cannot view customer phone or address fields. |
| **No User Account Management** | Cannot enable/disable accounts (Super admin only). |
| **No System Settings** | Cannot change connection strings, API keys, or RLS policies (Super admin only). |
| **Read-Only Analytics** | Cannot export detailed user behavior analytics. |

---

### 2.4 Super Administrator

**Definition**: Highest privileged level with full platform access.

#### Authorizations

| Authorization | Access Level |
| :--- | :--- |
| All Administrator capabilities | ✅ Full (RTL/LTR dashboard) |
| Access Customer Personal Data | ✅ All fields |
| Enable/Disable User Accounts | ✅ Full |
| Export All Customer Data | ✅ Full |
| Modify System Settings | ✅ Security, billing, payment gateway credentials |
| Manage RLS Policies | ✅ Database security policies |
| Database Backups/Restore | ✅ Full administrative access |
| Platform Email Configuration | ✅ All email service settings (multi-lang templates) |
| Access Logs | ✅ System access logs |
| Configure Supported Languages | ✅ Add/remove languages (AR/EN/BN) |
| Configure Supported Currencies | ✅ Add/remove currencies (SAR/BDT) |
| Set Market Defaults | ✅ Language + Currency per market |

---

**Security Note**: Super administrator role should be carefully secured. Implement IP restriction or role backup procedures to minimize account compromise risk.

---

## 3. Relationship Matrix

| Permission | Guest | Customer | Administrator | Super Admin |
| :--- | :--- | :--- | :--- | :--- |
| **Browse Product Catalog** | ✅ | ✅ | ✅ | ✅ |
| **Create Gift** | ✅ | ✅ | — | — |
| **Purchase Gift** | ✅ | ✅ | — | — |
| **View Order History** | ❌ | ✅ | — | ✅ |
| **View Customer Data (Others)** | ❌ | ❌ | ❌ (Personal fields) | ✅ |
| **Manage Products** | ❌ | ❌ | ✅ | ✅ |
| **Manage Coupons** | ❌ | ❌ | ✅ | ✅ |
| **Process Refunds** | ❌ | ❌ | ✅ | ✅ |
| **Manage User Accounts** | ❌ | ❌ | ❌ | ✅ |
| **System Settings** | ❌ | ❌ | ❌ | ✅ |
| **Access Analytics** | ❌ | ❌ | ✅ (Basic) | ✅ (Advanced) |
| **Language Toggle (AR/EN/BN)** | ✅ | ✅ | ✅ | ✅ |
| **Currency Toggle (SAR/BDT)** | ✅ | ✅ | ✅ | ✅ |

---

## 4. Roles Based on Permission Matrix

| Role | Authorization Level |
| :--- | :--- |
| **Guest** | Limited: Browse & Purchase |
| **Registered Customer** | Self-focused: manage own data and purchases |
| **Administrator** | Business-focused: manage content, products, and orders |
| **Super Administrator** | System-focused: full platform control and compliance |

---

## 5. Role-Based Access Control (RBAC) in Supabase

Effective role separation using Supabase Row Level Security (RLS):

```
-- Customer can only see their own profile (including language/currency prefs)
CREATE POLICY view_own_profile ON public.profiles
  USING (auth.uid() = id);

-- Admins can only see order status, not customer details
CREATE POLICY admin_view_orders ON public.orders
  USING (
    admin_role() = true
    OR auth.uid() = user_id
  );

-- Super admin can bypass additional filters
CREATE POLICY super_user ON public.profiles
  USING (
    super_admin_role() = true
  );

-- Language and currency preferences - customer manages own
CREATE POLICY manage_own_prefs ON public.profiles
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
```

---

**Note**: Implemented as conceptual RLS policies; actual implementation will follow Supabase RLS best practices during Phase 2.
