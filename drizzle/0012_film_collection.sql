-- Retire old listings only. Issued links carry their original payloads.
UPDATE shop_settings SET value=json_set(value,'$.templates',json('[]'),'$.hidden',json('[]'),'$.featured',0,'$.designs',json('{}')),version=version+1 WHERE id=1;
