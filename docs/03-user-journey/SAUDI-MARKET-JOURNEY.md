# OBocas.com – Market-Specific User Journeys (Saudi Arabia & Bangladesh)

---

## 1. Saudi Arabia (KSA) Market Workflow

```mermaid
flowchart TD
    KSA[KSA Market] --> Lang{Selected Language}
    Lang -->|AR| AR[Arabic RTL]
    Lang -->|EN| EN[English LTR]
    Lang -->|BN| BN[Bengali LTR]
    
    AR & EN & BN --> Price[SAR Pricing + 15% VAT]
    Price --> Pay[Moyasar / Cards / Apple Pay]
    Pay --> Ship[SMSA / Aramex Shipping]
```

### Key Parameters:
- **Currency:** SAR
- **Default Tax:** 15% VAT (Included or Itemized based on display setting)
- **Phone Format:** +966 5X XXX XXXX
- **Address Structure:** National Address (Building Number, Street, District, City, Postal Code, Secondary Number)
- **Payment Providers:** Moyasar (Apple Pay, Mada, Credit Cards)
- **Logistics:** SMSA Express, Aramex

---

## 2. Bangladesh (BD) Market Workflow

```mermaid
flowchart TD
    BD[BD Market] --> Lang{Selected Language}
    Lang -->|BN| BN[Bengali LTR]
    Lang -->|EN| EN[English LTR]
    Lang -->|AR| AR[Arabic RTL]
    
    BN & EN & AR --> Price[BDT Pricing + 5% VAT]
    Price --> Pay[Razorpay / bKash / Local Cards]
    Pay --> Ship[Pathao / Local Couriers]
```

### Key Parameters:
- **Currency:** BDT
- **Default Tax:** 5% VAT
- **Phone Format:** +880 1X XXX-XXXXXX
- **Address Structure:** House/Road, Area/Thana, District, Division, Postal Code
- **Payment Providers:** Local Payment Gateway (bKash, Nagad, Credit/Debit Cards)
- **Logistics:** Pathao, Paperfly, RedX

---

## 3. Market vs. Language Independence

A customer can select **Market: KSA** and **Language: Bengali**.
- Prices will render in **SAR**.
- Address validation follows **Saudi format**.
- System text will be in **Bengali (LTR)**.
- Payment options will show **Saudi options (Mada/Apple Pay)**.
