ALTER TABLE admin_team ADD COLUMN created INTEGER;
--> statement-breakpoint
ALTER TABLE admin_team ADD COLUMN last_login INTEGER;
--> statement-breakpoint
CREATE INDEX admin_principal ON admin_sessions(principal);
--> statement-breakpoint
CREATE TABLE team_events(id INTEGER PRIMARY KEY, at INTEGER NOT NULL DEFAULT(unixepoch()), actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '');
--> statement-breakpoint
CREATE TRIGGER team_added AFTER INSERT ON admin_team BEGIN
 UPDATE admin_team SET created=unixepoch() WHERE username=NEW.username;
 INSERT INTO team_events(actor,action,target,detail) VALUES('super','create',NEW.username,NEW.permissions);
END;
--> statement-breakpoint
CREATE TRIGGER team_deleted AFTER DELETE ON admin_team BEGIN
 DELETE FROM admin_sessions WHERE principal=OLD.salt;
 INSERT INTO team_events(actor,action,target) VALUES('super','remove',OLD.username);
END;
--> statement-breakpoint
CREATE TRIGGER team_changed AFTER UPDATE OF username,salt,enabled,permissions ON admin_team BEGIN
 DELETE FROM admin_sessions WHERE principal=OLD.salt AND (NEW.enabled=0 OR NEW.salt<>OLD.salt OR OLD.username<>NEW.username);
 INSERT INTO team_events(actor,action,target,detail) VALUES('super',
 CASE WHEN NEW.username<>OLD.username THEN 'rename' WHEN NEW.salt<>OLD.salt THEN 'reset'
 WHEN NEW.enabled<>OLD.enabled THEN CASE WHEN NEW.enabled THEN 'enable' ELSE 'disable' END ELSE 'access' END,
 OLD.username, CASE WHEN NEW.username<>OLD.username THEN NEW.username WHEN NEW.permissions<>OLD.permissions THEN NEW.permissions ELSE '' END);
END;
--> statement-breakpoint
CREATE TRIGGER team_login AFTER INSERT ON admin_sessions WHEN NEW.principal<>'' BEGIN
 UPDATE admin_team SET last_login=unixepoch() WHERE salt=NEW.principal;
END;
