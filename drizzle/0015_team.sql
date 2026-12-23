CREATE TABLE admin_team(username TEXT PRIMARY KEY, salt TEXT NOT NULL, verifier TEXT NOT NULL, customers INTEGER NOT NULL DEFAULT 0, enabled INTEGER NOT NULL DEFAULT 1);
--> statement-breakpoint
ALTER TABLE admin_sessions ADD COLUMN principal TEXT NOT NULL DEFAULT '';
