import { DatabaseSync } from 'node:sqlite';
export function database(path = ':memory:') {
  const sqlite = new DatabaseSync(path);
  return {
    sqlite,
    adapter: {
      execAsync: async (sql) => sqlite.exec(sql),
      runAsync: async (sql, ...args) => sqlite.prepare(sql).run(...args),
      getFirstAsync: async (sql) => sqlite.prepare(sql).get() ?? null,
      getAllAsync: async (sql) => sqlite.prepare(sql).all(),
    },
  };
}
