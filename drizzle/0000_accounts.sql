CREATE TABLE advisors (id TEXT PRIMARY KEY, name TEXT NOT NULL, records TEXT NOT NULL DEFAULT '[]', rev INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE shared_terms (id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL, rev INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE owner_binding (id INTEGER PRIMARY KEY CHECK(id=1), uid TEXT NOT NULL);
