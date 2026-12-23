CREATE TABLE admin_login(id INTEGER PRIMARY KEY CHECK(id=1), username TEXT NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE admin_sessions(token TEXT PRIMARY KEY, expires INTEGER NOT NULL, deadline INTEGER NOT NULL);
