CREATE TABLE slip_senders(id TEXT PRIMARY KEY, provider TEXT NOT NULL CHECK(provider IN ('bkash','nagad')), label TEXT NOT NULL COLLATE NOCASE UNIQUE, active INTEGER NOT NULL DEFAULT 1);
--> statement-breakpoint
CREATE TABLE manual_slips(provider TEXT NOT NULL, tx TEXT NOT NULL, amount INTEGER NOT NULL, occurred INTEGER NOT NULL, label TEXT NOT NULL, added INTEGER NOT NULL DEFAULT(unixepoch()), PRIMARY KEY(provider,tx));
--> statement-breakpoint
CREATE INDEX slip_order_lookup ON payment_orders(provider,tx,amount,created);
--> statement-breakpoint
CREATE INDEX manual_slips_added ON manual_slips(added DESC);
