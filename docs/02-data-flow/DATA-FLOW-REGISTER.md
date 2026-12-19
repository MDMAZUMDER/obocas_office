# OBocas.com – Complete Data Flow Register

---

## 1. Register Overview

This document provides a comprehensive register of all data flows across the OBocas.com system, derived from Level 0, Level 1, and all Level 2 DFDs. Each flow is uniquely identified and traceable to its source and destination processes.

**Conventions:**
- **Flow ID**: `DF-{Level}-{Process}-{Sequence}` (e.g., DF-L1-P1-01)
- **Direction**: Inbound (→ Process), Outbound (Process →), Internal (Process ↔ Process)
- **Frequency**: Sync (per request), Async (event-driven), Batch (scheduled), Stream (continuous)

---

## 2. External Entity Data Flows

| Flow ID | External Entity | Process | Direction | Data Elements | Frequency | Sensitivity |
|---------|----------------|---------|-----------|---------------|-----------|-------------|
| DF-EXT-01 | Guest Customer | P1 (Auth) | → | email, phone, password, name, market_pref, locale | Sync (register) | PII |
| DF-EXT-02 | Guest Customer | P1 (Auth) | → | email/phone, password, otp, device_info | Sync (login) | Credentials |
| DF-EXT-03 | Guest Customer | P2 (Catalog) | → | filters{}, pagination, sort, market, locale | Sync (browse) | Low |
| DF-EXT-04 | Guest Customer | P3 (Personalization) | → | template_id, personalization_data{}, media_uploads[] | Sync (create) | PII, Media |
| DF-EXT-05 | Guest Customer | P4 (Digital Purchase) | → | gift_instance_id, payment_method, promo_code | Sync (checkout) | Payment |
| DF-EXT-06 | Guest Customer | P6 (Physical Purchase) | → | product_ids[], quantities[], shipping_address, payment_method | Sync (checkout) | PII, Payment |
| DF-EXT-07 | Registered Customer | P1 (Auth) | → | email/phone, password, otp, refresh_token | Sync (login) | Credentials |
| DF-EXT-08 | Registered Customer | P8 (Dashboard) | → | query_params, filters, date_range, export_format | Sync (view) | Low |
| DF-EXT-09 | Registered Customer | P10 (Referral) | → | referral_code, share_channel | Sync (refer) | Low |
| DF-EXT-10 | Administrator | P9 (Admin) | → | action_type, resource, resource_id, payload, market_scope | Sync (manage) | Admin Action |
| DF-EXT-11 | Super Administrator | P9 (Admin) | → | action_type, resource, resource_id, payload | Sync (manage) | Admin Action |
| DF-EXT-12 | Payment Gateway | P4.5/P6.7 | → | webhook_payload{id, status, amount, signature, metadata} | Async (webhook) | Financial |
| DF-EXT-13 | Email Service | P5.4/P7.8/P11 | → | delivery_status, bounce, complaint, open, click | Async (webhook) | Low |
| DF-EXT-14 | WhatsApp Platform | P5.5/P11 | → | message_status, read_receipt, reply, opt_out | Async (webhook) | PII |
| DF-EXT-15 | Shipping Provider | P7.5 | → | tracking_events[{number, event, timestamp, location, details}] | Async (webhook/poll) | Low |
| DF-EXT-16 | Supabase Auth | P1 (All) | ↔ | auth_events, tokens, user_metadata, mfa_challenges | Sync/Async | Credentials |

---

## 3. Level 1 Inter-Process Data Flows

