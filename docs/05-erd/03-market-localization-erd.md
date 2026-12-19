# OBocas.com – Market & Localization ERD

---

## 1. Market & Localization Diagram

```mermaid
erDiagram
    countries ||--o{ market_languages : "supported languages"
    languages ||--o{ market_languages : "available in"
    countries ||--o{ profiles : "market preference"
    languages ||--o{ profiles : "language preference"

    countries {
        string id PK "KSA, BGD"
        jsonb name_translations "AR, EN, BN"
        string currency_code "SAR, BDT"
        string timezone "Asia/Riyadh, Asia/Dhaka"
        boolean is_active
    }

    languages {
        string id PK "ar, en, bn"
        string name_native
        string text_direction "ltr, rtl"
        boolean is_active
    }

    market_languages {
        string market_id PK, FK "countries.id"
        string language_id PK, FK "languages.id"
        boolean is_default
    }
```

---

## 2. Market Configuration Details

### Saudi Arabia (KSA)
- **ID:** `KSA`
- **Default Language:** `ar`
- **Supported Languages:** `ar`, `en`, `bn`
- **Currency:** `SAR`
- **Timezone:** `Asia/Riyadh`

### Bangladesh (BD)
- **ID:** `BGD`
- **Default Language:** `bn`
- **Supported Languages:** `bn`, `en`, `ar`
- **Currency:** `BDT`
- **Timezone:** `Asia/Dhaka`

---

## 3. Relationship Documentation

| Parent Table | Child Table | Relationship | Explanation |
|--------------|-------------|--------------|-------------|
| countries | market_languages | 1:N | A country supports multiple languages. |
| languages | market_languages | 1:N | A language can be active in multiple countries. |
| countries | profiles | 1:N | Users are associated with a primary market. |
| languages | profiles | 1:N | Users have a preferred interface language. |

---

## 4. Localization Strategy
- **JSONB Translations:** Used for entity names (categories, templates) to support AR, EN, and BN without separate translation tables.
- **Independence:** Market (Catalog/Currency) is decoupled from Language (UI text), allowing a Bengali speaker in KSA to see SAR prices.
