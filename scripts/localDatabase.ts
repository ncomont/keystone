import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';
import type { D1Database } from '@cloudflare/workers-types';
import { Miniflare } from 'miniflare';
import { DATABASE_DIR, LOCAL_DATABASE_ID, ROOT } from './local.ts';

/** Creates the tables, or brings them up to date with `migrations/`. */
export async function applyMigrations(): Promise<void> {
  const command = ['d1', 'migrations', 'apply', LOCAL_DATABASE_ID];
  await promisify(execFile)(
    join(ROOT, 'node_modules/.bin/cf'),
    [...command, '--local', '--persist-to', DATABASE_DIR],
    { cwd: ROOT, env: { ...process.env, CF_SEND_TELEMETRY: 'false' } },
  );
}

/** Opens the database the local app uses, which must not be running. */
export async function withLocalDatabase(use: (db: D1Database) => Promise<void>): Promise<void> {
  // The Cloudflare tools add this subfolder by themselves.
  const { db, dispose } = await openDatabase(join(DATABASE_DIR, 'v3'));
  try {
    await use(db);
  } finally {
    await dispose();
  }
}

/** Runs the real D1 engine, on files or in memory. Call `dispose` when done. */
export async function openDatabase(directory?: string) {
  const miniflare = new Miniflare({
    resourcePersistencePath: directory,
    workers: [
      {
        config: {
          name: 'scripts',
          compatibilityDate: '2026-12-17',
          env: { DB: { type: 'd1', id: LOCAL_DATABASE_ID } },
          // A Worker must have code, even when only its database is of use.
          manifest: {
            mainModule: 'empty.js',
            modulesRoot: ROOT,
            modules: { 'empty.js': { type: 'esm', contents: 'export default {}' } },
          },
        },
      },
    ],
  });
  const db = (await miniflare.getD1Database('DB')) as unknown as D1Database;
  return { db, dispose: () => miniflare.dispose() };
}
