# OBocas.com – Market & Localization Schema

---

## 1. Countries/Markets (countries)
- **Purpose:** Defines the top-level operating markets (KSA, BD).

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | text | PK (3-char code) | `KSA`, `BGD` |
| name_translations | jsonb | NOT NULL | `{"ar": "السعودية", "en": "Saudi Arabia", "bn": "সৌদি আরব"}` |
| currency_code | text | NOT NULL | `SAR`, `BDT` |
| timezone | text | NOT NULL | `Asia/Riyadh`, `Asia/Dhaka` |
| is_active | boolean | DEFAULT true | Market availability |

---

## 2. Languages (languages)
- **Purpose:** Supported system languages across all markets.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | text | PK (2-char code) | `ar`, `en`, `bn` |
| name_native | text | NOT NULL | `العربية`, `English`, `বাংলা` |
| text_direction | text | DEFAULT 'ltr' | `rtl` for Arabic, `ltr` for others |
| is_active | boolean | DEFAULT true | Language availability |

---

## 3. Market Languages (market_languages)
- **Purpose:** Maps which languages are active in which markets.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| market_id | text | FK, PK | `countries.id` |
| language_id | text | FK, PK | `languages.id` |
| is_default | boolean | DEFAULT false | Primary language for that market |

---

## 4. Design Intent
- **Independence:** Users can browse the KSA market in Bengali (BN) or the BD market in Arabic (AR).
- **Format Handling:** `timezone` and `currency_code` allow the frontend and Edge Functions to format dates and prices correctly based on the selected market context.
