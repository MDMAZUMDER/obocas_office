# OBocas.com – Gift Recipient Experience

---

## 1. Recipient Journey Flow

```mermaid
flowchart TD
    Start[Receive Gift Link] --> Open[Open Private Slug]
    Open --> Auth{Private Verification?}
    Auth -->|No| Landing[Gift Introduction/Envelope]
    Auth -->|Yes| Verify[SMS/Email OTP Verification]
    Verify --> Landing
    Landing --> Anim[Interactive Animation/Opening]
    Anim --> Content[Personal Message & Media Gallery]
    Content --> Interaction[Interactive Elements/Hidden Messages]
    Interaction --> End[Add to Own Account / Reply]
```

---

## 2. Experience Principles

1. **Accessibility**: No account required. The secure `slug` is the access token.
2. **Privacy**: Access is isolated. Recipient cannot see the buyer's credit card info or account details.
3. **Immersive UI**: The "Opening" sequence is highly animated, replicating the experience of unboxing or opening a physical card.
4. **Mobile First**: 90%+ of recipients are expected to view on mobile (WhatsApp delivery).

---

## 3. Detailed Step Analysis

### Verification (P5.7)
- If the sender enabled `Private Access`, the recipient must enter a code sent to their phone/email before the gift content is revealed.
- Rate limiting applied to prevent brute-force on slug/OTP.

### Presentation
- **Envelope/Package Stage:** First visual contact. Interactive element (click to open).
- **Reveal Stage:** Personalized message displayed with thematic animations.
- **Gallery Stage:** High-resolution photo/video gallery with scroll/swipe.
- **Interactions:** Hidden "scratch-off" messages, confetti effects, music triggers.

---

## 4. Expiration & Availability Rules

- **Access Period:** Default 1 year from delivery, unless otherwise specified by buyer.
- **Revocation:** Buyer can disable link via their dashboard (P5.8).
- **Slug Expiration:** Once a slug is expired, it returns an `E3002: Gift Expired` error.
