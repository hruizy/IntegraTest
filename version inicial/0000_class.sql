CREATE TABLE IF NOT EXISTS member(
 id TEXT PRIMARY KEY, credential TEXT UNIQUE NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','member')), active INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS one_admin ON member(role) WHERE role='admin';
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS material(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES member(id), title TEXT NOT NULL, code TEXT NOT NULL, topic TEXT NOT NULL, author TEXT NOT NULL,
 revision INTEGER NOT NULL, updated INTEGER NOT NULL, sha TEXT NOT NULL, objectKey TEXT NOT NULL, size INTEGER NOT NULL, op TEXT NOT NULL UNIQUE, removed INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS current_sha ON material(sha) WHERE removed=0;
