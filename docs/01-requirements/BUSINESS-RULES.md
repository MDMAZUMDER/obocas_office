# OBocas.com – Business Rules & Logic Definitions

---

## 1. Product Definition Rules

### RW-001: Digital Gift Template ≠ Purchased Gift Instance

**Rule**: A **Digital Gift Template** is a reusable pre-designed layout (think "theme"). A **Purchased Gift Instance** is a specific customization of that template.

**Implications**:
- Users purchase templates, create instances, and receive unique gift links per instance.
- Examples: "Romantic Letter" can be purchased once but used by multiple customers, each with their customized content.

---

### RW-002: Gift Slug = Unique Identity

**Rule**: Each purchased gift receives a unique `gift_slug` (e.g., `gift_abc12xyz`).

**Implications**:
- Slug must be unique when generated.
- Invalidating a generated slug invalidates access to the corresponding gift instance, not the template.

---

### RW-003: Recipient != Registered User

**Rule**: The recipient of a gift **does not** need to be a registered user of OBocas to view the gift.

**Implications**:
- Gift link `obocas.com/g/{slug}` must be resolvable without user authentication.
- No transaction is required to access the gift content.

---

### RW-004: Gift Metadata Separation

**Rule**: Template metadata and gift instance metadata remain separate.

**Structure**:
```
Templates Table: { template_id, title_ar, title_en, price, theme_config, preview_image }
               ↑ Static data reused across all instances

Orders Table: { order_id, template_id, ...personalization_data... }
              ↑ Contains the specific customization per instance
```

---

### RW-005: Physical + Digital Combo Notational Rule

**Rule**: While users may purchase both physical and digital gifts in one order, they are technically separate transactions in the data model, tracked via order type.

**Implications**:
- Physical and digital gifts have separate URLs and delivery methods.
- Physical items require shipping address. Digital gifts do not.

---

## 2. Pricing & Taxation Rules

### RW-PA-001: KSA VAT Policy

**Rule**: All prices displayed for Saudi Arabia market are inclusive of 15% KSA Value Added Tax (VAT).

**Market**: Saudi Arabia
**Currency**: SAR
**VAT Rate**: 15%

**Tax Application Order**:
1. **Subtotal**: Sum of all item prices
2. **Subtotal × 15%**: VAT amount
3. **Shipment Cost**: Option to show separately; taxed at same 15% rate in final total

**Display Rule**:
- End-of-order display shows itemized breakdown: Subtotal (XX.XX SAR), VAT (XX.XX SAR), Total (XX.XX SAR)
- Shopping cart shows subtotal to calculate coupon eligibility

---

### RW-PA-001-BD: Bangladesh VAT Policy

**Rule**: All prices displayed for Bangladesh market are inclusive of 5% Bangladesh Value Added Tax (VAT).

**Market**: Bangladesh
**Currency**: BDT
**VAT Rate**: 5%

**Tax Application Order**:
1. **Subtotal**: Sum of all item prices
2. **Subtotal × 5%**: VAT amount
3. **Shipment Cost**: Option to show separately; taxed at same 5% rate in final total

**Display Rule**:
- End-of-order display shows itemized breakdown: Subtotal (XX.XX BDT), VAT (XX.XX BDT), Total (XX.XX BDT)
- Shopping cart shows subtotal to calculate coupon eligibility

---

### RW-PA-002: Market-Currency-VAT Independence

**Rule**: Market (KSA/BD), Currency (SAR/BDT), Language (AR/EN/BN), and VAT Rate (15%/5%) are independently configurable per order/session. No automatic coupling.

**Implications**:
- A user in Saudi Arabia can browse in Bengali with SAR pricing
- A user in Bangladesh can browse in Arabic with BDT pricing
- VAT rate is determined by market selection, not by language or currency

---

### RW-PA-002: Coupon Orders Pre-Tax vs Post-Tax

