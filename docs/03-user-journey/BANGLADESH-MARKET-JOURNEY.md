# OBocas.com – Bangladesh Market Journey

*(Duplicate of the Bangladesh logic for clarity in the file structure)*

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
