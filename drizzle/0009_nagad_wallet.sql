-- The operator confirmed that both wallets use the same receiving number.
UPDATE shop_settings
SET value=json_set(value,'$.payment.nagad',json_extract(value,'$.payment.bkash')),
    version=version+1
WHERE id=1 AND version=7 AND json_extract(value,'$.payment.nagad')=''
  AND json_extract(value,'$.payment.enabled')=1
  AND json_extract(value,'$.payment.price')=600
  AND json_extract(value,'$.payment.bkash') GLOB '01[3-9][0-9][0-9][0-9][0-9][0-9]795';