**Rule**: All coupon percentages apply **before** tax calculation.

**Examples**:
| Scenario | Calculation |
| :--- | :--- |
| Items: 2 @ 99 SAR each, Coupon: 10% off | Subtotal: 198 SAR. Discount: 19.80 SAR. Price for tax: 178.20 SAR. |
| Flat coupon: 50 SAR off | Subtotal: 198 SAR. Discount: 50 SAR. Price for tax: 148 SAR. |

---

### RW-PA-003: Shipping Exemption

**Rule**: Shipping itself is not VAT-exempt under KSA VAT; however, it's presented as a single line item at the subtotal level before tax.

**Business Practice**: Shipping demonstrates the tax calculation clearly rather than separating taxable vs non-taxable components for better user transparency.

---

### RW-PA-004: Physical Gift Promotion Logic

**Rule**: Physical gifts may have fixed-price fees (e.g., delivery charge) that are separate from product price.

**Delivery Fee Structure (Proposed)**:
- Same-day delivery (within KSA major cities): 50 SAR
- Standard 2–5 day delivery: 25 SAR
- Free delivery for orders above 500 SAR

---

## 3. Refund & Cancellation Rules

### RW-REF-001: Digital Gift Refund Policy

**Rule**: Digital gift orders are refundable if:
1. The gift has not been viewed by the recipient (no timestamp), OR
2. The recipient viewed the gift >48 hours after purchase

**Implications**:
- If the gift has never been viewed, the unique link can be invalidated and refunded.
- If viewed in the 48-hour window, a no-refund condition applies.

---

### RW-REF-002: Physical Gift Refund Policy

**Rule**: Physical gifts are refundable subject to:
1. Product integrity and packaging inspected on arrival (72-hour return window)
2. **No** refund for initial shipping costs
3. **No** refund for customs duties (if any)
4. Product must be in resellable condition

**Process**:
1. Admin reviews cancellation/refund request.
2. If approved, payment gateway reversal processed.
3. Order status updated to "refunded" with notes.

---

### RW-REF-003: Partial Refund Rule

**Rule**: Partial refunds are possible when:
1. Digital template modification required to remove personal data.
2. Physical product delivery delay occurs without agreed date change.

**Limitation**: The refund amount cannot exceed the original transaction subtotal (refunds cannot generate profit for the customer).

---

### RW-REF-004: Refund Processing Time

**Rule**: Refund requests are reviewed and processed within **5 business days**.

**Customer Communication**:
- Initial request submitted via dashboard.
- Admin response via support ticket or email within 5 days.
- If approved, payment reversal processed automatically.

---

### RW-REF-005: Gift Link Expiration During Refund

**Rule**: If a refund is processed and the gift has already been viewed, the exisiting link is preserved/deleted based on the refund reason:
- **Integrity violation**: Gift link invalidated after refund.
- **Payment error**: Gift may be kept (option to downgrade to free).

---

## 4. User & Account Management Rules

### RW-USR-001: Age Verification

**Rule**: OBocas is an adult-oriented platform (18+).

**Enforcement**:
1. Terms of service required on registration with checkbox confirming age.
2. Robust enough to meet COPPA/GDPR thresholds in absence of explicit date of birth collection.

---

### RW-USR-002: Account Deletion Policy

**Rule**: Users may request account deletion, but must be notified that:
1. Order history remains for tax/compliance purposes.
2. Any active orders cannot be deleted permanently until completed.
3. Support tickets remain accessible for legal hold period.

**Process**:
1. User confirms deletion request with reason.
2. Admin reviews (can be flagged as super admin bypass).
3. Account status marked "deleted". Personal data can be archived or purged per retention policy.

---

### RW-USR-003: Email Verification Requirement

**Rule**: Email verification is required before accessing full account capabilities.

**Enforced Flow**:
1. User signs up.
2. Verification email sent with token.
3. Verification required before: Order history access, address saving, payment method saving.

---

