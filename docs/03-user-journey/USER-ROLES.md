# OBocas.com – User Roles

---

## 1. Overview of User Roles

The OBocas.com platform supports seven distinct user roles, each with specific access rights, capabilities, and journey requirements.

| Role | Auth Required | Description |
|------|---------------|-------------|
| **Guest Visitor** | No | Unauthenticated user browsing products, templates, and content. |
| **Registered Customer** | Yes | Authenticated user with account management, order history, and saved data. |
| **Digital Gift Buyer** | Yes | Customer performing a checkout for digital gifts. |
| **Physical Gift Buyer** | Yes | Customer performing a checkout for physical products. |
| **Gift Recipient** | No* | Unauthenticated user accessing a gift via a secure, private link. |
| **Administrator** | Yes | Staff member managing products, orders, and fulfillment within assigned markets. |
| **Super Administrator** | Yes | Platform owner with global access to all markets, settings, and audits. |

*\*Recipients do not require an account, but access is gated by secure, private slugs.*

---

## 2. Authentication Matrix

| Feature | Guest | Registered Customer | Gift Recipient | Admin |
|---------|-------|---------------------|----------------|-------|
| Browse Catalog | ✅ | ✅ | ❌ | ❌ |
| Personalize Digital Gift | ✅ | ✅ | ❌ | ❌ |
| Purchase (Digital/Physical) | ❌ | ✅ | ❌ | ❌ |
| View Received Gift | ❌ | ❌ | ✅ | ❌ |
| Manage Account | ❌ | ✅ | ❌ | ❌ |
| Manage Catalog/Orders | ❌ | ❌ | ❌ | ✅ |
| Global Management | ❌ | ❌ | ❌ | ✅ (Super) |

---

## 3. Role-Based Access Principles

1. **Guest Browsing**: Full visibility of active products, templates, and content (localized).
2. **Checkout Necessity**: All purchases require a `Registered Customer` account to associate orders, digital gifts, and physical shipping with a persistent identity.
3. **Recipient Privacy**: Gift recipients access gifts via `Gift Slug` only. They are never exposed to the buyer's account details.
4. **Admin Separation**: Admin roles are scoped by `Market ID`. Super Admins have global access.
