import { v1 } from './migrations/v1.ts';
import { v5 } from './migrations/v5.ts';
import { v4 } from './migrations/v4.ts';
import { v3 } from './migrations/v3.ts';
import { v2 } from './migrations/v2.ts';
import { atomic, type Connection } from './connection.ts';
import { seedCategories } from '../domain/catalog.ts';
import type { Category } from '../types/finance.ts';

export async function migrate(db: Connection) {
  await db.execAsync('PRAGMA foreign_keys=ON');
  await atomic(db, async () => {
    const version = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))
      ?.user_version;
    if (version === 5) return;
    if (version !== 0 && version !== 1 && version !== 2 && version !== 3 && version !== 4)
      throw new Error('Versi basis data belum didukung.');
    if (version < 2) {
      if (version === 0) await db.execAsync(v1);
      await db.execAsync(v2);
      const now = Date.now();
      await db.runAsync('UPDATE wallets SET created_at=?,updated_at=?', now, now);
      await db.runAsync('UPDATE categories SET created_at=?,updated_at=?', now, now);
      const existing = await db.getAllAsync<Category>('SELECT * FROM categories');
      for (const c of seedCategories(existing, now)) {
        await db.runAsync(
          'INSERT INTO categories(id,name,kind,icon,color,position,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)',
          c.id,
          c.name,
          c.kind,
          c.icon,
          c.color,
          c.position,
          now,
          now,
        );
      }
    }
    if (version < 3) await db.execAsync(v3);
    if (version < 4) await db.execAsync(v4);
    await db.execAsync(v5);
    if ((await db.getAllAsync('PRAGMA foreign_key_check')).length)
      throw new Error('Relasi data tidak valid.');
    await db.execAsync('PRAGMA user_version=5');
  });
}