### RW-USR-004: Session Timeout

**Rule**: Session expires after **30 minutes** of inactivity.

**Enforced Flow**:
1. Last user activity timestamp tracked.
2. After 30 minutes of inactivity, session cookies invalidated.
3. Redirected to login page.

---

## 5. Gift & Sharing Rules

### RW-GRS-001: Gift Access Period

**Rule**: Purchased gifts remain accessible to recipients via link for **90 days** from first view.

**Entry Point**:
1. First view timestamp (`first_view_at`) triggers 90-day countdown.
2. After expiration, link shows: "This gift link has expired."

**Business Justification**:
- Balances value delivery with preventing perpetual access and bandwidth usage.

---

### RW-GRS-002: Gift Slug Lifetime

**Rule**: Gift slugs are non-reusable, non-deletable for compliance, but become inactive after the gift access period ends.

**Storage Consideration**:
- Slug entry in database remains but marks gift instance as "expired."
- Slugs never reused to prevent link re-linking attacks.

---

### RW-GRS-003: WhatsApp Message Format (Multilingual)

**Rule**: WhatsApp sharing must include:
1. Customizable recipient message
2. Gift link
3. Signature (optionally sender name)
4. All text rendered in user's selected language (AR/EN/BN)

**Format — Arabic (RTL)**:
```
عزيزي {recipient_name},

في هذا اليوم المميز، لقد تلقيت هدية جميلة مليئة بالمحبة!

افتح هديتك هنا:
{gift_link}

مع كل محبتي وتقديري،

{sender_name}

🎴 رابط الهدية: {gift_link}
```

**Format — English (LTR)**:
```
Dear {recipient_name},

On this special day, you've received a beautiful gift filled with love!

Open your gift here:
{gift_link}

With all my love and appreciation,

{sender_name}

🎴 Gift Link: {gift_link}
```

**Format — Bengali (LTR)**:
```
প্রিয় {recipient_name},

এ সুন্দর বিশেষ দিনে হাসি নিয়ে নতুন একটি উপহার পেয়েছেন!

হাতে নিন এই সুন্দর প্রীতির গল্প:
{gift_link}

মনে রাখবেন, আমি আপনার প্রতি শ্রদ্ধা-

{sender_name}

🎴 গিফ্ট লিংক: {gift_link}
```

---

### RW-GRS-004: Multiple Recipients

**Rule**: Template allows one-link sharing, but receipt of the same exact gift link by multiple recipients doesn't generate duplicate content.

**User Handling**:
- The same link can be shared to multiple people simultaneously.
- Asset identification happens server-side during rendering based on template slug, not recipient identity.

---

### RW-GRS-005: Passcode Protection Enablement

**Rule**: Purchaser may opt-in for passcode protection per gift.

**Rules**:
1. Configured by admin default set (yes/no).
2. Optional per-gift setting.
3. 4-digit numeric PIN required to render gift content.
4. Wrong PIN attempts limited to 3 (locking after third failure).

---

## 6. Template Rules

### RW-TM-001: Template Positioning

**Rule**: Templates are initially categorized, not ranked.

**Future Work**: Template ranking/funnel placement may be affected by sales velocity, ratings, or admin promotion.

---

### RW-TM-002: Template Deactivation

**Rule**: Templates can be deactivated but not deleted (for record keeping and compliance).

**Deactivated Flow**:
- No longer appears in catalog.
- Existing orders and purchased gift links remain functional.
- Active status changes but template record persists.

---

### RW-TM-003: Template Pricing Rules

**Rule**: Template price is fixed at creation time.

**Price Trade Bible**:
- Free templates: allow user entry to platform.
- Standard templates: 40–99 SAR range.
- Premium templates: 99–199 SAR range.

---

### RW-TM-004: Reusable vs Consumable Templates

**Rule**: Digital gifts are reusable consumables.