| Flow ID | Source Process | Dest Process | Data Elements | Trigger | Frequency |
|---------|---------------|--------------|---------------|---------|-----------|
| DF-L1-01 | P1 (Auth) | P2 (Catalog) | user_id, market, locale, currency, role | Request context | Per request |
| DF-L1-02 | P1 (Auth) | P3 (Personalization) | user_id, market, locale, currency, role | Request context | Per request |
| DF-L1-03 | P1 (Auth) | P4 (Digital Purchase) | user_id, market, locale, currency, role | Request context | Per request |
| DF-L1-04 | P1 (Auth) | P5 (Digital Delivery) | user_id, market, locale, currency, role | Request context | Per request |
| DF-L1-05 | P1 (Auth) | P6 (Physical Purchase) | user_id, market, locale, currency, role | Request context | Per request |
| DF-L1-06 | P1 (Auth) | P7 (Fulfillment) | user_id, market, locale, currency, role | Request context | Per request |
| DF-L1-07 | P1 (Auth) | P8 (Dashboard) | user_id, market, locale, currency, role | Request context | Per request |
| DF-L1-08 | P1 (Auth) | P9 (Admin) | admin_id, role, permissions, market_scope | Session init | Per session |
| DF-L1-09 | P1 (Auth) | P10 (Referral) | user_id, market, locale, currency | Request context | Per request |
| DF-L1-10 | P1 (Auth) | P11 (Notifications) | user_id, preferences, channels | Event trigger | Per event |
| DF-L1-11 | P1 (Auth) | P12 (Market/Loc) | user_id, profile_prefs{}, geoip_hint | Request context | Per request |
| DF-L1-12 | P2 (Catalog) | P3 (Personalization) | template_data{schema, prices, media, variants} | Template select | Per selection |
| DF-L1-13 | P2 (Catalog) | P4 (Digital Purchase) | product_id, price, type=digital, delivery_config | Purchase init | Per purchase |
| DF-L1-14 | P2 (Catalog) | P6 (Physical Purchase) | product_id, price, weight, dims, stock, type=physical | Cart add | Per cart add |
| DF-L1-15 | P3 (Personalization) | P4 (Digital Purchase) | gift_instance_id, template_ref, personalization, preview_url | Purchase init | Per purchase |
| DF-L1-16 | P3 (Personalization) | P5 (Digital Delivery) | gift_instance_id, slug, recipient, delivery_config, media[] | Delivery trigger | Per delivery |
| DF-L1-17 | P4 (Digital Purchase) | P5 (Digital Delivery) | gift_instance_id, payment_verified, order_id, delivery_trigger | Payment success | Per payment |
| DF-L1-18 | P4 (Digital Purchase) | P8 (Dashboard) | order_id, gift_instance_id, status, amount, timestamp | Order complete | Per order |
| DF-L1-19 | P4 (Digital Purchase) | P11 (Notifications) | user_id, event=order_paid, data{order_id, amount, items[]} | Payment success | Per payment |
| DF-L1-20 | P5 (Digital Delivery) | P8 (Dashboard) | gift_instance_id, delivery_status, delivered_at, recipient_view | Delivery update | Per event |
| DF-L1-21 | P5 (Digital Delivery) | P11 (Notifications) | recipient_id, event=gift_delivered, data{slug, sender, preview} | Delivery complete | Per delivery |
| DF-L1-22 | P5 (Digital Delivery) | P10 (Referral) | sender_id, recipient_id, gift_instance_id, template_id | Gift sent | Per gift |
| DF-L1-23 | P6 (Physical Purchase) | P7 (Fulfillment) | order_id, items[], shipping_address, payment_verified | Order paid | Per order |
| DF-L1-24 | P6 (Physical Purchase) | P8 (Dashboard) | order_id, status, total, items[], shipping_address | Order complete | Per order |
| DF-L1-25 | P6 (Physical Purchase) | P11 (Notifications) | user_id, event=order_placed, data{order_id, total, eta} | Order placed | Per order |
| DF-L1-26 | P7 (Fulfillment) | P8 (Dashboard) | order_id, fulfillment_status, tracking_number, carrier, events[] | Status change | Per event |
| DF-L1-27 | P7 (Fulfillment) | P11 (Notifications) | user_id, event=shipped/delivered/exception, data{order_id, tracking} | Status change | Per event |
| DF-L1-28 | P7 (Fulfillment) | P5 (Inventory) | product_id, allocated_qty, warehouse, batch_id | Allocation | Per batch |
| DF-L1-29 | P8 (Dashboard) | P10 (Referral) | user_id, referral_code, stats{referrals, earned, pending} | Dashboard load | Per load |
| DF-L1-30 | P9 (Admin) | P11 (Notifications) | target_users[], event, data{}, channels[] | Admin action | Per action |
| DF-L1-31 | P12 (Market/Loc) | All (P2-P11) | market_code, currency, language, vat, zones, flags, translations | Request context | Per request |

