# Stage 7 Test Data — OBocas.com Digital Gift Store

## Overview

This document describes the test data seeded by `01-test-users.sql` through `09-test-admin.sql`.

## Test Users

| Email | Role | Market |
|-------|------|--------|
| saudi.customer@example.com | Customer | KSA |
| bangladesh.customer@example.com | Customer | BGD |
| admin@obocas.com | Super Admin | Global |

Profiles are created via trigger after `auth.users` insertion.

## Localization

### Markets

| ID | Name (en) | Currency | Timezone |
|----|-----------|----------|----------|
| KSA | Saudi Arabia | SAR | Asia/Riyadh |
| BGD | Bangladesh | BDT | Asia/Dhaka |

### Languages

| ID | Native Name | Direction |
|----|-------------|-----------|
| ar | العربية | rtl |
| en | English | ltr |
| bn | বাংলা | ltr |

### Market Languages

| Market | Default Language | Supported Languages |
|--------|------------------|---------------------|
| KSA | ar | ar, en, bn |
| BGD | bn | bn, en, ar |

## Gift Templates

| Slug | Category | Type | Price (SAR) | Price (BDT) |
|------|----------|------|-------------|-------------|
| birthday-card-01 | birthdays | card | 50.00 | 1500.00 |
| anniversary-card-01 | anniversaries | card | 65.00 | 2000.00 |

## Gift Instances

| Template | Buyer | Status | Slug Hash | Custom Data |
|----------|-------|--------|-----------|-------------|
| birthday-card-01 | saudi.customer | published | sha256('gift-slug-001') | Happy Birthday, red theme |
| birthday-card-01 | bangladesh.customer | draft | sha256('gift-slug-002') | Celebrate!, blue theme |
| anniversary-card-01 | bangladesh.customer | draft | sha256('gift-slug-003') | Happy Anniversary!, gold theme |

## Orders & Payments

| Order | Buyer | Market | Status | Total | Transaction |
|-------|-------|--------|--------|-------|-------------|
| Order 1 | saudi.customer | KSA | paid | 50.00 | txn_saudi_001 (succeeded) |
| Order 2 | bangladesh.customer | BGD | pending | 1500.00 | — |

## Digital Delivery

| Gift Instance | Channel | Scheduled | Status |
|---------------|---------|-----------|--------|
| saudi published gift | email | +1 day | pending |
| bangladesh draft gift | whatsapp | +2 days | pending |

## Gift Media Assets

| Gift Instance | Type | Path | Size |
|---------------|------|------|------|
| saudi published gift | image | gift-media/birthday-card-01/cover.jpg | 245760 |
| bangladesh draft gift | image | gift-media/anniversary-card-01/cover.png | 312480 |

## Admin

| User | Role | Activity |
|------|------|----------|
| admin@obocas.com | super_admin | gift_published |

## Digital-Only Scope

No physical products, inventory, warehouse, shipping, courier, or physical fulfillment entities exist in any test data. Removed tables (`user_addresses`, `gift_responses`, `gift_interactions`) are not referenced.
