# OBocas.com – MVP Roadmap & Launch Plan

---

## 1. Development Stages

| Stage | Title | Scope | Handover Requirements |
| :--- | :--- | :--- | :--- |
| **Stage 1** | PRD & Planning | Product requirements, architecture, documentation | Signed-off PRD + approved architecture decisions |
| **Stage 2** | Database & Backend | Supabase PostgreSQL setup, RLS policies, edge functions | Deployed, tested schema with structural data OK |
| **Stage 3** | Core Frontend | Homepage, template library, personalization editor | Functional on Arabic RTL, English LTR, and Bengali LTR |
| **Stage 4** | Payment & E-Commerce | Checkout flow, payment gateway integration | Completed working transaction for test orders |
| **Stage 5** | Admin Dashboard | Order management, product management | Admin can access and process orders |
| **Stage 6** | Testing & QA | Functional testing, edge case testing | All critical bugs fixed, pass acceptance criteria |
| **Stage 7** | Deploy & Launch | Production deployment, domain setup, payment gateway live | Platform live at obocas.com with physical product catalog |

---

## 2. MVP Feature Set

### 2.1 Core MVP Features (Must Have)

| Module | Feature | Implementation Priority |
| :--- | :--- | :--- |
| **Homepage** | Hero, banner carousel, language toggle | Phase 3 |
| **Navigation** | Header + footer + categories | Phase 3 |
| **Template Library** | 50 templates, categories, preview | Phase 3–4 |
| **Personalization** | Names, messages, photos, live preview | Phase 3–4 |
| **Gift Delivery** | Private link, QR, WhatsApp share | Phase 4 |
| **Checkout** | Guest checkout, 1 payment method | Phase 4 |
| **Customer Dashboard** | My orders, My gifts, refund request | Phase 5 |
| **Admin Dashboard** | Order view, refund process | Phase 5 |
| **Refund Policy** | Admin enables refunds | Phase 5 |
| **Email Receipts** | Supabase Email sending | Phase 5 |
| **Security** | Auth, sessions, HTTPS | Ongoing |
| **Localization** | Arabic (RTL), English (LTR), Bengali (LTR) — all components | Phase 3–4 |
| **Currency Support** | SAR (Saudi Arabia), BDT (Bangladesh) | Phase 4 |

### 2.2 Should Have (Assisted MVP)

| Feature | Status | Launch Window |
| :--- | :--- | :--- |
| Template favorites (wishlist) | Optional | Post-launch |
| Email optional send on purchase | Optional | Post-launch |
| Wishlist (Saved Addresses) | Optional | Post-launch |

---

## 3. Development Timeline (Estimated)

| Week | Phase | Focus |
| :--- | :--- | :--- |
| 1 | Stage 1 | PRD finalization, stakeholder revision |
| 2 | Stage 2 | Database schema design, Supabase setup, initial migration |
| 3 | Stage 2 | RLS policies, seed data setup |
| 4 | Stage 3 | Frontend scaffolding (Next.js, Tailwind), base app structure |
| 5–6 | Stage 3 | Homepage, template library, personalization editor |
| 7 | Stage 3 | RTL/LTR implementation (Arabic RTL, English LTR, Bengali LTR) |
| 8 | Stage 4 | Checkout flow, frontend payment integration |
| 9 | Stage 4 | Payment gateway integration (Razorpay/Moyasar) |
| 10 | Stage 5 | Customer dashboard, admin dashboard |
| 11 | Stage 5 | Email notifications setup |
| 12 | Stage 6 | QA testing, bug fixes, acceptance testing |
| 13 | Stage 7 | Production deployment, domain setup |
| 14 | Launch | Payment gateway go-live, marketing launch |

**Total Estimated Time**: 3–4 months from PRD approval to launch

---

## 4. Resource Requirements

### 4.1 Development Team

| Role | Number | Primary Responsibilities |
| :--- | :--- | :--- |
| Frontend Developer | 1 | React/Next.js, component library, RTL |
| Backend/Fullstack Developer | 1 | Supabase integration, Edge Functions, Auth |
| Designer/UI | 1 | Premium interface design, template UI |
| QA Engineer | 0.25 | Test cases, coordination with dev team |

---

### 4.2 Technical Stack (Locked for MVP)

