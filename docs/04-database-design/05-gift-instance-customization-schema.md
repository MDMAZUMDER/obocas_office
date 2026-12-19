# OBocas.com – Gift Instance & Customization Schema

---

## 1. Gift Instances (gift_instances)
- **Purpose:** Represents a personalized version of a `digital_gift_templates`. This is the actual "gift" created by a buyer.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Unique gift instance ID |
| template_id | uuid | FK, NOT NULL | Source template (`digital_gift_templates.id`) |
| buyer_id | uuid | FK, NULL | Creator of the gift (`profiles.id`). NULL for guest creation. |
| order_id | uuid | FK, NULL | Associated order (`orders.id`). NULL if still in draft. |
| session_id | uuid | NULL | Anonymous user session tracking |
| status | text | NOT NULL, DEFAULT 'draft' | `draft`, `purchased`, `published`, `expired` |
| access_slug | text | UNIQUE, NOT NULL | High-entropy secure slug for recipient access |
| recipient_name | text | NULL | Name of the person receiving the gift |
| custom_data | jsonb | NOT NULL, DEFAULT '{}'::jsonb | User-supplied text, messages, and layout adjustments |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Record creation |
| updated_at | timestamptz | NOT NULL, DEFAULT now() | Last modification |

---

## 2. Gift Media Assets (gift_media_assets)
- **Purpose:** Stores media files (images, audio, videos) uploaded by the buyer for a specific gift instance.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Asset ID |
| gift_instance_id | uuid | FK, NOT NULL | Associated gift (`gift_instances.id`) |
| asset_type | text | NOT NULL | `user_image`, `user_audio`, `user_video`, `recorded_message` |
| storage_path | text | NOT NULL | Supabase Storage path (private bucket) |
| original_filename | text | NULL | Buyer's original filename |
| file_size | bigint | NULL | In bytes |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Upload timestamp |

---

## 3. Gift Delivery Schedule (gift_delivery_schedules)
- **Purpose:** Configures automated delivery (Email/SMS/WhatsApp) for a gift instance.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Schedule ID |
| gift_instance_id | uuid | FK, UNIQUE, NOT NULL | Associated gift (`gift_instances.id`) |
| recipient_email | text | NULL | Delivery email address |
| recipient_phone | text | NULL | Delivery phone number |
| delivery_channel | text | NOT NULL | `email`, `sms`, `whatsapp`, `manual_share` |
| scheduled_at | timestamptz | NOT NULL | Target delivery time (with timezone) |
| sent_at | timestamptz | NULL | Actual delivery timestamp |
| status | text | NOT NULL, DEFAULT 'pending' | `pending`, `sent`, `failed`, `cancelled` |

---

## 4. Customization Persistence Logic
- **JSONB custom_data:** Instead of dozens of columns for "text_line_1", "sticker_position_x", etc., we use a single JSONB column. The structure is validated by the Template's `layout_config`.
- **Security Slugs:** `access_slug` uses high-entropy strings (e.g., `3f9a-7c2d-4e1b-8f5c`) to prevent enumeration attacks by recipients.
- **Data Retention:** Media assets are linked to gift instances. When a gift is "Published," RLS policies grant read access to anyone with the `access_slug`.
