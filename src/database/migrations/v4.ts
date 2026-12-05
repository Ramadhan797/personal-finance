// Tambahan tabel saja. Buku keuangan dan aturan anggaran v3 tetap menjadi sumber data.
const metadata =
  'created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, archived INTEGER NOT NULL CHECK(archived IN(0,1))';
const max = '9007199254740991';
export const v4 = `
CREATE TABLE goals(id TEXT PRIMARY KEY,name TEXT NOT NULL CHECK(length(trim(name))>0),
 target INTEGER NOT NULL CHECK(target BETWEEN 1 AND ${max}),due TEXT,description TEXT NOT NULL,
 icon TEXT NOT NULL,color TEXT NOT NULL,priority TEXT NOT NULL CHECK(priority IN('low','normal','high')),
 wallet_id TEXT REFERENCES wallets(id),${metadata}) STRICT;
CREATE TABLE allocations(id TEXT PRIMARY KEY,goal_id TEXT NOT NULL REFERENCES goals(id),
 wallet_id TEXT NOT NULL REFERENCES wallets(id),delta INTEGER NOT NULL CHECK(delta<>0 AND delta BETWEEN -${max} AND ${max}),
 created_at INTEGER NOT NULL) STRICT;
CREATE INDEX allocations_goal_wallet ON allocations(goal_id,wallet_id);
CREATE TABLE obligations(id TEXT PRIMARY KEY,kind TEXT NOT NULL CHECK(kind IN('debt','receivable')),
 title TEXT NOT NULL,party TEXT NOT NULL,principal INTEGER NOT NULL CHECK(principal BETWEEN 1 AND ${max}),
 opened TEXT NOT NULL,due TEXT,notes TEXT NOT NULL,installment INTEGER NOT NULL CHECK(installment BETWEEN 0 AND ${max}),
 wallet_id TEXT REFERENCES wallets(id),${metadata}) STRICT;
CREATE TABLE payments(id TEXT PRIMARY KEY,obligation_id TEXT NOT NULL REFERENCES obligations(id),
 wallet_id TEXT NOT NULL REFERENCES wallets(id),paid TEXT NOT NULL,principal INTEGER NOT NULL CHECK(principal BETWEEN 0 AND ${max}),
 interest INTEGER NOT NULL CHECK(interest BETWEEN 0 AND ${max}),fee INTEGER NOT NULL CHECK(fee BETWEEN 0 AND ${max}),
 entry_id TEXT UNIQUE REFERENCES entries(id),${metadata},CHECK(principal>0 OR interest>0 OR fee>0),
 CHECK((interest=0 AND fee=0) OR entry_id IS NOT NULL)) STRICT;
CREATE INDEX payments_obligation ON payments(obligation_id,paid);
`;
