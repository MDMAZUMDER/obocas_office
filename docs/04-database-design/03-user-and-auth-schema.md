# OBocas.com – User & Auth Schema

---

## 1. Profiles (profiles)
- **Purpose:** Stores application-specific user data.
- **Link:** Relates to `auth.users` via `id`.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, FK | Maps to `auth.users(id)` |
| full_name | text | NOT NULL | User's display name |
| phone_number | text | UNIQUE | Verified contact number |
| avatar_url | text | NULL | Storage path to avatar |
| language_preference_id | uuid | FK | Default language (`languages.id`) |
| market_preference_id | uuid | FK | Default market (`countries.id`) |
| created_at | timestamptz | NOT NULL | Record creation |
| updated_at | timestamptz | NOT NULL | Last modification |

---

## 2. User Preferences (user_preferences)
- **Purpose:** UI/UX settings and persistent flags.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| user_id | uuid | PK, FK | Maps to `profiles(id)` |
| theme | text | DEFAULT 'light' | light/dark |
| email_notifications | boolean | DEFAULT true | Marketing/Operational |
| whatsapp_notifications| boolean | DEFAULT true | Operational |

---

## 3. RBAC Schema (roles, permissions)

### Roles (roles)
- **System Roles:** `super_admin`, `market_admin`, `support`.

### User Roles (user_roles)
- **Purpose:** Assigns roles to users, scoped by market if applicable.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK | |
| user_id | uuid | FK | Maps to `profiles(id)` |
| role_id | uuid | FK | Maps to `roles(id)` |
| market_id | uuid | FK, NULL | Scopes admin access to KSA/BD (NULL = Global) |

---

## 4. Auth Design Principles
- **Separation:** `auth.users` manages credentials; `public.profiles` manages business data.
- **Identity:** Use `auth.uid()` in RLS policies to enforce ownership.
- **Security:** No passwords or secrets stored in application tables.
