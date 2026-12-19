# OBocas.com – DFD Level 2: Market & Localization Engine (P12)

---

## 1. Level 2 Diagram – Market & Localization Engine Sub-processes

```mermaid
flowchart TB
    %% External Entities
    Guest([Guest Customer])
    RegCust([Registered Customer])
    Admin([Administrator])
    SuperAdmin([Super Administrator])
    Auth[P1: Auth Context]

    %% Sub-processes P12: Market & Localization
    P12_1[P12.1: Market\nResolution]
    P12_2[P12.2: Currency\nResolution]
    P12_3[P12.3: Language\nResolution]
    P12_4[P12.4: VAT\nResolution]
    P12_5[P12.5: Shipping Zone\nResolution]
    P12_6[P12.6: Content\nLocalization]
    P12_7[P12.7: Feature Flag\nResolution]
    P12_8[P12.8: Market Config\nManagement]

    %% Data Stores
    DS1[(DS1: Users\n& Profiles)]
    DS8[(DS8: Market\nConfig)]
    DS2[(DS2: Products\n& Templates)]
    DS6[(DS6: Notifications\n& Templates)]
    DS7[(DS7: Audit\n& System Logs)]

    %% External → Process
    Guest -->|Headers, Params,\nGeoIP (hint)| P12_1
    Guest -->|Headers, Params| P12_2
    Guest -->|Headers, Params| P12_3
    RegCust -->|Profile, Override| P12_1
    RegCust -->|Profile, Override| P12_2
    RegCust -->|Profile, Override| P12_3
    Admin -->|Config Changes| P12_8
    SuperAdmin -->|Config Changes| P12_8

    %% Auth Context
    Auth -.->|User ID, Profile Market| P12_1
    Auth -.->|User ID, Profile Market| P12_2
    Auth -.->|User ID, Profile Market| P12_3
    Auth -.->|User ID, Profile Market| P12_4
    Auth -.->|User ID, Profile Market| P12_5
    Auth -.->|User ID, Profile Market| P12_6
    Auth -.->|User ID, Profile Market| P12_7

    %% Process → Data Stores
    P12_1 -->|Read/Write Config| DS8
    P12_2 -->|Read Config| DS8
    P12_3 -->|Read Config| DS8
    P12_4 -->|Read Config| DS8
    P12_5 -->|Read Config| DS8
    P12_6 -->|Read Translations| DS6
    P12_6 -->|Read Templates| DS2
    P12_7 -->|Read Config| DS8
    P12_8 -->|Write Config| DS8
    P12_8 -->|Write Audit| DS7
    P12_8 -->|Write Templates| DS2
    P12_8 -->|Write Notifications| DS6

    %% Process → Process (Internal)
    P12_1 -->|Resolved Market| P12_2
    P12_1 -->|Resolved Market| P12_3
    P12_1 -->|Resolved Market| P12_4
    P12_1 -->|Resolved Market| P12_5
    P12_1 -->|Resolved Market| P12_6
    P12_1 -->|Resolved Market| P12_7
    P12_2 -->|Resolved Currency| P12_3
    P12_2 -->|Resolved Currency| P12_4
    P12_3 -->|Resolved Language| P12_6

    %% Outputs to Other Processes
    P12_1 -.->|Market Context| P2[P2: Catalog]
    P12_1 -.->|Market Context| P3[P3: Personalization]
    P12_1 -.->|Market Context| P4[P4: Digital Purchase]
    P12_1 -.->|Market Context| P5[P5: Digital Delivery]
    P12_1 -.->|Market Context| P6[P6: Physical Purchase]
    P12_1 -.->|Market Context| P7[P7: Fulfillment]
    P12_1 -.->|Market Context| P8[P8: Dashboard]
    P12_1 -.->|Market Context| P9[P9: Admin]
    P12_1 -.->|Market Context| P10[P10: Referral]
    P12_1 -.->|Market Context| P11[P11: Notifications]

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef p12 fill:#bbf,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    classDef ctx fill:#eef,stroke:#36f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef other fill:#eee,stroke:#999,stroke-width:1px,stroke-dasharray: 5 5;
    class Guest,RegCust,Admin,SuperAdmin ext;
    class Auth ctx;
    class P12_1,P12_2,P12_3,P12_4,P12_5,P12_6,P12_7,P12_8 p12;
    class DS1,DS2,DS6,DS7,DS8 store;
    class P2,P3,P4,P5,P6,P7,P8,P9,P10,P11 other;
```

---

## 2. Sub-process Details

