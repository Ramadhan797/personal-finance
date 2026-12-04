// Periode perpanjangan diturunkan dari aturan bertanggal.
export const v3 = `
CREATE TABLE budgets (
  id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 80),
  archived INTEGER NOT NULL CHECK(archived IN (0,1)), updated_at INTEGER NOT NULL
);
CREATE TABLE budget_rules (
  id TEXT PRIMARY KEY NOT NULL, budget_id TEXT NOT NULL REFERENCES budgets(id),
  start INTEGER NOT NULL, until INTEGER CHECK(until >= start),
  cadence TEXT NOT NULL CHECK(cadence IN ('day','week','month','year','custom')),
  days INTEGER NOT NULL CHECK(days >= 1), amount INTEGER NOT NULL CHECK(typeof(amount)='integer' AND amount BETWEEN 1 AND 9007199254740991),
  category_id TEXT REFERENCES categories(id), wallet_id TEXT REFERENCES wallets(id),
  renew INTEGER NOT NULL CHECK(renew IN (0,1)), warnings INTEGER NOT NULL CHECK(warnings BETWEEN 0 AND 15),
  UNIQUE(budget_id,start)
);
CREATE TABLE budget_alerts (
  id TEXT PRIMARY KEY NOT NULL, budget_id TEXT NOT NULL REFERENCES budgets(id),
  start INTEGER NOT NULL, threshold INTEGER NOT NULL CHECK(threshold IN (50,75,90,100)),
  UNIQUE(budget_id,start,threshold)
);
`;