---

## 4. Level 2 Detailed Data Flows (by Parent Process)

### P1: Authentication & Access Control (9 sub-processes)

| Flow ID | Source | Destination | Data Elements |
|---------|--------|-------------|---------------|
| DF-L2-P1-01 | Guest/Customer | P1.1 | email/phone, password, device_fingerprint |
| DF-L2-P1-02 | P1.1 | Supabase Auth | credentials, ip, user_agent |
| DF-L2-P1-03 | Supabase Auth | P1.1 | session_tokens, user_metadata, mfa_required |
| DF-L2-P1-04 | P1.1 | Guest/Customer | access_token, refresh_token, expires_in, user_profile |
| DF-L2-P1-05 | Customer | P1.2 | refresh_token, device_info |
| DF-L2-P1-06 | P1.2 | Supabase Auth | refresh_token |
| DF-L2-P1-07 | Supabase Auth | P1.2 | new_access_token, new_refresh_token |
| DF-L2-P1-08 | Customer | P1.3 | email/phone, contact_method |
| DF-L2-P1-09 | P1.3 | Email/WhatsApp | otp_code, contact_value, template_id |
| DF-L2-P1-10 | Customer | P1.3 | otp_code, contact_value |
| DF-L2-P1-11 | P1.3 | Supabase Auth | otp_verification |
| DF-L2-P1-12 | Supabase Auth | P1.3 | verified_session |
| DF-L2-P1-13 | Customer | P1.4 | current_password, new_password |
| DF-L2-P1-14 | P1.4 | Supabase Auth | password_update |
| DF-L2-P1-15 | Customer/Admin | P1.5 | profile_updates{name, avatar, preferences, market, currency, language} |
| DF-L2-P1-16 | P1.5 | DS1 | upsert_profile |
| DF-L2-P1-17 | Customer | P1.6 | role_request, justification |
| DF-L2-P1-18 | P1.6 | DS1 | role_change_audit |
| DF-L2-P1-19 | Customer | P1.7 | device_action{revoke, revoke_all} |
| DF-L2-P1-20 | P1.7 | Supabase Auth | revoke_sessions |
| DF-L2-P1-21 | Request | P1.8 | access_token, required_permissions |
| DF-L2-P1-22 | P1.8 | DS1/DS7 | permission_check, audit_log |
| DF-L2-P1-23 | Any | P1.9 | security_event{type, severity, context, ip} |
| DF-L2-P1-24 | P1.9 | DS7 | security_audit_entry |
| DF-L2-P1-25 | P1.9 | P11 | alert_notification |

### P3: Gift Personalization (8 sub-processes)

