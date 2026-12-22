-- One-time activation of the existing shop revision. Never enable new installs
-- or override an operator's subsequent edits.
UPDATE shop_settings
SET value = json_set(value, '$.payment.enabled', json('true')), version = version + 1
WHERE id = 1 AND version = 6
  AND json_type(value,'$.payment.enabled') = 'false'
  AND json_extract(value,'$.payment.price') = 600
  AND json_extract(value,'$.payment.nagad') = ''
  AND json_extract(value,'$.payment.bkash') GLOB '01[3-9][0-9][0-9][0-9][0-9][0-9]795';
