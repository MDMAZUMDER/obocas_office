# OBocas.com – Open Questions Requiring Decision

---

## 1. Business & Product Decisions

### Question 1: Payment Gateway Selection

**Current Status**: The PRD lists multiple options with assumptions.

**Options**:
| Gateway | Pros | Cons |
| :--- | :--- | :--- |
| **Moyasar** | Saudization, Mada support, competitive rates | Requires test account first |
| **PayTabs** | Established in KSA, multiple banks | Slightly more volume-based pricing |
| **Razorpay** | Global support, good documentation | Requires USD for test if no INR buffer |

**Question**: Which payment gateway should be used for initial integration?

**Your Decision**: [____________]

---

### Question 2: Physical Gift Inventory Source

**Current Status**: Assumed catalog of 5–10 curated physical products.

**Options**:
| Approach | Description |
| :--- | :--- |
| **A. Dropship Partnerships** | Partner with ready-available KSA vendors |
| **B. Build Own Inventory** | Purchase and store physical gift items |
| **C. Future Experiment** | Start with digital-only, physical added later |

**Question**: How should physical gift inventory be managed for MVP?

**Your Decision**: [____________]

---

### Question 3: Template Quantity for MVP

**Current Status**: Target of 50 templates across categories.

**Options**:
| Count | Cost / Effort |
| :--- | :--- |
| **25 templates** | Faster development, higher cost per template |
| **50 templates** | Recommended PRD baseline |
| **75+ templates** | Longer development, more content creation |

**Question**: How many templates should be created for initial MVP?

**Your Decision**: [____________]

---

### Question 4: Physical Gift Categories for MVP

**Current Status**: 5–10 categories including Flowers, Chocolates, Hamper, etc.

**Options**:
| Category Set | Description |
| :--- | :--- |
| **A + C** | Flowers + Chocolates + Hampers (3 categories) |
| **A + B + C** | Flowers, Chocolates, and "Unique/Surprise" items (4 categories) |
| **Full Launch** | All 10+ categories (high content creation effort) |

**Question**: Which physical gift categories should be included in MVP?

**Your Decision**: [____________]

---

### Question 5: Gift Passcode Option

**Current Status**: Optional 4-digit PIN for private gifts.

**Options**:
| Default Setting | Shared Passcode | Why |
| :--- | :--- | :--- |
| **Always ON by default** | No, only for pre-set PINs | Security-first default |
| **Prompt customer on purchase** | Ask "Set optional passcode?" | User choice |
| **OFF by default, user enabled** | Yes, gift link shows password field | Opt-in from security perspective |

**Question**: Should gift passcode protection be enabled by default?

**Your Decision**: [____________]

---

### Question 6: Refund Processing Time

**Current Status**: Requests reviewed and processed within 5 business days.

**Options**:
| Processing Window | Impact |
| :--- | :--- |
| **24 hours** | Quick but requires admin availability 24/7 |
| **48 hours** | Standard, realistic for small team |
| **72 hours (3 days)** | Accurate based on invoice terms of service |

**Question**: Define refund processing time for MVP?

**Your Decision**: [____________]

---

### Question 7: Email Service Preference

**Current Status**: Supabase Email (native) or SendGrid (paid tier).

**Options**:
| Provider | Cost | Deliverability |
| :--- | :--- | :--- |
| **Supabase Email** | Included in plan limit | Good for starter |
| **SendGrid** | 0–15 USD depending on volume | Established |
| **AWS SES** | Low cost, setup complexity | Dev complexity |

**Question**: Which email service should be used for MVP?

**Your Decision**: [____________]

---

### Question 8: Gift Slug Visibility

**Current Status**: No publicly searchable slug display.

**Options**:
| Visibility | Tradeoff |
| :--- | :--- |
| **Anonymous, no search** | Privacy-focused, no SEO risk |
| **Search by recipient name** (requires R&D, not proposed) | Higher user assistantance |

**Question**: Should gift slugs ever be searchable or do they remain private?

**Your Decision**: [____________]

---

### Question 9: Profile-Based vs Template-Based Email Recipients

**Current Status**: Optional checkbox "Send copy of gift info to recipient's email".

**Options**:
| Option | Recommendation |
| :--- | :--- |
| **Always send email to recipient** | Cleaner UX (no "do you want to?" question) |
| **Opt-in checkbox** | Privacy-conscious, puts control in buyer hands |
| **Ask upon viewing the gift** | Guest-friendly, minimal friction |

