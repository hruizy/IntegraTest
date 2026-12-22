CREATE TABLE IF NOT EXISTS contribution(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES member(id), author TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('question','date','issue','service')), content TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','removed')),
 updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS contribution_unique ON contribution(kind,content) WHERE status!='removed';