| Flow ID | Source | Destination | Data Elements |
|---------|--------|-------------|---------------|
| DF-L2-P3-01 | Customer | P3.1 | template_id, market, locale |
| DF-L2-P3-02 | P3.1 | DS2 | read_template |
| DF-L2-P3-03 | P3.1 | Customer | template_schema, default_values, media_slots, validation_rules |
| DF-L2-P3-04 | Customer | P3.2 | personalization_data{text{}, media{}, selections{}} |
| DF-L2-P3-05 | P3.2 | P3.2 | validated_data, errors[] |
| DF-L2-P3-06 | Customer | P3.3 | media_files[], media_slot_mapping |
| DF-L2-P3-07 | P3.3 | Supabase Storage | upload_media |
| DF-L2-P3-08 | Supabase Storage | P3.3 | media_urls[], thumbnails[], cdn_urls |
| DF-L2-P3-09 | P3.3 | Customer | processed_media{urls, thumbnails, metadata} |
| DF-L2-P3-10 | P3.4 | DS3 | create_draft{gift_instance_id, template_id, sender_id, personalization, media, status:draft} |
| DF-L2-P3-11 | P3.4 | Customer | draft_id, edit_url, expires_at |
| DF-L2-P3-12 | Customer | P3.5 | draft_id, updates{} |
| DF-L2-P3-13 | P3.5 | DS3 | update_draft |
| DF-L2-P3-14 | Customer | P3.6 | draft_id, preview_options{} |
| DF-L2-P3-15 | P3.6 | DS2/DS3 | read_template + read_draft |
| DF-L2-P3-16 | P3.6 | Customer | preview_html, preview_pdf, slug_preview |
| DF-L2-P3-17 | Customer | P3.7 | draft_id, recipient{name, contact, message}, delivery_options{} |
| DF-L2-P3-18 | P3.7 | DS3 | finalize_instance{status:ready, recipient, delivery_config, slug} |
| DF-L2-P3-19 | P3.7 | P4/P5 | gift_instance_id, slug, recipient, delivery_trigger |
| DF-L2-P3-20 | Customer/Admin | P3.8 | gift_instance_id, action{revoke, extend, resend, delete} |
| DF-L2-P3-21 | P3.8 | DS3 | update_instance_status |
| DF-L2-P3-22 | P3.8 | P5/P11 | trigger_delivery / notification |

### P4: Digital Gift Purchase (8 sub-processes)

| Flow ID | Source | Destination | Data Elements |
|---------|--------|-------------|---------------|
| DF-L2-P4-01 | Customer | P4.1 | gift_instance_id, payment_method_id, promo_code |
| DF-L2-P4-02 | P4.1 | DS3 | read_gift_instance |
| DF-L2-P4-03 | P4.1 | DS8 | read_market_config |
| DF-L2-P4-04 | P4.1 | P4.2 | gift_data, pricing_base |
| DF-L2-P4-05 | P4.2 | P4.2 | subtotal, vat, total, currency, breakdown |
| DF-L2-P4-06 | P4.2 | P4.3 | total, currency, gift_instance_id |
| DF-L2-P4-07 | P4.3 | P4.3 | promo_valid, discount, final_total, promo_metadata |
| DF-L2-P4-08 | P4.3 | P4.4 | payment_amount, currency, metadata{gift_instance_id, type:digital} |
| DF-L2-P4-09 | P4.4 | Payment Gateway | payment_request{amount, currency, metadata, return_url} |
| DF-L2-P4-10 | Payment Gateway | P4.4 | payment_id, redirect_url, expires_at |
| DF-L2-P4-11 | P4.4 | DS4 | create_pending_transaction |
| DF-L2-P4-12 | P4.4 | Customer | redirect_url, payment_session_id |
| DF-L2-P4-13 | Payment Gateway | P4.5 | webhook{payment_id, status, amount, signature, metadata} |
| DF-L2-P4-14 | P4.5 | P4.5 | verified_status, idempotency_key |
| DF-L2-P4-15 | P4.5 | DS4 | update_transaction |
| DF-L2-P4-16 | P4.5 | P4.6 | verified_result |
| DF-L2-P4-17 | P4.6 | DS4 | create_order{status:paid, gift_instance_id, amount, payment_ref} |
| DF-L2-P4-18 | P4.6 | DS3 | update_gift_status{payment_verified, order_id} |
| DF-L2-P4-19 | P4.6 | P5 | trigger_delivery{gift_instance_id, order_id} |
| DF-L2-P4-20 | P4.6 | P11 | order_confirmation{order_id, customer_id, amount} |
| DF-L2-P4-21 | P4.7 | DS4 | create_refund{order_id, amount, reason, payment_ref} |
| DF-L2-P4-22 | P4.7 | Payment Gateway | refund_request |
| DF-L2-P4-23 | P4.7 | DS3 | update_gift_status{refunded} |
| DF-L2-P4-24 | P4.8 | DS3/DS4 | read_order, read_gift |
| DF-L2-P4-25 | P4.8 | Customer | order_receipt{pdf, html, email_data} |