**Question**: Should recipient email copying be required (no checkbox) or optional?

**Your Decision**: [____________]

---

### Question 10: Template Upload Commission Rate

**Future Decision**: If a marketplace is added later with user-created templates.

**Options**:
| Commission Rate | Impact |
| :--- | :--- |
| **0% commission** | No barrier, marketplace fills faster |
| **10–15% commission** | Standard marketplace split |
| **30% commission** | Higher quality control, lower marketplace volume |

**Question**: If you ever add a template marketplace, what commission rate would you set?

**Your Decision**: [____________]

---

## 2. Technical Decisions

### Question 11: Frontend Framework

**Current Status**: Next.js 15+ with TypeScript (included in approved stack).

**Clarification**: Is Next.js (React) the intended framework, or should we explore alternatives?

**Your Decision**: [____________]

---

### Question 12: Email Domain for Sending

**Current Status**: Star domain required for transactional email delivery.

**Options**:
| Option | Cost |
| :--- | :--- |
| **Buy additional OBocas domain** | Estimated 200–400 SAR/year |
| **Use existing personal/dev domain** (recommended) | Minimal cost |
| **Use free email provider subdomains** | Free |

**Question**: What domain will be used for email sending from OBocas?

**Your Decision**: [____________]

---

### Question 13: Admin Data Access Privacy Model

**Current Status**: Regular admins cannot see customer personal data (phone, address). Super admin can.

**Questions**:
1. Is this privacy-first approach aligned with platform design? (Yes/No)
2. Will Saudi law require customer personal data access for regular admins?

**Your Decision**: [____________]

---

### Question 14: Gift Link Offloading Era Limit

**Current Status**: Gift links can be loaded offline (static HTML cached in browser).

**Question**: Should offloading be implemented, or rely entirely on online delivery?

**Your Decision**: [____________]

---

## 3. Brand & Design Decisions

### Question 15: Color Palette & Brand Identity

**Current Status**: Premium gold, rose, and sand accents defined conceptually.

**Decision Needed**:
1. Premium
2. Modern
3. Elegant
4. Minimal
5. Emotionally engaging
6. Mobile-first

**Questions**:
1. Do you have existing brand assets (logo, brand guidelines) OR should we finalize this in a future stage?
2. Do you have preferred color 3-5 hex codes for the primary accent?

**Your Decision**: [____________]

---

### Question 16: Phone Number Country Code

**Current Status**: Saudi Arabia (+966) expected for physical gift orders.

**Questions**:
1. Do we verify phone country code for all users?
2. If a non-Saudi user registers, how should we handle their address fields?

**Your Decision**: [____________]

---

### Question 17: Default Language per Market

**Current Status**: Saudi Arabia defaults to Arabic (RTL); Bangladesh defaults to Bengali (LTR).

**Questions**:
1. Are these market defaults correct and final?
2. Should we add UAE as a third market with Arabic default?

**Your Decision**: [____________]

---

### Question 18: Bengali Font Selection

**Current Status**: Bengali (বাংলা) requires proper font rendering for premium look.

**Options**:
| Font Approach | Pros | Cons |
| :--- | :--- | :--- |
| **System Font Stack** | Fast, no download | May not look premium |
| **Google Fonts (Hind Siliguri, Noto Sans Bengali)** | Free, good quality | External dependency |
| **Custom Bengali Webfont** | Unique brand identity | Licensing cost, load time |

**Question**: Which font approach should we use for Bengali text?

**Your Decision**: [____________]

---

### Question 19: RTL/LTR Layout Testing Strategy

**Current Status**: Arabic (RTL), English (LTR), Bengali (LTR) — three directions to test.

**Questions**:
1. Should we use automated visual regression testing (e.g., Chromatic)?
2. Manual QA checklist per language per screen?
3. Budget for RTL-specific device testing (iOS/Android)?

**Your Decision**: [____________]

---

### Question 20: Currency Display Format

**Current Status**: SAR uses symbol (ر.س or SAR); BDT uses symbol (৳ or BDT).

**Questions**:
1. Confirm SAR format: "100 ر.س" (Arabic) / "100 SAR" (English)?
2. Confirm BDT format: "১০০ ৳" (Bengali) / "100 BDT" (English)?
3. Should decimal places be shown (SAR: 2, BDT: 2)?

**Your Decision**: [____________]

---

### Question 21: Date/Number Localization

**Current Status**: Each locale has different formats.

