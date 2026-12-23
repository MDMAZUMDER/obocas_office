-- Freeze the enabled store's current destinations for pre-binding receivers.
-- Never re-bind an already paired key after a wallet change.
UPDATE payment_device
SET digest = digest || ':' ||
  coalesce(json_extract(s.value,'$.payment.bkash'),'') || ':' ||
  coalesce(json_extract(s.value,'$.payment.nagad'),'')
FROM shop_settings AS s
WHERE payment_device.id=1 AND s.id=1 AND length(digest)=64
  AND digest NOT GLOB '*[^0-9a-f]*'
  AND json_extract(s.value,'$.payment.enabled')=1;