### P5: Digital Gift Delivery (8 sub-processes)

| Flow ID | Source | Destination | Data Elements |
|---------|--------|-------------|---------------|
| DF-L2-P5-01 | P4.6/P3.7 | P5.1 | gift_instance_id, delivery_trigger{immediate, scheduled, manual} |
| DF-L2-P5-02 | P5.1 | DS3 | read_gift_instance |
| DF-L2-P5-03 | P5.1 | P5.2 | delivery_plan{channel, recipient, timing, template} |
| DF-L2-P5-04 | P5.2 | DS6 | read_delivery_template |
| DF-L2-P5-05 | P5.2 | P5.3 | rendered_content{html, text, subject, media_urls} |
| DF-L2-P5-06 | P5.3 | Email Service | send_email{to, from, subject, html, text, headers, tracking_id} |
| DF-L2-P5-07 | Email Service | P5.3 | email_id, status, queued_at |
| DF-L2-P5-08 | P5.3 | DS6 | log_delivery_attempt |
| DF-L2-P5-09 | P5.4 | Email Service | webhook{email_id, event, timestamp, details} |
| DF-L2-P5-10 | P5.4 | DS6 | update_delivery_status |
| DF-L2-P5-11 | P5.4 | DS3 | update_gift_delivery_status |
| DF-L2-P5-12 | P5.5 | WhatsApp Platform | send_template{to, template_id, params, media} |
| DF-L2-P5-13 | WhatsApp Platform | P5.5 | message_id, status |
| DF-L2-P5-14 | P5.5 | DS6 | log_whatsapp_delivery |
| DF-L2-P5-15 | P5.6 | DS3 | create_access_record{slug, gift_instance_id, recipient, expires_at, max_views} |
| DF-L2-P5-16 | P5.6 | Recipient | gift_url, slug, preview_data |
| DF-L2-P5-17 | Recipient | P5.7 | slug, device_info, ip |
| DF-L2-P5-18 | P5.7 | DS3 | validate_access{slug, ip, device} |
| DF-L2-P5-19 | P5.7 | DS3 | log_view{slug, viewer_ip, device, timestamp} |
| DF-L2-P5-20 | P5.7 | Recipient | gift_content{personalization, media, sender_message, template_render} |
| DF-L2-P5-21 | P5.8 | DS3 | update_gift_status{delivered, viewed, completed} |
| DF-L2-P5-22 | P5.8 | P11 | delivery_complete_notification{sender_id, recipient_id, gift_id} |

### P6: Physical Purchase & P7: Fulfillment (16 sub-processes)

