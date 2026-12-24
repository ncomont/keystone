import { applyMigrations } from './localDatabase.ts';

/** Runs before the app starts, so that the owner never has to think about the database. */
await applyMigrations();
