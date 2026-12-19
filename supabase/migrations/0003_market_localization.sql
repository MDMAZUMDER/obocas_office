-- 0003_market_localization.sql
CREATE TABLE public.countries (
    id text PRIMARY KEY, -- KSA, BGD
    name_translations jsonb NOT NULL,
    currency_code text NOT NULL,
    timezone text NOT NULL,
    is_active boolean DEFAULT true
);

CREATE TABLE public.languages (
    id text PRIMARY KEY, -- ar, en, bn
    name_native text NOT NULL,
    text_direction text DEFAULT 'ltr',
    is_active boolean DEFAULT true
);

CREATE TABLE public.market_languages (
    market_id text REFERENCES public.countries(id) ON DELETE CASCADE,
    language_id text REFERENCES public.languages(id) ON DELETE CASCADE,
    is_default boolean DEFAULT false,
    PRIMARY KEY (market_id, language_id)
);
