-- Owner's outgoing payment. The merchant is deliberately not a valid credit sender.
INSERT OR IGNORE INTO payment_receipts(provider,tx,sender,receiver,amount,received)
VALUES ('bkash','DIQ5WPNRTJ','LINK 3 TECHNOLOGIES',
  COALESCE((SELECT json_extract(value,'$.payment.bkash') FROM shop_settings WHERE id=1 AND json_valid(value)),''),30,1790436852);