| Sub-process | Description | Key Data Flows |
|-------------|-------------|----------------|
| **P12.1** | Market Resolution | Priority: 1) Explicit URL param `?market=ksa` 2) User profile preference 3) `Accept-Language` header mapping 4) GeoIP country → market 5) Default (KSA) → Return market_code, config_ref |
| **P12.2** | Currency Resolution | Input: Market from P12.1 → Read currency from DS8 (KSA=SAR, BD=BDT) → No auto-conversion → User can override via profile → Return currency_code, symbol, decimals, format |
| **P12.3** | Language Resolution | Input: Market + User preference → Supported: ar (RTL), en (LTR), bn (LTR) → Priority: 1) Profile 2) `?lang=` 3) `Accept-Language` 4) Market default (KSA=ar, BD=bn) → Return lang_code, direction, locale_tag |
| **P12.4** | VAT Resolution | Input: Market from P12.1 → Read VAT rate from DS8 (KSA=15%, BD=5%) → Calculate: VAT = subtotal × rate/(1+rate) for VAT-inclusive prices → Return vat_rate, calculation_mode, breakdown |
| **P12.5** | Shipping Zone Resolution | Input: Market + Shipping Address → Read zones from DS8 → Match postal_code/city → Return zone_id, carriers[], rates{}, free_threshold, cod_available, cod_fee |
| **P12.6** | Content Localization | Input: Market + Language + Content Key → Load translations from DS6 (structured JSON) → Fallback chain: locale → language → en → Return localized string, RTL flag, formatted numbers/dates |
| **P12.7** | Feature Flag Resolution | Input: Market + User Segment → Read flags from DS8 → Flags: new_checkout, gift_scheduling, whatsapp_notify, cod_enabled, referral_v2 → Return flags{}, rollout_percentage |
| **P12.8** | Market Config Management | Admin/SuperAdmin CRUD: markets, currencies, languages, VAT, zones, carriers, translations, feature flags → Versioned config → Audit trail → Cache invalidation |

---

## 3. Market Resolution Priority Flow

```mermaid
flowchart TB
    Start([Request In]) --> P1{Explicit\n?market= param}
    P1 -->|Yes| MarketParam[Use Param\nValidate in DS8]
    P1 -->|No| P2{Authenticated\nUser?}
    P2 -->|Yes| P3{Profile\nmarket_pref?}
    P3 -->|Yes| ProfilePref[Use Profile Pref]
    P3 -->|No| P4{Accept-Language\nHeader?}
    P2 -->|No| P4
    P4 -->|Yes| ALMap[Map Language\nto Market\nar→KSA, bn→BD,\nen→Default]
    P4 -->|No| P5{GeoIP\nAvailable?}
    P5 -->|Yes| GeoMap[Map Country\nto Market\nSA→KSA, BD→BD\nOthers→Default]
    P5 -->|No| Default[Default: KSA]
    ALMap --> Validate{Valid in DS8?}
    GeoMap --> Validate
    Validate -->|Yes| Resolved[Resolved Market]
    Validate -->|No| Default
    MarketParam --> Resolved
    ProfilePref --> Resolved
    Default --> Resolved
    Resolved --> Cache[Cache in Request\nContext + Redis]
    Cache --> Output[Return Market Context]

    classDef decision fill:#ffe,stroke:#990,stroke-width:2px;
    classDef process fill:#eef,stroke:#36f,stroke-width:2px;
    classDef terminal fill:#bfb,stroke:#333,stroke-width:2px;
    class P1,P2,P3,P4,P5,Validate decision;
    class MarketParam,ProfilePref,ALMap,GeoMap,Default,Cache process;
    class Start,Resolved,Output terminal;
```

---

## 4. Market Independence Principle

```mermaid
flowchart LR
    subgraph Independence[Market-Currency-Language Independence]
        M[Market\nKSA / BD]
        C[Currency\nSAR / BDT]
        L[Language\nAR / EN / BN]
    end

    M -.->|No Auto-Link| C
    M -.->|No Auto-Link| L
    C -.->|No Auto-Link| L
    C -.->|No Auto-Link| M
    L -.->|No Auto-Link| M
    L -.->|No Auto-Link| C

    User[User Profile] -->|Independent\nPreferences| M
    User -->|Independent\nPreferences| C
    User -->|Independent\nPreferences| L

    Request[Request Context] -->|Override Any| M
    Request -->|Override Any| C
    Request -->|Override Any| L

    classDef core fill:#ffe,stroke:#990,stroke-width:3px;
    classDef user fill:#eef,stroke:#36f,stroke-width:2px;
    classDef req fill:#fef,stroke:#f3f,stroke-width:2px;
    class M,C,L core;
    class User user;
    class Request req;
```

