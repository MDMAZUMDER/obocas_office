# OBocas.com – User Flow Diagrams

---

## 1. First-Time Visitor Journey
```mermaid
flowchart TD
    Start([Visitor Enters]) --> Home[Homepage]
    Home --> Market{Country / Language Chosen?}
    Market -->|No| Pick[Select Country & Language Modal]
    Pick --> Home
    Market -->|Yes| Cat[Browse Gift Categories]
    Cat --> Type{Digital or Physical?}
    Type -->|Digital| Dig[View Interactive Digital Gifts]
    Type -->|Physical| Phys[View Curated Physical Gifts]
    Dig --> Detail[Product / Template Detail Page]
    Phys --> Detail
    Detail --> Action{Action}
    Action -->|Customize| Personalize[Start Gift Customization]
    Action -->|Buy Now| Cart[Add to Cart]
```

---

## 2. Digital Gift Creation & Preview
```mermaid
flowchart TD
    Select[Select Template] --> Info[Enter Sender & Recipient Info]
    Info --> Msg[Write Custom Message]
    Msg --> Media[Upload Photos/Audio]
    Media --> Options[Customize Theme & Colors]
    Options --> Prev[Interactive Live Preview]
    Prev --> Satisfied{Satisfied?}
    Satisfied -->|No| Info
    Satisfied -->|Yes| Intent{Intent?}
    Intent -->|Save for Later| Draft[Save to User Drafts]
    Intent -->|Checkout| AddCart[Add Customized Gift to Cart]
```

---

## 3. Checkout Decision Flow (Digital, Physical, Mixed)
```mermaid
flowchart TD
    Cart[Shopping Cart] --> Auth{Logged In?}
    Auth -->|No| Login[Login / Quick Register]
    Login --> Cart
    Auth -->|Yes| TypeCheck{Cart Contents}
    TypeCheck -->|Digital Only| DigFlow[Select Delivery Mode: Now / Scheduled]
    TypeCheck -->|Physical Only| PhysFlow[Enter Shipping Address & Select Carrier]
    TypeCheck -->|Mixed Cart| MixedFlow[Handle Shipping + Digital Delivery Mode]
    
    DigFlow --> Summary[Order Summary + Tax Calc]
    PhysFlow --> Summary
    MixedFlow --> Summary
    
    Summary --> Pay[Initiate Payment]
    Pay --> Result{Payment Gateway Callback}
    Result -->|Failure| RetryPay[Payment Failed: Retry or Change Method]
    Result -->|Success (Verified)| Fulfill[Trigger Fulfillment Workflows]
```

---

## 4. Recipient Experience Flow
```mermaid
flowchart TD
    Link[Recipient Opens Gift Link] --> Security{Access Code Required?}
    Security -->|Yes| CodeEntry[Enter Verification Code]
    CodeEntry --> Envelope[Virtual Envelope / Unboxing Animation]
    Security -->|No| Envelope
    Envelope --> Reveal[Personalized Message Reveal]
    Reveal --> MediaGallery[Interactive Photo Gallery]
    MediaGallery --> Extras[Interactive Elements / Music]
    Extras --> Actions[Save Gift / Reply to Sender]
```
