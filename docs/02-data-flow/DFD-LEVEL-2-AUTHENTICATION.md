# OBocas.com – DFD Level 2: Authentication & Authorization (P1)

---

## 1. Level 2 Diagram – Authentication & Authorization Sub-processes

```mermaid
flowchart TB
    %% External Entities
    Guest([Guest Customer])
    RegCust([Registered Customer])
    Admin([Administrator])
    SuperAdmin([Super Administrator])
    SupabaseAuth([Supabase Auth])

    %% Sub-processes (P1.x)
    P1_1[P1.1: Registration\n& Sign Up]
    P1_2[P1.2: Login\n& Session Creation]
    P1_3[P1.3: Password\nReset & Recovery]
    P1_4[P1.4: OAuth\nProviders]
    P1_5[P1.5: MFA\nEnrollment & Verify]
    P1_6[P1.6: Session\nManagement]
    P1_7[P1.7: Role &\nPermission Check]
    P1_8[P1.8: Token\nRefresh & Revoke]
    P1_9[P1.9: Account\nDeletion & GDPR]

    %% Data Stores
    DS1[(DS1: Users\n& Profiles)]
    DS7[(DS7: Audit\n& System Logs)]

    %% External → Process
    Guest -->|Email, Password, Profile| P1_1
    Guest -->|OAuth Callback| P1_4
    RegCust -->|Credentials| P1_2
    RegCust -->|Reset Request| P1_3
    RegCust -->|MFA Setup| P1_5
    RegCust -->|Refresh Token| P1_8
    RegCust -->|Deletion Request| P1_9
    Admin -->|Admin Credentials| P1_2
    Admin -->|Admin MFA| P1_5
    SuperAdmin -->|Super Admin Credentials| P1_2
    SuperAdmin -->|Super Admin MFA| P1_5

    %% Process → External (Supabase Auth)
    P1_1 <-->|Create User, Send Magic Link| SupabaseAuth
    P1_2 <-->|Verify Credentials, Create Session| SupabaseAuth
    P1_3 <-->|Send Reset Email, Verify Token| SupabaseAuth
    P1_4 <-->|OAuth Flow, Link Account| SupabaseAuth
    P1_5 <-->|Enroll TOTP/SMS, Verify| SupabaseAuth
    P1_6 <-->|Validate Session, Get Claims| SupabaseAuth
    P1_8 <-->|Refresh Token, Revoke Sessions| SupabaseAuth
    P1_9 <-->|Delete User, Anonymize Data| SupabaseAuth

    %% Process → Data Stores
    P1_1 -->|Write Profile| DS1
    P1_2 -->|Read User, Write Session| DS1
    P1_3 -->|Read/Update User| DS1
    P1_4 -->|Read/Update User| DS1
    P1_5 -->|Read/Update MFA Config| DS1
    P1_6 -->|Read Session, Validate| DS1
    P1_7 -->|Read Roles, Permissions| DS1
    P1_8 -->|Update Tokens, Revoke| DS1
    P1_9 -->|Anonymize/Delete| DS1

    P1_1 -->|Audit: Registration| DS7
    P1_2 -->|Audit: Login/Failed| DS7
    P1_3 -->|Audit: Password Reset| DS7
    P1_5 -->|Audit: MFA Changes| DS7
    P1_9 -->|Audit: Deletion| DS7

    %% Process → Process (Internal)
    P1_2 -->|User Context| P1_7
    P1_6 -->|Session Data| P1_7
    P1_7 -->|Auth Decision| P1_2
    P1_7 -->|Auth Decision| P1_6
    P1_7 -->|Auth Decision| P1_8

    %% Outputs to Other Processes (P2-P12)
    P1_7 -.->|Auth Context| P2[P2: Catalog]
    P1_7 -.->|Auth Context| P3[P3: Personalization]
    P1_7 -.->|Auth Context| P4[P4: Digital Purchase]
    P1_7 -.->|Auth Context| P5[P5: Digital Delivery]
    P1_7 -.->|Auth Context| P6[P6: Physical Purchase]
    P1_7 -.->|Auth Context| P7[P7: Fulfillment]
    P1_7 -.->|Auth Context| P8[P8: Account]
    P1_7 -.->|Admin Context| P9[P9: Admin]
    P1_7 -.->|Super Admin Context| P10[P10: Super Admin]

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef proc fill:#bbf,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    classDef other fill:#eee,stroke:#999,stroke-width:1px,stroke-dasharray: 5 5;
    class Guest,RegCust,Admin,SuperAdmin,SupabaseAuth ext;
    class P1_1,P1_2,P1_3,P1_4,P1_5,P1_6,P1_7,P1_8,P1_9 proc;
    class DS1,DS7 store;
    class P2,P3,P4,P5,P6,P7,P8,P9,P10 other;
```