**Formats Needed**:
| Locale | Date Format | Number Format | Calendar |
| :--- | :--- | :--- | :--- |
| ar-SA | DD/MM/YYYY or Hijri | Arabic-Indic (١٢٣) | Gregorian + Hijri |
| en-US | MM/DD/YYYY | Western (123) | Gregorian |
| bn-BD | DD/MM/YYYY | Bengali (১২৩) | Gregorian |

**Question**: Confirm date, number, and calendar preferences per locale?

**Your Decision**: [____________]

---

## 4. Data & Compliance

### Question 22: Customer Data Export/Archival

**Current Status**: GDPR-like compliance designed.

**Questions**:
1. Should we implement a "export all my data" feature for customers by default?
2. Should user data be automatically archived for 7 years after account deletion?

**Your Decision**: [____________]

---

### Question 23: VAT Confirmation (Multi-Market)

**Current Status**: 15% KSA VAT (SAR); 5% Bangladesh VAT (BDT).

**Questions**:
1. Confirm KSA VAT rate is 15% (current as of 2026)?
2. Confirm Bangladesh VAT rate is 5%?
3. Should we build configurable VAT rates per currency/market?

**Your Decision**: [____________]

---

## 5. Risk Acceptance Decisions

### Question 24: Payment Gateway Sandbox Use

**Current Status**: Test transactions will use sandbox accounts.

**Question**: Should we instruct users/testers to purchase using real credentials (with expectation of refund)?

**Your Decision**: [____________]

---

### Question 25: Multi-Device Recipient Viewing

**Current Status**: Recipes can share gift link as many times as they want.

**Question**: Is there any limit or policy we want to set on how many times the same gift link can be accessed?

**Your Decision**: [____________]

---

## 6. Future Feature Prioritization

### Question 26: AI Content Generation

**Current Status**: Not in MVP. Free AI tools/SDKs may be explored.

**Question**: If template includes "auto-generate message" feature (e.g., "Generate a romantic birthday message in Arabic"), which AI provider would you prefer?

**Options**:
1. No AI content generation initially
2. Free Google Gemini API
3. Free Hugging Face open-source model
4. Future consideration

**Your Decision**: [____________]

---

### Question 27: Multilingual AI Content Generation

**Future Consideration**: If AI content generation is added, should it support all three languages?

**Options**:
1. Arabic only (primary market)
2. Arabic + English
3. Arabic + English + Bengali (all three)

**Your Decision**: [____________]

---

## 7. Questions Requiring Final Verification

### Question 28: Courier/Logistics Provider Selection (Multi-Market)

**Current Status**: SMSA Express, Aramex, or Saudi Post (SPL) for KSA; need Bangladesh provider.

**Decision Needed**: 
1. Which specific provider for KSA?
2. Which provider for Bangladesh (Pathao, Paperfly, RedX, etc.)?

**Your Decision**: [____________]

---

### Question 29: Template Creation Process

**Current Status**: Content team expected to create templates.

**Questions**:
1. Who will create the template content (you, outsourced team, generic previews)?
2. If outsourced, what budget should we allocate?
3. Should templates include Arabic/Bengali content from the start?

**Your Decision**: [____________]

---

## 8. How to Use This Document

1. **Check each open question** and answer directly beside it.
2. **Mark your decision** as `[Your Decision]`.
3. **Save this document** in your projects Git repository.
4. **Track decisions** in a decision log (optional future addition).
5. **Reference these decisions** within the technical implementation.

---

## 9. Decision Review Checklist

| Question | Answer | Approver |
| :--- | :--- | :--- |
| Payment Gateway | [ ] | |
| Inventory Source | [ ] | |
| Template Count | [ ] | |
| Physical Categories | [ ] | |
| Passcode Default | [ ] | |
| Refund Time Window | [ ] | |
| Email Provider | [ ] | |
| Email Domain | [ ] | |
| Admin Data Access | [ ] | |
| Passcode Privacy Model | [ ] | |
| Default Language per Market | [ ] | |
| Bengali Font Selection | [ ] | |
| RTL/LTR Testing Strategy | [ ] | |
| Currency Display Format | [ ] | |
| Date/Number Localization | [ ] | |
| VAT Confirmation (Multi-Market) | [ ] | |
| Payment Gateway Sandbox | [ ] | |
| Multi-Device Gift Access | [ ] | |
| AI Content Generation | [ ] | |
| Multilingual AI Content | [ ] | |
| Courier/Logistics (Multi-Market) | [ ] | |
| Template Creation Process | [ ] | |

Use this checklist to track decisions before implementation begins.