**Implication**:
- Once purchased, a template retains all customization capabilities for the purchaser.
- Multiple gifts can be created from the same template by the purchaser.

---

### RW-TM-005: Template Customization Limits

**Rule**: No hard limit on customization fields by template; however, effective UI limitations enforce:
- Max 5 uploaded photos
- Max 500 characters (English) / 300 characters (Arabic) for messages
- Selected options from predefined theme options (no free text for colors/styles)

---

## 7. Inventory Rules

### RW-IN-001: Out of Stock Handling

**Rule**: Physical products marked "out of stock" are visible for information but are not purchasable.

**User Handling**:
1. Product page shows "Out of Stock - Notify When Available"
2. Admin can set stock levels manually (Beta scope).

---

### RW-IN-002: Virtual Virtual Inventory

**Rule**: Digital products have virtual inventory with no storage limits.

**Implications**:
- No "low stock" warnings for digital templates.
- All digital purchases go through.

---

## 8. Order & Transaction Rules

### RW-OR-001: Order Status Lifecycle

**Order Status Flow**:
```
pending → paid → (fulfillment steps)
```

**Status Transition Rules**:
| From | To | Trigger |
| :--- | :--- | :--- |
| pending | paid | Payment gateway confirms successful transaction |
| paid | refunded | Admin initiates refund via admin dashboard |
| paid | canceled | Administrator denies request (no payment) |

---

### RW-OR-002: Guest vs Registered Order Separation

**Rule**: Guest orders are stored with `user_id` set to `NULL`.

**Implications**:
- Guest users have no dashboard view for these orders without email verification.
- Guest orders may be migrated to registered accounts if the user logs in with same email later.

---

### RW-OR-003: Combining Incomplete Orders

**Rule**: A payment attempt can be made only once per order.

**Why**: Security and prevent duplicate transaction processing.

---

### RW-OR-004: Coupon Usage Limits

**Rule**: Each coupon has a `usage_limit` field.

**Enforcement**:
1. Each redemption checks remaining count.
2. When 0 used, coupon displays "No longer available" in checkout.

---

### RW-OR-005: Coupon Per-User Limit

**Optional Rule** (undecided):
- Either: Each coupon can be used once per user (encourages sharing with new users)
- Or: Any user can use a coupon as many times as limits allow

**Decision Required**: Check with business stakeholder preference.

---

## 9. Customer Support Rules

### RW-CS-001: Support Ticket Automation

**Rule**: When order status changes (e.g., refund processed), support ticket owner is auto-notified.

**例外 (Exception)**: Non-transactional tickets (product feedback, 建议) do not auto-notify staff.

---

### RW-CS-002: Support Ticket Response Time

**Rule**: Admins should attempt to respond to support tickets within 48 hours.

**Failure Handling**: If no response, Super Admin can escalate.

---

## 10. Business Integration Rules

### RW-BI-001: Payment Webhook Acknowledgement

**Rule**: Payment gateway webhooks must be acknowledged immediately.

**Business Rule**: If webhook processing fails (e.g., timeout), the system retries and logs the failure for delay replenishment.

---

### RW-BI-002: Order Validation After Webhook

**Rule**: Upon successful payment webhook:
1. Order status set to "paid"
2. Gift link generated instantly
3. Confirmation email sent
4. Transaction details recorded in order record (gateway transaction ID)

---

## 11. Data Retention Rules

| Data Type | Retention Policy |
| :--- | :--- |
| User IDs / Login data | Permitted GDPR 3+ year retention |
| Order records | Indefinite (business analytics and tax compliance) |
| Gift instance links | 90 days active; then expirational blocked |
| Uploaded photos | Stored indefinitely with templates; customers may delete from user dashboard |
| Session data | Cleared after 30 minutes inactivity |

---

**Note**: All named rules above are subject to obocas.com Terms of Service and may be updated per legal requirements.

**Next Phase**: Database schema designs will enforce these rules via transaction management and constraints.
