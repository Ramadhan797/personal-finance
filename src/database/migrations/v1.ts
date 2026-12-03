// Nominal positif, arah transaksi ditentukan oleh jenis kategori.
export const v1 = `
CREATE TABLE wallets (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK(length(trim(name)) > 0),
  archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0,1))
) STRICT;
CREATE TABLE categories (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('income','expense')),
  name TEXT NOT NULL CHECK(length(trim(name)) > 0),
  icon TEXT, color TEXT,
  archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0,1)),
  parent_id TEXT CHECK(parent_id IS NULL OR parent_id <> id),
  UNIQUE(id,kind),
  FOREIGN KEY(parent_id,kind) REFERENCES categories(id,kind) ON DELETE RESTRICT
) STRICT;
CREATE TABLE entries (
  id TEXT PRIMARY KEY NOT NULL,
  wallet_id TEXT NOT NULL REFERENCES wallets(id) ON DELETE RESTRICT,
  category_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL CHECK(length(trim(title)) > 0),
  amount INTEGER NOT NULL CHECK(amount BETWEEN 1 AND 9007199254740991),
  occurred_at INTEGER NOT NULL,
  FOREIGN KEY(category_id,kind) REFERENCES categories(id,kind) ON DELETE RESTRICT
) STRICT;
CREATE INDEX entries_recent ON entries(occurred_at DESC, id);
`;
