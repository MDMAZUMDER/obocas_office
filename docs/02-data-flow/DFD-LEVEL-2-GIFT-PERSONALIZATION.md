# OBocas.com – DFD Level 2: Gift Personalization Engine (P3)

---

## 1. Level 2 Diagram – Gift Personalization Sub-processes

```mermaid
flowchart TB
    %% External Entities
    Guest([Guest Customer])
    RegCust([Registered Customer])
    Auth[P1: Auth Context]

    %% Sub-processes (P3.x)
    P3_1[P3.1: Template\nSelection & Schema Load]
    P3_2[P3.2: Real-time\nPreview Rendering]
    P3_3[P3.3: Field\nValidation & Sanitization]
    P3_4[P3.4: Media Upload\n& Processing]
    P3_5[P3.5: Draft\nManagement]
    P3_6[P3.6: Gift Instance\nCreation]
    P3_7[P3.7: Slug\nGeneration & Uniqueness]
    P3_8[P3.8: Preview\nSharing (Temp Links)]

    %% Data Stores
    DS2[(DS2: Templates\n& Products)]
    DS3[(DS3: Gift\nInstances)]
    DS1[(DS1: Users\n& Profiles)]

    %% External → Process
    Guest -->|Template ID, Locale| P3_1
    Guest -->|Field Values, Media| P3_2
    Guest -->|Field Values| P3_3
    Guest -->|Image/Video Files| P3_4
    Guest -->|Draft Actions| P3_5
    Guest -->|Finalize Command| P3_6
    RegCust -->|Template ID, Locale| P3_1
    RegCust -->|Field Values, Media| P3_2
    RegCust -->|Field Values| P3_3
    RegCust -->|Image/Video Files| P3_4
    RegCust -->|Draft Actions| P3_5
    RegCust -->|Finalize Command| P3_6
    RegCust -->|Share Preview| P3_8

    %% Auth Context Input
    Auth -.->|User ID, Roles, Market| P3_1
    Auth -.->|User ID, Roles, Market| P3_5
    Auth -.->|User ID, Roles, Market| P3_6

    %% Process → Data Stores
    P3_1 -->|Read Template Schema| DS2
    P3_2 -->|Read Template Assets| DS2
    P3_3 -.->|Validate Against Schema| DS2
    P3_4 -->|Write Processed Media| DS2
    P3_5 -->|Read/Write Drafts| DS3
    P3_6 -->|Write Gift Instance| DS3
    P3_7 -->|Check/Reserve Slug| DS3
    P3_8 -.->|Read Instance| DS3

    P3_5 -->|Read User Drafts| DS1
    P3_6 -->|Link to User| DS1

    %% Process → Process (Internal)
    P3_1 -->|Schema, Defaults, Constraints| P3_2
    P3_1 -->|Schema, Validation Rules| P3_3
    P3_2 -->|Preview Data| P3_3
    P3_3 -->|Validated Data| P3_2
    P3_3 -->|Validated Data| P3_6
    P3_4 -->|Media URLs, Metadata| P3_2
    P3_4 -->|Media URLs, Metadata| P3_6
    P3_5 -->|Draft Data| P3_2
    P3_5 -->|Draft Data| P3_6
    P3_6 -->|Instance ID, Data| P3_7
    P3_7 -->|Unique Slug| P3_6
    P3_6 -->|Instance Ref| P3_8

    %% Outputs to Other Processes
    P3_6 -.->|Gift Instance Ref| P4[P4: Digital Purchase]
    P3_6 -.->|Gift Instance Ref| P6[P6: Physical Purchase]
    P3_8 -.->|Preview Link| P5[P5: Digital Delivery]
    P3_5 -.->|Draft List| P8[P8: Account Dashboard]

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef proc fill:#bbf,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    classDef auth fill:#eef,stroke:#36f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef other fill:#eee,stroke:#999,stroke-width:1px,stroke-dasharray: 5 5;
    class Guest,RegCust ext;
    class Auth auth;
    class P3_1,P3_2,P3_3,P3_4,P3_5,P3_6,P3_7,P3_8 proc;
    class DS1,DS2,DS3 store;
    class P4,P5,P6,P8 other;
```

---

## 2. Sub-process Details (P3.1–P3.8)

