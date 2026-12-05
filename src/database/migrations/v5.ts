export const v5 = `
CREATE TABLE schedules(id TEXT PRIMARY KEY, status TEXT NOT NULL CHECK(status IN ('active','paused','archived')),created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL) STRICT;
CREATE TABLE schedule_rules(
 id TEXT PRIMARY KEY,schedule_id TEXT NOT NULL REFERENCES schedules(id),issued INTEGER NOT NULL,effective TEXT NOT NULL,until TEXT,cursor INTEGER NOT NULL CHECK(cursor>=0),
 title TEXT NOT NULL,kind TEXT NOT NULL CHECK(kind IN ('income','expense','installment')),subscription INTEGER NOT NULL CHECK(subscription IN(0,1)),
 amount INTEGER NOT NULL CHECK(amount BETWEEN 0 AND 9007199254740991),interest INTEGER NOT NULL CHECK(interest BETWEEN 0 AND 9007199254740991),fee INTEGER NOT NULL CHECK(fee BETWEEN 0 AND 9007199254740991),
 wallet_id TEXT NOT NULL REFERENCES wallets(id),category_id TEXT REFERENCES categories(id),obligation_id TEXT REFERENCES obligations(id),
 anchor TEXT NOT NULL,ends TEXT,frequency TEXT NOT NULL CHECK(frequency IN('day','week','month','year')),step INTEGER NOT NULL CHECK(step BETWEEN 1 AND 999),
 automatic INTEGER NOT NULL CHECK(automatic IN(0,1)),lead INTEGER NOT NULL CHECK(lead BETWEEN 0 AND 365), notes TEXT NOT NULL,
 UNIQUE(schedule_id,issued),UNIQUE(id,schedule_id),CHECK(ends IS NULL OR ends>=anchor),CHECK((kind='installment')=(obligation_id IS NOT NULL)),CHECK(subscription=0 OR kind='expense')
) STRICT;
CREATE TABLE occurrences(
 id TEXT PRIMARY KEY,schedule_id TEXT NOT NULL REFERENCES schedules(id),rule_id TEXT NOT NULL,due TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN('pending','review','recorded','skipped','cancelled')),
 recording TEXT CHECK(recording IN('auto','manual')),entry_id TEXT UNIQUE REFERENCES entries(id),payment_id TEXT UNIQUE REFERENCES payments(id),
 reason TEXT NOT NULL,updated_at INTEGER NOT NULL,UNIQUE(schedule_id,due),FOREIGN KEY(rule_id,schedule_id) REFERENCES schedule_rules(id,schedule_id),
 CHECK((status IN('recorded','cancelled') AND (entry_id IS NULL)<>(payment_id IS NULL) AND recording IS NOT NULL) OR
 (status NOT IN('recorded','cancelled') AND entry_id IS NULL AND payment_id IS NULL AND recording IS NULL))
) STRICT;
CREATE INDEX occurrences_due ON occurrences(status,due);
`;