| Flow ID | Source | Destination | Data Elements |
|---------|--------|-------------|---------------|
| DF-L2-P6-01 | Customer | P6.1 | product_ids[], quantities[] |
| DF-L2-P6-02 | P6.1 | DS2 | read_products |
| DF-L2-P6-03 | P6.1 | P6.2/P6.3/P6.4 | line_items[], subtotal |
| DF-L2-P6-04 | Customer | P6.2 | checkout_data{address, phone, email, payment_method} |
| DF-L2-P6-05 | P6.2 | P6.2 | validated_data, errors[] |
| DF-L2-P6-06 | P6.3 | DS8 | read_vat_config |
| DF-L2-P6-07 | P6.3 | P6.2/P6.6 | vat_amount, total, currency, breakdown |
| DF-L2-P6-08 | P6.4 | DS5 | check_reserve_stock |
| DF-L2-P6-09 | P6.4 | P6.2/P6.8 | availability{}, reservation_ids[], expires_at |
| DF-L2-P6-10 | P6.5 | DS5 | read_shipping_rates |
| DF-L2-P6-11 | P6.5 | P6.2 | shipping_options{carrier, service, cost, eta} |
| DF-L2-P6-12 | P6.2 | P6.6 | validated_checkout, selected_shipping, payment_method |
| DF-L2-P6-13 | P6.6 | Payment Gateway | payment_request{amount, currency, metadata{order_type:physical}} |
| DF-L2-P6-14 | Payment Gateway | P6.6 | payment_id, redirect_url |
| DF-L2-P6-15 | P6.6 | DS4 | create_pending_transaction |
| DF-L2-P6-16 | P6.6 | Customer | redirect_url |
| DF-L2-P6-17 | Payment Gateway | P6.7 | webhook{payment_id, status, amount, signature} |
| DF-L2-P6-18 | P6.7 | P6.7 | verified, idempotent |
| DF-L2-P6-19 | P6.7 | DS4 | update_transaction |
| DF-L2-P6-20 | P6.7 | P6.8 | verified_payment |
| DF-L2-P6-21 | P6.8 | DS4 | create_order{status:paid, items[], shipping, payment_ref} |
| DF-L2-P6-22 | P6.8 | DS5 | hard_reserve_inventory |
| DF-L2-P6-23 | P6.8 | DS1 | link_order_user |
| DF-L2-P6-24 | P6.8 | P7.1 | order_created_physical |
| DF-L2-P6-25 | P6.8 | P11 | order_placed_notification |
| DF-L2-P7-01 | P6.8 | P7.1 | order_id, items[], shipping_address |
| DF-L2-P7-02 | P7.1 | DS4 | read_order |
| DF-L2-P7-03 | P7.1 | P7.2 | fulfillment_batches{warehouse, carrier, items[], deadline} |
| DF-L2-P7-04 | P7.2 | DS5 | allocate_inventory |
| DF-L2-P7-05 | P7.2 | P7.3 | allocated_items{product_id, qty, location, batch_id} |
| DF-L2-P7-06 | P7.3 | DS5 | read_shipping_config |
| DF-L2-P7-07 | P7.3 | DS5 | write_labels{label_pdf, label_zpl, tracking_number, carrier} |
| DF-L2-P7-08 | P7.3 | P7.4 | labels[], tracking_numbers[] |
| DF-L2-P7-09 | P7.4 | Shipping Provider | create_shipment{pickup, labels, manifest} |
| DF-L2-P7-10 | Shipping Provider | P7.4 | carrier_confirmation{tracking, pickup_time} |
| DF-L2-P7-11 | Shipping Provider | P7.5 | tracking_webhook/poll{tracking, event, timestamp, location} |
| DF-L2-P7-12 | P7.5 | DS5 | update_tracking |
| DF-L2-P7-13 | P7.5 | P7.6/P7.8 | tracking_events |
| DF-L2-P7-14 | P7.6 | DS4 | update_order_status{delivered, proof_url, delivered_at} |
| DF-L2-P7-15 | P7.6 | DS5 | update_delivery_log |
| DF-L2-P7-16 | P7.6 | P7.8 | delivered_event |
| DF-L2-P7-17 | Customer | P7.7 | return_request{order_id, items[], reason, condition} |
| DF-L2-P7-18 | P7.7 | DS4 | create_return{rma, label, tracking} |
| DF-L2-P7-19 | P7.7 | DS5 | generate_return_label |
| DF-L2-P7-20 | P7.7 | Customer | return_instructions, label |
| DF-L2-P7-21 | Shipping Provider | P7.7 | return_delivered |
| DF-L2-P7-22 | P7.7 | DS5 | restock_inventory |
| DF-L2-P7-23 | P7.7 | DS4 | process_refund/exchange |
| DF-L2-P7-24 | P7.8 | DS6 | read_templates |
| DF-L2-P7-25 | P7.8 | P11 | fulfillment_notifications |

