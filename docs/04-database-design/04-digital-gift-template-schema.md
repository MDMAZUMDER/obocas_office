# OBocas.com – Digital Gift Template Module Schema

---

## 1. Digital Gift Templates (digital_gift_templates)
- **Purpose:** Stores the core definition of reusable digital gift templates (e.g., Birthday Cards, Anniversary Videos, Interactive Gift Boxes).
- **Scope:** Defines layout, default capabilities, design assets, and customization rules.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Unique template ID |
| category_id | uuid | FK, NOT NULL | Category classification (`gift_categories.id`) |
| slug | text | UNIQUE, NOT NULL | SEO/API friendly identifier (e.g., 'classic-birthday-card') |
| name_translations | jsonb | NOT NULL | Multi-language names `{"ar": "...", "en": "...", "bn": "..."}` |
| description_translations | jsonb | NOT NULL | Multi-language descriptions |
| template_type | text | NOT NULL | Type identifier (`card`, `video`, `box`, `interactive_slides`) |
| base_price_sar | numeric(12,2) | NOT NULL, DEFAULT 0.00 | Base price in SAR |
| base_price_bdt | numeric(12,2) | NOT NULL, DEFAULT 0.00 | Base price in BDT |
| layout_config | jsonb | NOT NULL | Structure, elements, text fields, media placeholders |
| is_customizable | boolean | NOT NULL, DEFAULT true | Whether customer can edit/add components |
| is_active | boolean | NOT NULL, DEFAULT true | Template status |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Creation timestamp |
| updated_at | timestamptz | NOT NULL, DEFAULT now() | Modification timestamp |

---

## 2. Gift Categories (gift_categories)
- **Purpose:** Categorizes digital gift templates (e.g., Birthdays, Eid, Weddings, Corporate, Congratulations).

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Unique category ID |
| slug | text | UNIQUE, NOT NULL | SEO URL slug |
| name_translations | jsonb | NOT NULL | Multi-language category names `{"ar": "...", "en": "...", "bn": "..."}` |
| icon_url | text | NULL | Category icon path |
| display_order | integer | NOT NULL, DEFAULT 0 | Sorting order in UI |
| is_active | boolean | NOT NULL, DEFAULT true | Category availability |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Record creation |

---

## 3. Template Assets (template_assets)
- **Purpose:** Stores background images, audio clips, animations, and overlay graphics usable in templates.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Asset ID |
| template_id | uuid | FK, NULL | Specific template binding, or NULL if global asset |
| asset_type | text | NOT NULL | Asset classification (`image`, `audio`, `video`, `sticker`, `font`) |
| file_path | text | NOT NULL | Supabase Storage bucket relative path |
| mime_type | text | NOT NULL | MIME type (e.g., `image/png`, `audio/mp3`) |
| metadata | jsonb | DEFAULT '{}'::jsonb | Dimensions, duration, aspect ratio |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Asset upload timestamp |

---

## 4. Key Capabilities & Customization Rules
- **Localization:** `name_translations` and `description_translations` handle AR, EN, and BN seamlessly without redundant tables.
- **Dynamic Layout:** `layout_config` (JSONB) defines allowed dynamic components (e.g., max text length, supported media upload formats, position bounds).
- **Price Independence:** Separate SAR and BDT base pricing columns accommodate dual-market pricing rules.