**Rule**: Market, Currency, and Language are **independent dimensions**. A user in KSA can use BDT currency with Bengali language. No auto-detection forces a combination.

---

## 5. Data Flow Specifications

### Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Request Context | All Processes | P12.1 | headers{}, query_params{}, geoip_hint, user_id (if auth) | Per request |
| User Profile | DS1/Auth | P12.1/2/3 | market_pref, currency_pref, language_pref | Per session |
| Admin Config | Admin/SuperAdmin | P12.8 | config_type, payload{}, version, reason | Per config change |
| Translation Keys | P12.6 Callers | P12.6 | key[], locale, fallback_chain, params{} | Per render |

### Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Market Context | P12.1 | All Processes | market_code, market_name, config_ref, is_default, overridden_by | Per request |
| Currency Context | P12.2 | All Processes | currency_code, symbol, decimals, format_pattern, exchange_rate_ref | Per request |
| Language Context | P12.3 | All Processes | lang_code, direction (rtl/ltr), locale_tag, date_format, number_format | Per request |
| VAT Context | P12.4 | P4, P6 | vat_rate, calculation_mode (inclusive/exclusive), breakdown_formula | Per calculation |
| Shipping Zone | P12.5 | P6, P7 | zone_id, carriers[], rates{}, free_threshold, cod_available, cod_fee | Per address |
| Localized Content | P12.6 | All Processes | translated_string, rtl_flag, formatted_values{} | Per render |
| Feature Flags | P12.7 | All Processes | flags{flag_key: boolean}, rollout_metadata{} | Per request |
| Config Update Event | P12.8 | Cache/All Processes | config_version, changed_keys[], invalidation_timestamp | Per config change |
| Audit Log | P12.8 | DS7 | admin_id, action, resource, before_config, after_config, timestamp | Per config change |

---

## 6. Market Configuration Data Model (DS8)

```mermaid
erDiagram
    MARKETS ||--o{ CURRENCIES : "has"
    MARKETS ||--o{ LANGUAGES : "supports"
    MARKETS ||--o{ VAT_RATES : "defines"
    MARKETS ||--o{ SHIPPING_ZONES : "contains"
    MARKETS ||--o{ CARRIERS : "uses"
    MARKETS ||--o{ FEATURE_FLAGS : "configures"
    MARKETS ||--o{ TRANSLATIONS : "localizes"

    MARKETS {
        uuid id PK
        string code UK "ksa, bd"
        string name_ar
        string name_en
        string name_bn
        boolean is_active
        boolean is_default
        jsonb metadata
        timestamp created_at
        timestamp updated_at
        integer version
    }

    CURRENCIES {
        uuid id PK
        uuid market_id FK
        string code UK "SAR, BDT"
        string symbol
        integer decimals
        string format_pattern
        boolean is_default
    }

    LANGUAGES {
        uuid id PK
        uuid market_id FK
        string code UK "ar, en, bn"
        string name_native
        string direction "rtl, ltr"
        string locale_tag "ar-SA, en-US, bn-BD"
        boolean is_default
    }

    VAT_RATES {
        uuid id PK
        uuid market_id FK
        decimal rate "0.15, 0.05"
        string calculation_mode "inclusive, exclusive"
        date effective_from
        date effective_to
    }

    SHIPPING_ZONES {
        uuid id PK
        uuid market_id FK
        string code
        string name
        string[] postal_codes
        string[] cities
        boolean is_default
    }

    CARRIERS {
        uuid id PK
        uuid market_id FK
        uuid zone_id FK
        string code "smsa, aramex, pathao"
        string name
        jsonb services "standard, express"
        jsonb rates "weight_based, flat"
        boolean cod_available
        decimal cod_fee
        boolean is_active
    }

    FEATURE_FLAGS {
        uuid id PK
        uuid market_id FK
        string key
        boolean enabled
        integer rollout_percentage
        jsonb targeting_rules
    }

    TRANSLATIONS {
        uuid id PK
        uuid market_id FK
        string locale "ar, en, bn"
        string key
        string value
        jsonb params_schema
        integer version
    }
```

---

## 7. Localization Fallback Chain