### P9: Admin Management (8 sub-processes)

| Flow ID | Source | Destination | Data Elements |
|---------|--------|-------------|---------------|
| DF-L2-P9-01 | Admin | P9.1 | query_params{dashboard_type, date_range, market} |
| DF-L2-P9-02 | P9.1 | DS1/DS2/DS3/DS4/DS5/DS7 | read_aggregates |
| DF-L2-P9-03 | P9.1 | Admin | kpis{}, charts{}, recent_activity[] |
| DF-L2-P9-04 | Admin | P9.2 | user_action{list, view, impersonate, suspend, role_change, delete} |
| DF-L2-P9-05 | P9.2 | DS1 | read/write_users |
| DF-L2-P9-06 | P9.2 | DS7 | audit_user_action |
| DF-L2-P9-07 | P9.2 | P11 | user_notification |
| DF-L2-P9-08 | Admin | P9.3 | product_action{create, update, delete, version, publish} |
| DF-L2-P9-09 | P9.3 | DS2 | read/write_products, templates |
| DF-L2-P9-10 | P9.3 | DS7 | audit_product_action |
| DF-L2-P9-11 | Admin | P9.4 | order_action{view, override_status, refund, reship, cancel} |
| DF-L2-P9-12 | P9.4 | DS4/DS5 | read/write_orders, inventory |
| DF-L2-P9-13 | P9.4 | DS7 | audit_order_action |
| DF-L2-P9-14 | P9.4 | P11 | order_notification |
| DF-L2-P9-15 | Admin | P9.5 | gift_action{view, revoke, extend, resend, bulk} |
| DF-L2-P9-16 | P9.5 | DS3 | read/write_gifts |
| DF-L2-P9-17 | P9.5 | DS7 | audit_gift_action |
| DF-L2-P9-18 | P9.5 | P11 | gift_notification |
| DF-L2-P9-19 | Admin | P9.6 | market_config_action{crud_markets, currencies, languages, vat, zones, carriers, flags} |
| DF-L2-P9-20 | P9.6 | DS8 | read/write_market_config |
| DF-L2-P9-21 | P9.6 | DS7 | audit_config_change |
| DF-L2-P9-22 | P9.6 | P12 | config_invalidation_event |
| DF-L2-P9-23 | Admin | P9.7 | system_config_action{payment, email, whatsapp, notifications, rate_limits, features, security} |
| DF-L2-P9-24 | P9.7 | DS8/Vault | read/write_system_config |
| DF-L2-P9-25 | P9.7 | DS7 | audit_system_change |
| DF-L2-P9-26 | Admin | P9.8 | audit_query{filters, date_range, export_format} |
| DF-L2-P9-27 | P9.8 | DS7 | read_audit_logs |
| DF-L2-P9-28 | P9.8 | DS1-DS8 | export_data |
| DF-L2-P9-29 | P9.8 | Admin | audit_results[], export_files |

### P12: Market & Localization (8 sub-processes)

