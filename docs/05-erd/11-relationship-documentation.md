# OBocas.com – Relationship Documentation

---

## Comprehensive Relationship Matrix

| Parent Table | Child Table | Relationship | Cardinality | Explanation |
|--------------|-------------|--------------|-------------|-------------|
| `auth.users` | `profiles` | 1:1 | Mandatory | Supabase Auth user maps directly to application profile. |
| `profiles` | `user_preferences` | 1:1 | Optional | User UI and notification preferences. |
| `profiles` | `user_roles` | 1:N | Optional | Security roles assigned to user. |
| `roles` | `user_roles` | 1:N | Optional | Role assignments. |
| `roles` | `role_permissions` | 1:N | Optional | Role permission mapping. |
| `permissions` | `role_permissions` | 1:N | Optional | Permission mapping. |
| `countries` | `market_languages` | 1:N | Mandatory | Supported languages per country. |
| `languages` | `market_languages` | 1:N | Mandatory | Country language bindings. |
| `countries` | `profiles` | 1:N | Optional | User market preference. |
| `languages` | `profiles` | 1:N | Optional | User language preference. |
| `gift_categories` | `digital_gift_templates`| 1:N | Mandatory | Category groups templates. |
| `digital_gift_templates` | `template_assets` | 1:N | Optional | Static assets for templates. |
| `gift_tags` | `gift_template_tags` | 1:N | Optional | Tag mapping. |
| `digital_gift_templates` | `gift_template_tags` | 1:N | Optional | Tag mapping. |
| `profiles` | `gift_instances` | 1:N | Optional | Creator of the gift (NULL for guest). |
| `digital_gift_templates` | `gift_instances` | 1:N | Mandatory | Source template for gift instance. |
| `gift_instances` | `gift_media_assets` | 1:N | Optional | Custom media uploaded by buyer. |
| `gift_instances` | `gift_delivery_schedules`| 1:1 | Optional | Scheduled delivery configuration. |
| `gift_instances` | `gift_access_logs` | 1:N | Optional | Access audit trail. |
| `profiles` | `orders` | 1:N | Optional | Buyer orders. |
| `countries` | `orders` | 1:N | Mandatory | Market context for order. |
| `orders` | `order_items` | 1:N | Mandatory | Items in an order. |
| `gift_instances` | `order_items` | 1:1 | Mandatory | Purchased gift instance link. |
| `orders` | `payment_transactions` | 1:N | Mandatory | Gateway transaction attempts. |
| `payment_transactions` | `payment_events` | 1:N | Mandatory | Webhook event audit logs. |
