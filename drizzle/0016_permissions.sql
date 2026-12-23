ALTER TABLE admin_team ADD COLUMN permissions TEXT NOT NULL DEFAULT '[]';
--> statement-breakpoint
UPDATE admin_team SET permissions=CASE WHEN customers=1 THEN '[3,6,11]' ELSE '[3]' END;