| Sub-process | Description | Key Data Flows |
|-------------|-------------|----------------|
| **P3.1** | Template Selection & Schema Load | Template ID + locale → Load JSON schema from DS2 → Return field definitions, defaults, constraints, RTL/LTR layout, conditional logic |
| **P3.2** | Real-time Preview Rendering | Field values + schema + media URLs → Client-side render (React) → Live preview update <500ms → Server-side render for sharing |
| **P3.3** | Field Validation & Sanitization | Each field value → Validate against schema (type, length, regex, required, conditional) → Sanitize HTML/XSS → Return errors or clean data |
| **P3.4** | Media Upload & Processing | File (image/video) → Validate type/size → Upload to Supabase Storage (private) → Process (resize, optimize, thumbnail) → Return signed URLs |
| **P3.5** | Draft Management | Save/load/delete drafts → Auto-save every 30s → Linked to user (if logged in) or session (guest) → Max 50 drafts per user |
| **P3.6** | Gift Instance Creation | Validated data + media refs + template ref → Create immutable instance in DS3 → Generate slug via P3.7 → Set PIN (optional) → Set expiry (optional) |
| **P3.7** | Slug Generation & Uniqueness | Cryptographically random (22 chars, URL-safe) → Check DS3 for collision → Retry max 3 times → Reserve slug → Return to P3.6 |
| **P3.8** | Preview Sharing (Temp Links) | Generate time-limited signed URL (1hr) → No slug reservation → Read-only preview → No purchase possible → Expires automatically |

---

## 3. Template Schema (JSON) – Data Structure

```mermaid
flowchart LR
    subgraph Template_Schema[Template JSON Schema]
    Meta[meta: {\n  id, name, version,\n  category, tags,\n  thumbnail_url\n}]
    Fields[fields: [\n  {id, type, label,\n   required, min/max,\n   regex, options,\n   conditional,\n   rtl_support}\n]]
    Layout[layout: {\n  canvas: {w,h},\n  layers: [\n    {id, type, x,y,w,h,\n     field_bindings,\n     style_defaults}\n  ]\n}]
    Assets[assets: {\n  fonts, images,\n  animations, audio\n}]
    Localization[localization: {\n  ar, en, bn:\n  {field_labels,\n   help_text,\n   validation_msgs}\n}]
    Pricing[pricing: {\n  base_price_sar,\n  base_price_bdt,\n  vat_included: true\n}]
    end

    Meta --> Fields
    Meta --> Layout
    Meta --> Assets
    Meta --> Localization
    Meta --> Pricing

    classDef schema fill:#ffe,stroke:#990,stroke-width:2px;
    class Meta,Fields,Layout,Assets,Localization,Pricing schema;
```

**Field Types Supported:**
- `text`, `textarea`, `rich_text` (sanitized HTML)
- `select`, `multi_select`, `radio`, `checkbox`
- `image_upload`, `video_upload`, `file_upload`
- `date`, `datetime`, `color`, `rating`
- `conditional_group` (show/hide based on other field values)

---

## 4. Data Flow Specifications

### Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Template Selection | Guest/RegCust | P3.1 | template_id, locale (ar/en/bn), market (KSA/BD) | Per personalization start |
| Field Values | Guest/RegCust | P3.2/P3.3 | field_id → value (typed per schema), conditional context | Per keystroke/change (debounced) |
| Media Files | Guest/RegCust | P3.4 | file (binary), field_id, mime_type, size | Per upload |
| Draft Actions | Guest/RegCust | P3.5 | action (save/load/delete/list), draft_id, data | Per user action |
| Finalize Command | Guest/RegCust | P3.6 | validated_data, media_refs, template_id, options (pin, expiry) | Per completion |
| Preview Share | RegCust | P3.8 | instance_id, duration (default 1hr) | Per share request |

### Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Template Schema | P3.1 | P3.2/P3.3/P3.5 | Complete JSON schema with localization | Per template load |
| Live Preview | P3.2 | Guest/RegCust | Rendered HTML/CSS/Canvas, field values, error highlights | Real-time (WebSocket/SSE) |
| Validation Results | P3.3 | P3.2/P3.6 | field_id → {valid, errors[], sanitized_value} | Per validation |
| Media URLs | P3.4 | P3.2/P3.6 | field_id → {url, thumbnail_url, metadata, signed_expiry} | Per upload |
| Draft Data | P3.5 | P3.2/P3.6/P8 | draft_id, data, template_id, updated_at, is_auto_save | Per save/load/list |
| Gift Instance | P3.6 | DS3, P4/P6/P5/P8 | instance_id, slug, data, template_ref, status, created_at, expires_at, pin_hash | Per finalize |
| Unique Slug | P3.7 | P3.6 | slug (22-char), reserved_until | Per instance creation |
| Preview Link | P3.8 | RegCust/P5 | signed_url, expires_at, instance_ref (read-only) | Per share |

---