| Flow ID | Source | Destination | Data Elements |
|---------|--------|-------------|---------------|
| DF-L2-P12-01 | Request/Client | P12.1 | headers{}, params{}, geoip_hint, user_id |
| DF-L2-P12-02 | P12.1 | DS8 | read_market_config |
| DF-L2-P12-03 | P12.1 | DS1 | read_user_prefs |
| DF-L2-P12-04 | P12.1 | All Processes | market_context{code, name, config_ref, overridden_by} |
| DF-L2-P12-05 | P12.1 | P12.2 | market_code |
| DF-L2-P12-06 | P12.2 | DS8 | read_currency_config |
| DF-L2-P12-07 | P12.2 | All Processes | currency_context{code, symbol, decimals, format, exchange_ref} |
| DF-L2-P12-08 | P12.1 | P12.3 | market_code |
| DF-L2-P12-09 | P12.3 | DS8 | read_language_config |
| DF-L2-P12-10 | P12.3 | All Processes | language_context{code, direction, locale_tag, date_format, number_format} |
| DF-L2-P12-11 | P12.1 | P12.4 | market_code |
| DF-L2-P12-12 | P12.4 | DS8 | read_vat_config |
| DF-L2-P12-13 | P12.4 | P4/P6 | vat_context{rate, calculation_mode, breakdown_formula} |
| DF-L2-P12-14 | P12.1 | P12.5 | market_code, shipping_address |
| DF-L2-P12-15 | P12.5 | DS8 | read_shipping_zones |
| DF-L2-P12-16 | P12.5 | P6/P7 | zone_context{zone_id, carriers, rates, free_threshold, cod} |
| DF-L2-P12-17 | Caller | P12.6 | key[], locale, fallback_chain, params{} |
| DF-L2-P12-18 | P12.6 | DS6/DS8 | read_translations |
| DF-L2-P12-19 | P12.6 | Caller | localized_string, rtl_flag, formatted_values{} |
| DF-L2-P12-20 | P12.1 | P12.7 | market_code, user_segment |
| DF-L2-P12-21 | P12.7 | DS8 | read_feature_flags |
| DF-L2-P12-22 | P12.7 | All Processes | flags{}, rollout_metadata{} |
| DF-L2-P12-23 | Admin/SuperAdmin | P12.8 | config_change{type, payload, version, reason} |
| DF-L2-P12-24 | P12.8 | DS8 | write_market_config |
| DF-L2-P12-25 | P12.8 | DS7 | audit_config_change |
| DF-L2-P12-26 | P12.8 | DS2/DS6 | update_templates, translations |
| DF-L2-P12-27 | P12.8 | Cache | invalidate{config_version, changed_keys, timestamp} |

---

## 5. Data Store Access Matrix

| Data Store | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 | P11 | P12 |
|------------|----|----|----|----|----|----|----|----|----|-----|-----|-----|
| DS1: Users & Profiles | RW | R | R | R | R | R | R | R | RW | R | R | R |
| DS2: Products & Templates |  | RW | RW | R | R | R | R | R | RW |  |  | RW |
| DS3: Gift Instances |  |  | RW | RW | RW |  |  | R | RW | R |  |  |
| DS4: Orders & Transactions |  |  |  | RW |  | RW | RW | R | RW |  |  |  |
| DS5: Inventory & Shipping |  |  |  |  |  | RW | RW |  | RW |  |  |  |
| DS6: Notifications & Templates |  |  |  |  | RW |  | RW |  | RW | R | RW | RW |
| DS7: Audit & System Logs | RW |  | RW | RW | RW | RW | RW |  | RW |  | RW | RW |
| DS8: Market Config | R | R | R | R | R | R | R | R | RW |  | R | RW |

**Legend:** R = Read, W = Write, RW = Read/Write, blank = No access

---

## 6. Data Flow Validation Checklist

- [ ] All external entity flows documented
- [ ] All Level 1 inter-process flows documented
- [ ] All Level 2 sub-process flows documented for P1, P3, P4, P5, P6, P7, P9, P12
- [ ] Data store access matrix complete and consistent
- [ ] No orphan flows (every flow has source and destination)
- [ ] Sensitivity classification applied to all flows
- [ ] Frequency classification applied to all flows
- [ ] Flow IDs follow naming convention
- [ ] Cross-references to DFD documents valid

---

*Document: DATA-FLOW-REGISTER.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Complete register of all data flows across OBocas.com system*