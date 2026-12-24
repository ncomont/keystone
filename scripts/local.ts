import { join } from 'node:path';

/** The app has no login, so on a computer it must only ever listen to that computer. */
export const HOST = '127.0.0.1';
export const PORT = Number(process.env.KEYSTONE_PORT ?? 4310);

export const ROOT = join(import.meta.dirname, '..');
export const DATA_DIR = process.env.KEYSTONE_DATA_DIR ?? join(ROOT, 'data');
/** Where the local version of D1 keeps its files. */
export const DATABASE_DIR = join(DATA_DIR, 'database');
/** Any fixed identifier: the local files are named after it, so changing it would hide the plan. */
export const LOCAL_DATABASE_ID = '6f0c1a52-9d3e-4b7a-8c41-2e5d7f90b613';
