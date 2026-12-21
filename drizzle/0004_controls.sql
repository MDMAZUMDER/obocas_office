ALTER TABLE members ADD COLUMN suspended INTEGER NOT NULL DEFAULT 0 CHECK(suspended IN (0,1));
--> statement-breakpoint
ALTER TABLE members ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE google_sessions ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0;
