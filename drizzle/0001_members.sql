CREATE TABLE members (
 id TEXT PRIMARY KEY,
 created INTEGER NOT NULL DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE bookmarks (
 owner TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 item TEXT NOT NULL,
 payload TEXT NOT NULL CHECK(length(payload) BETWEEN 50 AND 2048),
 created INTEGER NOT NULL DEFAULT (unixepoch()),
 PRIMARY KEY(owner,item)
);
--> statement-breakpoint
CREATE TABLE tickets (
 id TEXT PRIMARY KEY,
 owner TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 question TEXT NOT NULL,
 answer TEXT,
 created INTEGER NOT NULL DEFAULT (unixepoch()),
 answered INTEGER
);
--> statement-breakpoint
CREATE INDEX ticket_owner ON tickets(owner,created);
--> statement-breakpoint
CREATE TABLE reviews (
 owner TEXT PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
 id TEXT UNIQUE NOT NULL,
 stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5),
 message TEXT NOT NULL,
 approved INTEGER NOT NULL DEFAULT 0,
 created INTEGER NOT NULL DEFAULT (unixepoch())
);
