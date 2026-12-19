# OBocas.com – Gift Template ERD

---

## 1. Gift Template Diagram

```mermaid
erDiagram
    gift_categories ||--o{ digital_gift_templates : "categorizes"
    digital_gift_templates ||--o{ template_assets : "uses"
    digital_gift_templates ||--o{ gift_template_tags : "tagged with"
    gift_tags ||--o{ gift_template_tags : "applied to"

    gift_categories {
        uuid id PK
        string slug UK
        jsonb name_translations "AR, EN, BN"
        string icon_url
        integer display_order
        boolean is_active
    }

    digital_gift_templates {
        uuid id PK
        uuid category_id FK "gift_categories.id"
        string slug UK
        jsonb name_translations
        jsonb description_translations
        string template_type "card, video, box"
        numeric base_price_sar
        numeric base_price_bdt
        jsonb layout_config "elements, bounds, inputs"
        boolean is_customizable
        boolean is_active
    }

    template_assets {
        uuid id PK
        uuid template_id FK "digital_gift_templates.id (optional)"
        string asset_type "image, audio, font"
        string file_path
        string mime_type
        jsonb metadata
    }

    gift_tags {
        uuid id PK
        string tag_name UK
    }

    gift_template_tags {
        uuid template_id PK, FK "digital_gift_templates.id"
        uuid tag_id PK, FK "gift_tags.id"
    }
```

---

## 2. Relationship Documentation

| Parent Table | Child Table | Relationship | Explanation |
|--------------|-------------|--------------|-------------|
| gift_categories | digital_gift_templates | 1:N | A category groups multiple templates. |
| digital_gift_templates | template_assets | 1:N | A template can have multiple static design assets. |
| digital_gift_templates | gift_template_tags | 1:N | Junction table mapping templates to tags. |
| gift_tags | gift_template_tags | 1:N | A tag can be attached to multiple templates. |

---

## 3. Design Notes
- **JSONB Translations:** `name_translations` replaces a heavy `gift_category_translations` table for performance.
- **Global Assets:** `template_assets.template_id` is nullable; if NULL, the asset is available globally across all templates.
- **Dynamic Layout:** `layout_config` controls the UI render engine on the frontend without requiring multiple small schema tables.