| Layer | Technology |
| :--- | :--- |
| Frontend | Next.js 15+ (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Payments | Razorpay / Moyasar |
| Email | Supabase Email or SendGrid |
| Analytics | Google Analytics 4 (optional) |
| Hosting | Vercel (target) |
| DNS | Saudi domain registrar (local recommended) |

---

### 4.3 Third-Party Services

| Service | Status | Cost (Estimate) |
| :--- | :--- | :--- |
| Supabase (Heroku) | Required | ~25 USD/month (Basic) |
| Vercel Hosting | Required | Free tier or 20 USD/month (Pro) |
| Email Service | Required | Supabase Email: Free tier; SendGrid 0-15 USD depending on volume |
| Payment Gateway | Required | Transaction fees only (1.98%+2.5 per transaction) |
| Domain | Required | ~200 SAR/year renewal |
| CDN | Required | Vercel Global Edge Network |
| Accelerated Mobile Pages (AMP) | Optional | Not required for MVP |

---

## 5. Go-to-Market Plan

### 5.1 Pre-Launch

| Activity | Timeline |
| :--- | :--- |
| Secure obocas.com domain | 2 weeks before launch |
| Set up production environment, payment gateway test | 1 week before launch |
| Load test entire user flow (purchasing) | 1 week before launch |
| Initiate WhatsApp business verification (optional) | 2 weeks before launch |
| Verify Arabic/Bengali translations across all user flows | 1 week before launch |
| Configure payment gateways for SAR (Saudi) and BDT (Bangladesh) | 1 week before launch |

### 5.2 Launch

| Activity | Timing |
| :--- | :--- |
| Platform live at obocas.com | Day 1 |
| Payment gateway go-live | Day 1 |
| Email from OBocas welcome (to those who register) | Day 1–3 |
| Initial WhatsApp campaign to existing customer base | Day 7 |
| Social media promotion | Ongoing |

### 5.3 Post-Launch KPIs

| Metric | Target Day 90 |
| :--- | :--- |
| Daily Visitors | 500+ |
| Conversion Rate | 4%+ |
| Monthly Revenue | 30,000+ SAR |
| Active Digital Gift Links | 1,200+ |
| User Referral Rate | 15%+ |

---

## 6. Post-MVP Enhancement Roadmap

### Phase 2 (Months 4–6)

| Enhancement | Description | Business Value |
| :--- | :--- | :--- |
| **Video Templates** | Video upload and playback within templates | Premium revenue stream |
| **User Wishlist** | Allow saving favorite templates | Upsell to purchase |
| **Hybrid Orders** | Combined checkout for digital + physical gifts | Increased order value |
| **SMS Notifications** | Delivery updates for physical gifts | Better customer experience |
| **More Physical Products** | Expand catalog to 20+ items | Physical revenue stream |

### Phase 3 (Months 6–9)

| Enhancement | Description | Business Value |
| :--- | :--- | :--- |
| **Subscription Mode** | Monthly subscription for unlimited gifts | Recurring revenue |
| **Template Marketplace** | User-created template licensing | Ecosystem expansion |
| **Bulk Order Portal** | Corporate login with invoice billing | B2B clients |
| **Advanced Analytics** | Export reports, conversion funnel | Data-driven decisions |

### Phase 4 (Months 12+)

| Enhancement | Description | Business Value |
| :--- | :--- | :--- |
| **Premium Analytics** | Customer retention insights, revenue forecasting | Better revenue management |
| **NFT Gift Collectibles** | Blockchain-gift concept for special templates | Niche revenue stream |

---

## 7. Risk Mitigation

| Risk | Probability | Impact | Mitigation |
| :--- | :--- | :--- | :--- |
| **Payment Gateway Issues** | Medium | High | Plan for alternative (PayTabs) |
| **Supply Chain Delays (Physical)** | Medium | Medium | Build inventory buffer at launch |
| **High Cart Abandonment** | High | High | A/B test checkout fields, consider guest-only with basic info |
| **Low UAE/Temp Conversion** | Medium | Medium | Start with Saudi market, iterate based on feedback |
| **Legal/Compliance** | Low | Critical | Consult with legal specialist on KSA e-commerce laws |

---

## 8. Go/No-Go Criteria (Launch Approval)

| Criterion | Threshold | Decision Basis |
| :--- | :--- | :--- |
| Digital Gift Creation Flow | Fully functional | Manual smoke test of creation-to-gift-link |
| Checkout Flow | Works for test orders | Successful test transaction |
| Guest Checkout | Present for non-registered users | Account creation optional |
| RTL Support | Arabic switching works | Live Arabic RTL preview |
| Bengali Support | Bengali switching works | Live Bengali LTR preview |
| Multi-language Toggle | All 3 languages work | Toggle tested across all pages |
| Currency Switching | SAR/BDT independent of language | Manual test of currency selection |
| Mobile Experience | Optimized for phone screens | Manual mobile + responsive test |
| Payment Callback | Payment webhook tested | Recorded gateway transaction ID |
| Gift Link Delivery | Link generated after payment | Direct link copy verified |

**Go**: All criteria met.

**No-Go**: Major failure in business logic or critical security flaw.

**Soft Launch**: If one or two minor issues present, launch with a note for in-app updates.

---

## 9. Post-Launch Monitoring

| Metric | Source | Frequency |
| :--- | :--- | :--- |
| Daily visitors | Google Analytics | Real-time |
| Order success rate | Payment gateway logs | Real-time |
| Cart abandonment rate | Checkout flow analytics | Per day |
| Review ratings | Product reviews (if implemented) | Weekly |
| Refund rate | Admin dashboard | Weekly |

---

## 10. Continuous Improvement Loop

| Iteration | Focus | Trigger |
| :--- | :--- | :--- |
| **1 (Weeks 1–2)** | Core friction issues | Customer support feedback |
| **2 (Weeks 4–6)** | Template usage analysis | Which templates get purchased most |
| **3 (Months 3–4)** | Mobile UX optimization | User behavior analytics |
| **4 (Months 6+)** | Market expansion | Multiple KSA city distribution, regional expansion |
