# OBocas.com – Customer Journeys

---

## 1. A. First-Time Visitor Journey

```mermaid
flowchart TD
    Start([Visitor]) --> Home[Homepage]
    Home --> Market{Market/Lang Selected?}
    Market -->|No| Prompt[Select Country & Language]
    Prompt --> Home
    Market -->|Yes| Browse[Browse Gift Categories]
    Browse --> Discover{Select Gift Type?}
    Discover -->|Digital| Digital[View Digital Gifts]
    Discover -->|Physical| Phys[View Physical Products]
    Digital --> Details[Product Details]
    Phys --> Details
    Details --> Purchase{Start Purchase?}
    Purchase -->|Yes| Login{Auth Required?}
    Login -->|No| Register[Registration/Login]
    Register --> Purchase
    Purchase -->|Yes| Checkout[Begin Checkout]
```

---

## 2. Key Scenario Flows

### A. First-Time Visitor Flow
1. **Homepage:** Landing page initialized with default geo-based market/language, but easily swappable.
2. **Market Selection:** Independent selection of country (KSA/BD) and language (AR/EN/BN). Persistence via cookies.
3. **Browsing:** Category-based exploration.
4. **Product Discovery:** Featured products, search, and category drill-downs.
5. **Detail Page:** Display product info, pricing (currency), VAT info, and media previews.

### B. Customer Account Flows (Overview)
- **Registration:** Email/Phone based (region-specific).
- **Login:** Passwordless (magic link/OTP) or password.
- **Account Dashboard:** Profile, address, order history, purchased digital gifts, saved drafts.
- **Wishlist:** Cross-session persistency via account association.

---

*Document: CUSTOMER-JOURNEYS.md*  
*Version: 1.0*  
*Stage: 3 – User Journey & Technical Flow*