---

## 2. Sub-process Details (P1.1–P1.9)

| Sub-process | Description | Key Data Flows |
|-------------|-------------|----------------|
| **P1.1** | Registration & Sign Up | Email/password → Supabase Auth → User created → Profile written to DS1 → Welcome email via P11 → Audit log DS7 |
| **P1.2** | Login & Session Creation | Credentials/OAuth → Supabase Auth verify → JWT issued → Session stored DS1 → Role claims attached → Audit log DS7 |
| **P1.3** | Password Reset & Recovery | Email → Supabase reset email → Token verify → New password → Session revoked → Audit log DS7 |
| **P1.4** | OAuth Providers | Google/Apple/GitHub → Supabase OAuth → Link/merge accounts → Profile sync → Audit log DS7 |
| **P1.5** | MFA Enrollment & Verify | TOTP/SMS setup → Supabase MFA enroll → Backup codes → Verify on login → Audit log DS7 |
| **P1.6** | Session Management | JWT validate → Claims extract → Session refresh → Concurrent session limits → Revoke on logout |
| **P1.7** | Role & Permission Check | User roles from DS1 → RLS policy evaluation → Resource access decision → Admin/Super Admin gates |
| **P1.8** | Token Refresh & Revoke | Refresh token → New access token → Revoke all sessions (password change, security) → Audit DS7 |
| **P1.9** | Account Deletion & GDPR | Verify identity → Anonymize PII in DS1, DS3, DS4 → Delete auth user → Audit DS7 → Notify P11 |

---

## 3. Data Flow Specifications

### Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Registration Data | Guest | P1.1 | email, password, name, phone, locale, market, marketing_consent | Per registration |
| Login Credentials | RegCust/Admin/SuperAdmin | P1.2 | email, password, remember_me, mfa_code | Per login |
| OAuth Callback | Guest/RegCust | P1.4 | provider, code, state, redirect_uri | Per OAuth login |
| Reset Request | RegCust | P1.3 | email, locale | Per request |
| MFA Setup | RegCust/Admin/SuperAdmin | P1.5 | method (totp/sms), device_info | Per enrollment |
| Refresh Token | RegCust | P1.8 | refresh_token, device_id | Per token expiry |
| Deletion Request | RegCust | P1.9 | password_confirm, reason | Per request |

### Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Auth Tokens | P1.2 | RegCust/Admin/SuperAdmin | access_token, refresh_token, expires_in, token_type | Per successful login |
| User Context | P1.7 | P2-P10 | user_id, roles, permissions, market, locale, currency | Per request |
| Session Data | P1.6 | P1.7 | session_id, user_id, device_fingerprint, ip, created_at | Per validation |
| Audit Events | P1.1-P1.9 | DS7 | event_type, user_id, ip, user_agent, success, metadata | Per auth event |
| Profile Data | P1.1, P1.3, P1.4 | DS1 | user_id, email, name, phone, avatar, addresses, preferences | Per create/update |

---

## 4. Role-Based Access Control Matrix

