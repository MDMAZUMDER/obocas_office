-- Only the reviewed revision. Archive objects remain available to issued gifts.
CREATE TABLE IF NOT EXISTS catalog_backup_0020 (id INTEGER PRIMARY KEY, version INTEGER, value TEXT);
--> statement-breakpoint
INSERT OR IGNORE INTO catalog_backup_0020
SELECT id,version,value FROM shop_settings
WHERE id=1 AND version=37 AND json_array_length(value,'$.templates')=7
AND json_extract(value,'$.payment.prices.tfb9e6856d4d443a1')=299
AND (SELECT count(DISTINCT json_extract(j.value,'$.id')) FROM json_each(shop_settings.value,'$.templates') j)=7
AND (SELECT count(*) FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='tfb9e6856d4d443a1' AND j.value->>'live'=1 AND j.value->>'title'='অ্যানিভার্সারি সারপ্রাইজ')=1
AND (SELECT count(*) FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='t9c418b4fa27c424f' AND j.value->>'live'=0 AND j.value->>'title'='অ্যানিভার্সারি সারপ্রাইজ')=1
AND (SELECT count(*) FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='tc4d78dd37b194df4' AND j.value->>'live'=0 AND j.value->>'title'='অ্যানিভার্সারি সারপ্রাইজ')=1
AND (SELECT count(*) FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='td3d7dcdf25414ce8' AND j.value->>'live'=0 AND j.value->>'title'='অ্যানিভার্সারি সারপ্রাইজ')=1
AND (SELECT count(*) FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='t675849fbe76b498a' AND j.value->>'live'=0 AND j.value->>'title'='অ্যানিভার্সারি সারপ্রাইজ')=1
AND (SELECT count(*) FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='t2435311ec0194f4b' AND j.value->>'live'=0 AND j.value->>'title'='নতুন গিফট')=1
AND (SELECT count(*) FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='t73e09beda27c5b0d' AND j.value->>'live'=1 AND j.value->>'title'='Heart Tree Birthday')=1;
--> statement-breakpoint
UPDATE shop_settings SET version=version+1,value=json_set(value,'$.templates',
 json_array(json((SELECT j.value FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'='tfb9e6856d4d443a1'))),
 '$.payment.prices',json((SELECT json_group_object(p.key,p.value) FROM json_each(shop_settings.value,'$.payment.prices') p WHERE p.key NOT IN
 (SELECT j.value->>'id' FROM json_each(shop_settings.value,'$.templates') j WHERE j.value->>'id'<>'tfb9e6856d4d443a1'))))
WHERE id=1 AND version=37 AND value=(SELECT value FROM catalog_backup_0020 WHERE id=1);

--> statement-breakpoint
DROP TABLE IF EXISTS catalog_review_0021;
