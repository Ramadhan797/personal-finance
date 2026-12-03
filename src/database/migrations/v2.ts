export const v2 = `
ALTER TABLE wallets ADD COLUMN type TEXT NOT NULL DEFAULT 'cash' CHECK(type IN ('cash','bank','digital','savings','other'));
ALTER TABLE wallets ADD COLUMN opening INTEGER NOT NULL DEFAULT 0 CHECK(opening BETWEEN 0 AND 9007199254740991);
ALTER TABLE wallets ADD COLUMN icon TEXT NOT NULL DEFAULT '◈';
ALTER TABLE wallets ADD COLUMN color TEXT NOT NULL DEFAULT '#E3B53C';
ALTER TABLE wallets ADD COLUMN created_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wallets ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE categories ADD COLUMN position INTEGER NOT NULL DEFAULT 0;
ALTER TABLE categories ADD COLUMN created_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE categories ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0;
CREATE INDEX categories_group ON categories(kind,parent_id,position);
ALTER TABLE entries RENAME TO entries_v1;
CREATE TABLE entries (
 id TEXT PRIMARY KEY NOT NULL, wallet_id TEXT NOT NULL REFERENCES wallets(id),
 category_id TEXT, kind TEXT NOT NULL CHECK(kind IN ('expense','income','transfer','increase','decrease')),
 title TEXT NOT NULL CHECK(length(trim(title))>0),
 amount INTEGER NOT NULL CHECK(amount BETWEEN 1 AND 9007199254740991), occurred_at INTEGER NOT NULL,
 target_id TEXT REFERENCES wallets(id), notes TEXT NOT NULL DEFAULT '',
 archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN(0,1)),
 created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0,
 FOREIGN KEY(category_id,kind) REFERENCES categories(id,kind),
 CHECK((kind='transfer' AND target_id IS NOT NULL AND target_id<>wallet_id AND category_id IS NULL)
 OR (kind IN('income','expense') AND category_id IS NOT NULL AND target_id IS NULL)
 OR (kind IN('increase','decrease') AND category_id IS NULL AND target_id IS NULL))
) STRICT;
INSERT INTO entries(id,wallet_id,category_id,kind,title,amount,occurred_at,created_at,updated_at)
 SELECT id,wallet_id,category_id,kind,title,amount,occurred_at,occurred_at,occurred_at FROM entries_v1;
DROP TABLE entries_v1;
CREATE INDEX entries_recent ON entries(archived,occurred_at DESC,id);
CREATE INDEX entries_wallet ON entries(wallet_id,occurred_at);
CREATE INDEX entries_target ON entries(target_id) WHERE target_id IS NOT NULL;
CREATE INDEX entries_category ON entries(category_id);
CREATE TABLE settings (id INTEGER PRIMARY KEY CHECK(id=1),onboarded INTEGER NOT NULL CHECK(onboarded IN(0,1)),revision INTEGER NOT NULL) STRICT;
INSERT INTO settings VALUES(1,EXISTS(SELECT 1 FROM wallets),0);
`;