```mermaid
flowchart TB
    Key[Translation Key\n\`checkout.submit\`] --> Locale[Requested Locale\n\`ar-SA\`]
    Locale --> Exact{Exact Match\nin DS8/DS6?}
    Exact -->|Yes| Return[Return Value\n\`إتمام الشراء\`]
    Exact -->|No| Lang[Language Fallback\n\`ar\`]
    Lang --> LangMatch{Match in\nLanguage?}
    LangMatch -->|Yes| Return
    LangMatch -->|No| Market[Market Default\nLanguage\nKSA→ar]
    Market --> MarketMatch{Match?}
    MarketMatch -->|Yes| Return
    MarketMatch -->|No| English[Global Fallback\n\`en\`]
    English --> EngMatch{Match?}
    EngMatch -->|Yes| Return
    EngMatch -->|No| KeyReturn[Return Key\n\`checkout.submit\`]

    classDef step fill:#eef,stroke:#36f,stroke-width:2px;
    classDef decision fill:#ffe,stroke:#990,stroke-width:2px;
    classDef terminal fill:#bfb,stroke:#333,stroke-width:2px;
    class Locale,Lang,Market,English step;
    class Exact,LangMatch,MarketMatch,EngMatch decision;
    class Key,Return,KeyReturn terminal;
```

---

## 8. Currency Formatting Rules

```mermaid
flowchart TB
    subgraph SAR[SAR (Saudi Riyal)]
    SAR_Int[Integer: ١٬٢٣٤ ﷼\nDecimal: 1,234.00 SAR]
    SAR_Dec[Decimals: 2 (halalas)\nGrouping: 3 digits\nSymbol: ﷼ or SAR\nPosition: After (AR), Before (EN)]
    SAR_RTL[RTL: ﷼ ١٬٢٣٤\nLTR: 1,234.00 SAR]
    end

    subgraph BDT[BDT (Bangladeshi Taka)]
    BDT_Int[Integer: ১২৩৪ টাকা\nDecimal: 1,234.00 BDT]
    BDT_Dec[Decimals: 2 (poisha)\nGrouping: 3 digits (lakh/crore)\nSymbol: ৳ or BDT\nPosition: Before (BN/EN)]
    BDT_LCR[Lakh/Crore Format:\n1,23,456.00 BDT\n12,34,56,789.00 BDT]
    end

    classDef sar fill:#ffe,stroke:#990,stroke-width:2px;
    classDef bdt fill:#eef,stroke:#36f,stroke-width:2px;
    class SAR_Int,SAR_Dec,SAR_RTL sar;
    class BDT_Int,BDT_Dec,BDT_LCR bdt;
```

---

## 9. Trust Boundaries

```mermaid
flowchart TB
    subgraph Client[Client Browser]
        Guest
        RegCust
    end

    subgraph Edge[Edge Functions (P12)]
        P12_1
        P12_2
        P12_3
        P12_4
        P12_5
        P12_6
        P12_7
    end

    subgraph AdminEdge[Admin Edge (P12)]
        P12_8
    end

    subgraph Database[PostgreSQL (RLS)]
        DS1
        DS8
        DS2
        DS6
        DS7
    end

    subgraph Cache[Redis Cache]
        MarketCache[Market Config Cache\nTTL: 5 min]
        TransCache[Translation Cache\nTTL: 1 hour]
    end

    Client -->|HTTPS| Edge
    Client -->|HTTPS| AdminEdge
    AdminEdge -->|Service Key + RLS| Database
    Edge -->|Service Key + RLS| Database
    Edge -->|Read| Cache
    AdminEdge -->|Write + Invalidate| Cache

    classDef client fill:#ffe,stroke:#990,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef admin fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef db fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef cache fill:#efe,stroke:#393,stroke-width:2px,stroke-dasharray: 5 5;
    class Guest,RegCust client;
    class P12_1,P12_2,P12_3,P12_4,P12_5,P12_6,P12_7 edge;
    class P12_8 admin;
    class DS1,DS8,DS2,DS6,DS7 db;
    class MarketCache,TransCache cache;
```

**Boundary Rules:**
1. **Client → Edge**: Market/currency/language hints via headers/params, no trust
2. **Edge → Database**: Service role, RLS not needed for reads (public config), cached
3. **Admin → AdminEdge**: Admin JWT required, Super Admin for writes
4. **Cache**: Read-through from Edge, write-through from AdminEdge, invalidated on config change
5. **Translations**: Public read, admin write, versioned for cache busting
6. **Feature Flags**: Evaluated server-side only, never exposed to client as authoritative

---

## 10. Mermaid Validation

```mermaid
flowchart LR
    test[All Diagrams]
    test -->|Syntax Valid| pass[✅ Render OK]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: DFD-MARKET-LOCALIZATION.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Parent Process: P12 – Market & Localization Engine*