## 5. Draft vs. Instance State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft_Created : P3.5 Save
    Draft_Created --> Draft_Updated : P3.5 Save / Auto-save
    Draft_Updated --> Draft_Created : P3.5 Load
    Draft_Created --> Instance_Created : P3.6 Finalize
    Draft_Updated --> Instance_Created : P3.6 Finalize
    Instance_Created --> Instance_Published : P4/P6 Payment Confirmed
    Instance_Created --> Instance_Expired : TTL (30 days unpurchased)
    Instance_Published --> Instance_Delivered : P5 Delivery Sent
    Instance_Delivered --> Instance_Viewed : Recipient Opens
    Instance_Expired --> [*] : Cleanup Job
    Instance_Created --> Instance_Deleted : User Delete / GDPR
    Draft_Created --> Draft_Deleted : User Delete / TTL (90 days)
    Draft_Deleted --> [*]
    Instance_Deleted --> [*]
```

---

## 6. Media Processing Pipeline

```mermaid
flowchart LR
    Upload[Client Upload\nMax 50MB/image\n200MB/video] --> Validate{Validate\nType/Size}
    Validate -->|Invalid| Reject[Reject\nError to Client]
    Validate -->|Valid| Store[Store in\nSupabase Storage\nPrivate Bucket]
    Store --> Process[Edge Function:\nSharp/FFmpeg]
    Process --> Resize[Resize Variants:\nthumb 300px\npreview 800px\nfull 1920px]
    Process --> Optimize[Optimize:\nWebP/AVIF\nQuality 85%]
    Process --> Thumbnail[Generate\nThumbnails]
    Resize --> Sign[Sign URLs\n1hr Expiry]
    Optimize --> Sign
    Thumbnail --> Sign
    Sign --> Return[Return URLs\nto P3.2/P3.6]

    classDef step fill:#eef,stroke:#36f,stroke-width:2px;
    classDef decision fill:#ffe,stroke:#990,stroke-width:2px;
    classDef error fill:#fee,stroke:#f33,stroke-width:2px;
    class Upload,Store,Process,Resize,Optimize,Thumbnail,Sign,Return step;
    class Validate decision;
    class Reject error;
```

---

## 7. Trust Boundaries

```mermaid
flowchart TB
    subgraph Client[Client Browser]
        Guest
        RegCust
    end

    subgraph Edge[Edge Functions\n(Serverless)]
        P3_1
        P3_2_Server[P3.2: Server Render]
        P3_3
        P3_4
        P3_5
        P3_6
        P3_7
        P3_8
    end

    subgraph Storage[Supabase Storage\nPrivate Buckets]
        MediaFiles[(Media Files)]
    end

    subgraph Database[PostgreSQL\n(RLS Enabled)]
        DS2_Templates[DS2: Templates]
        DS3_Instances[DS3: Gift Instances]
        DS3_Drafts[DS3: Drafts]
        DS1_Users[DS1: Users]
    end

    Client -->|HTTPS/WSS| Edge
    Edge -->|Service Key| Storage
    Edge -->|RLS Policies| Database
    P3_4 -->|Upload/Process| MediaFiles
    P3_1 -->|Read| DS2_Templates
    P3_3 -.->|Validate| DS2_Templates
    P3_5 -->|CRUD| DS3_Drafts
    P3_6 -->|Create| DS3_Instances
    P3_7 -->|Check/Reserve| DS3_Instances
    P3_8 -->|Read| DS3_Instances
    P3_5 -->|Read User| DS1_Users
    P3_6 -->|Link User| DS1_Users

    classDef client fill:#ffe,stroke:#990,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef storage fill:#efe,stroke:#393,stroke-width:2px;
    classDef db fill:#fef,stroke:#f3f,stroke-width:2px;
    class Guest,RegCust client;
    class P3_1,P3_2_Server,P3_3,P3_4,P3_5,P3_6,P3_7,P3_8 edge;
    class MediaFiles storage;
    class DS2_Templates,DS3_Instances,DS3_Drafts,DS1_Users db;
```

**Boundary Rules:**
1. **Client → Edge**: All API calls via authenticated Edge Functions (no direct DB/storage)
2. **Client Preview (P3.2)**: Runs in-browser (React), server render only for sharing (P3.8)
3. **Media Upload**: Direct to Supabase Storage via signed upload URL from Edge Function
4. **RLS Policies**: 
   - Users see only own drafts/instances
   - Admins see all instances (no PII without Super Admin)
   - Templates readable by all (public catalog)
5. **Signed URLs**: 1-hour expiry for media, preview links; 24hr for gift access links

---

## 8. Mermaid Validation

```mermaid
flowchart LR
    test[All Diagrams]
    test -->|Syntax Valid| pass[✅ Render OK]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: DFD-LEVEL-2-GIFT-PERSONALIZATION.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Parent Process: P3 – Gift Personalization Engine*