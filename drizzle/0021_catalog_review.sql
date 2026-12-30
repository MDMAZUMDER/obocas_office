-- Review only catalog metadata for the skipped revision. Never copy payment details.
CREATE TABLE IF NOT EXISTS catalog_review_0021 AS
SELECT j.value->>'id' AS template_id, j.value->>'title' AS title,
 j.value->>'live' AS live, json_extract(s.value,'$.payment.prices.tfb9e6856d4d443a1') AS keeper_price
FROM shop_settings s, json_each(s.value,'$.templates') j WHERE s.id=1 AND s.version=37;
