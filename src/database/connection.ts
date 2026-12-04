export type Param = string | number | null;
export interface Connection {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...values: Param[]): Promise<unknown>;
  getFirstAsync<T>(sql: string): Promise<T | null>;
  getAllAsync<T>(sql: string): Promise<T[]>;
}
// Adapter native memiliki koneksi privat. Semua akses koneksi diserialkan oleh repositori.
export async function atomic<T>(db: Connection, fn: () => Promise<T>, write = true) {
  await db.execAsync(write ? 'BEGIN IMMEDIATE' : 'BEGIN');
  try {
    const result = await fn();
    await db.execAsync('COMMIT');
    return result;
  } catch (error) {
    await db.execAsync('ROLLBACK');
    throw error;
  }
}
