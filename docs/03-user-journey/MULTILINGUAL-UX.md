# OBocas.com – Multilingual UX Strategy

---

## 1. Supported Languages & Typography

| Language | Code | Direction | Typography Notes |
|----------|------|-----------|------------------|
| **Arabic** | `ar` | RTL | Cairo / Tajawal fonts; directional icons flipped. |
| **English** | `en` | LTR | Inter / Roboto fonts; standard layout. |
| **Bengali** | `bn` | LTR | SolaimanLipi / Noto Sans Bengali; clear matra rendering. |

---

## 2. Independence of Market and Language

- **Market (KSA / BD):** Determines currency (SAR/BDT), VAT rates (15%/5%), shipping options, and regional address forms.
- **Language (AR/EN/BN):** Determines UI text strings, text direction (RTL/LTR), and notification templates.
- **Independence:** A user in Riyadh can view the site in Bengali with SAR pricing. A user in Dhaka can view the site in English with BDT pricing. Language changes **never** clear cart items or draft data.

---

## 3. Formatting Rules

- **Currency:** `SAR 150.00` vs `৳1,500.00`
- **Dates:** Region and language-aware formatting (e.g., Arabic Hijri/Gregorian support where appropriate).
- **Numbers:** Localized numeral support optionally toggleable per language rules.
