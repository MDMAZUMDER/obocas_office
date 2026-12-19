CREATE TABLE google_sessions (
 token TEXT PRIMARY KEY,
 subject TEXT NOT NULL,
 display_name TEXT NOT NULL,
 expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX google_session_expiry ON google_sessions(expires);
