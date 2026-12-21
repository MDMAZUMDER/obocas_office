CREATE TABLE shop_settings (
 id INTEGER PRIMARY KEY CHECK(id=1),
 version INTEGER NOT NULL,
 value TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE gift_profiles (
 owner TEXT PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
 value TEXT NOT NULL
);