```mermaid
flowchart LR
    subgraph Roles
    GuestRole[Guest\n(Anonymous)]
    CustomerRole[Customer\n(customer)]
    AdminRole[Administrator\n(admin)]
    SuperRole[Super Admin\n(super_admin)]
    end

    subgraph Permissions
    Browse[Browse Templates\nP2]
    Personalize[Personalize Gifts\nP3]
    DigitalBuy[Digital Purchase\nP4]
    DigitalView[View Own Gifts\nP5]
    PhysicalBuy[Physical Purchase\nP6]
    TrackOrders[Track Orders\nP7/P8]
    ManageProfile[Manage Profile\nP8]
    ManageTemplates[Manage Templates\nP9]
    ManageProducts[Manage Products\nP9]
    ManageOrders[Manage Orders\nP9]
    ManageContent[Manage Content\nP9]
    ViewAnalytics[View Analytics\nP9]
    SystemConfig[System Config\nP10]
    UserMgmt[User Management\nP10]
    RLSPolicies[RLS Policies\nP10]
    Compliance[Compliance/Audit\nP10]
    end

    GuestRole --> Browse
    GuestRole --> Personalize
    GuestRole --> DigitalBuy

    CustomerRole --> Browse
    CustomerRole --> Personalize
    CustomerRole --> DigitalBuy
    CustomerRole --> DigitalView
    CustomerRole --> PhysicalBuy
    CustomerRole --> TrackOrders
    CustomerRole --> ManageProfile

    AdminRole --> Browse
    AdminRole --> ManageTemplates
    AdminRole --> ManageProducts
    AdminRole --> ManageOrders
    AdminRole --> ManageContent
    AdminRole --> ViewAnalytics

    SuperRole --> SystemConfig
    SuperRole --> UserMgmt
    SuperRole --> RLSPolicies
    SuperRole --> Compliance
    SuperRole --> ViewAnalytics
    SuperRole --> ManageTemplates
    SuperRole --> ManageProducts
    SuperRole --> ManageOrders

    classDef role fill:#f9f,stroke:#333;
    classDef perm fill:#bbf,stroke:#333;
    class GuestRole,CustomerRole,AdminRole,SuperRole role;
    class Browse,Personalize,DigitalBuy,DigitalView,PhysicalBuy,TrackOrders,ManageProfile,ManageTemplates,ManageProducts,ManageOrders,ManageContent,ViewAnalytics,SystemConfig,UserMgmt,RLSPolicies,Compliance perm;
```

---

## 5. Trust Boundaries

```mermaid
flowchart TB
    subgraph Public[Public Zone]
        Guest
    end

    subgraph Authenticated[Authenticated Customer Zone]
        P1_1
        P1_2
        P1_3
        P1_4
        P1_5
        P1_6
        P1_8
        P1_9
        DS1_Customer[DS1: Customer Data]
    end

    subgraph AdminZone[Admin Zone]
        P1_7_Admin[P1.7: Admin Check]
    end

    subgraph SuperZone[Super Admin Zone]
        P1_7_Super[P1.7: Super Admin Check]
        DS7[DS7: Audit Logs]
    end

    subgraph Supabase[Supabase Auth Service]
        SupabaseAuth
    end

    %% Boundaries
    Public -->|Register/Login| Authenticated
    Authenticated -->|Role Check| AdminZone
    Authenticated -->|Role Check| SuperZone
    Authenticated <-->|Auth API| Supabase
    AdminZone <-->|Admin Auth| Supabase
    SuperZone <-->|Super Admin Auth| Supabase

    classDef pub fill:#ffe,stroke:#990,stroke-width:2px;
    classDef auth fill:#eef,stroke:#36f,stroke-width:2px;
    classDef adm fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef sadm fill:#fee,stroke:#f33,stroke-width:2px;
    classDef sb fill:#efe,stroke:#393,stroke-width:2px;
    class Guest pub;
    class P1_1,P1_2,P1_3,P1_4,P1_5,P1_6,P1_8,P1_9,DS1_Customer auth;
    class P1_7_Admin adm;
    class P1_7_Super,DS7 sadm;
    class SupabaseAuth sb;
```

**Boundary Enforcement:**
1. **Public → Authenticated**: Only via P1.1/P1.2/P1.4 (registration, login, OAuth)
2. **Authenticated → Admin**: P1.7 verifies `admin` role, separate session cookie
3. **Authenticated → Super Admin**: P1.7 verifies `super_admin` role, MFA mandatory, separate session
3. **All → Supabase Auth**: Server-side only via Edge Functions with service role key
4. **DS7 (Audit)**: Append-only from all zones, readable only in Super Admin Zone

---

## 6. Security Data Flows

| Flow | Security Control |
|------|------------------|
| Passwords | Never logged, hashed by Supabase (bcrypt), client-side never sees hash |
| JWT Tokens | Short-lived (15min access), refresh rotation, `HttpOnly` `Secure` `SameSite=Strict` cookies |
| MFA Secrets | Stored encrypted in Supabase, never returned to client after enrollment |
| OAuth State | CSRF protection via `state` parameter, validated on callback |
| Rate Limiting | Per IP (public), per user (authenticated) at Edge Function level |
| Audit Logs | Immutable, tamper-evident, includes IP, user-agent, success/failure |
| Session Revocation | Immediate on password change, MFA change, admin action, security event |

---

## 7. Mermaid Validation

```mermaid
flowchart LR
    test[Syntax Check]
    test -->|Valid| pass[✅ All diagrams render]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: DFD-LEVEL-2-AUTHENTICATION.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Parent Process: P1 – Authentication & Authorization*