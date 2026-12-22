CREATE TABLE payment_orders (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, provider TEXT NOT NULL, receiver TEXT NOT NULL,
 amount INTEGER NOT NULL, created INTEGER NOT NULL DEFAULT(unixepoch()),
 sender TEXT, tx TEXT, paid INTEGER, source TEXT, used TEXT UNIQUE
);
--> statement-breakpoint
CREATE INDEX payment_owner ON payment_orders(owner,created);
--> statement-breakpoint
CREATE UNIQUE INDEX payment_once ON payment_orders(provider,tx) WHERE paid IS NOT NULL;
--> statement-breakpoint
CREATE TABLE payment_receipts (
 provider TEXT NOT NULL, tx TEXT NOT NULL, sender TEXT NOT NULL, receiver TEXT NOT NULL,
 amount INTEGER NOT NULL, received INTEGER NOT NULL, PRIMARY KEY(provider,tx)
);
--> statement-breakpoint
CREATE TABLE payment_device (id INTEGER PRIMARY KEY, digest TEXT NOT NULL);
