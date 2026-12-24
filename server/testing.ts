import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { openDatabase } from '../scripts/localDatabase.ts';

const MIGRATIONS = join(import.meta.dirname, '../migrations');

/** An empty database in memory. Call `dispose` when done. */
export async function createTestDatabase() {
  const { db, dispose } = await openDatabase();
  for (const file of (await readdir(MIGRATIONS)).sort()) {
    const statements = (await readFile(join(MIGRATIONS, file), 'utf8'))
      .replace(/^--.*$/gm, '')
      .split(';')
      .filter((statement) => statement.trim());
    await db.batch(statements.map((statement) => db.prepare(statement)));
  }
  return { db, dispose };
}
