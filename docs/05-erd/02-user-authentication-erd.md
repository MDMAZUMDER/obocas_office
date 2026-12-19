# OBocas.com – User & Authentication ERD

---

## 1. User & Authentication Diagram

```mermaid
erDiagram
    auth_users ||--|| profiles : "has profile"
    profiles ||--|| user_preferences : "defines"
    profiles ||--o{ user_roles : "assigned"
    roles ||--o{ user_roles : "granted to"
    roles ||--o{ role_permissions : "contains"
    permissions ||--o{ role_permissions : "associated with"

    auth_users {
        uuid id PK
        string email UK
        string encrypted_password
        timestamp last_sign_in_at
    }

    profiles {
        uuid id PK, FK "auth_users.id"
        string full_name
        string phone_number UK
        string avatar_url
        uuid language_preference_id FK
        uuid market_preference_id FK
        timestamp created_at
    }

    user_preferences {
        uuid user_id PK, FK "profiles.id"
        string theme
        boolean email_notifications
        boolean whatsapp_notifications
    }

    roles {
        uuid id PK
        string role_name UK "e.g., super_admin, market_admin"
        string description
    }

    permissions {
        uuid id PK
        string permission_name UK "e.g., gift:create, order:view"
        string description
    }

    user_roles {
        uuid id PK
        uuid user_id FK "profiles.id"
        uuid role_id FK "roles.id"
        uuid market_id FK "countries.id (optional)"
    }

    role_permissions {
        uuid role_id PK, FK "roles.id"
        uuid permission_id PK, FK "permissions.id"
    }
```

---

## 2. Relationship Documentation

| Parent Table | Child Table | Relationship | Explanation |
|--------------|-------------|--------------|-------------|
| auth.users | profiles | 1:1 | Every auth account maps to exactly one profile. |
| profiles | user_preferences | 1:1 | UI/Notification settings per user. |
| profiles | user_roles | 1:N | A user can hold multiple roles (e.g., Customer + Support). |
| roles | user_roles | 1:N | A role can be assigned to many users. |
| roles | role_permissions | 1:N | A role groups multiple permissions. |
| permissions | role_permissions | 1:N | A permission can belong to multiple roles. |

---

## 3. Security Notes
- **Supabase Auth:** `auth.users` is managed by Supabase; `profiles` and below are in the `public` schema.
- **RLS:** Policies will use `auth.uid()` to ensure users only access their own profile and preferences.
- **Admin Scoping:** `user_roles.market_id` allows restricting an admin's power to a specific market (KSA or BD).
