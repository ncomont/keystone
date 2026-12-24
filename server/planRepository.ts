import type { D1Database } from '@cloudflare/workers-types';
import {
  INITIAL_PLAN,
  type Plan,
  SCHEMA_VERSION,
  type StoredPlan,
  toStoredPlan,
} from '../shared/plan.ts';
import { upgradePlan } from '../shared/upgradePlan.ts';

export class RevisionConflictError extends Error {}

interface PlanRow {
  schema_version: number;
  revision: number;
  content: string;
}

/** Stores the plan as one JSON document. */
export class PlanRepository {
  readonly #db: D1Database;
  readonly #upgrade: typeof upgradePlan;

  constructor(db: D1Database, upgrade = upgradePlan) {
    this.#db = db;
    this.#upgrade = upgrade;
  }

  /** Throws on an unreadable plan rather than starting over with an empty one. */
  async load(): Promise<StoredPlan> {
    const row = await this.#db
      .prepare('SELECT schema_version, revision, content FROM plan')
      .first<PlanRow>();
    if (!row) return toStoredPlan(INITIAL_PLAN, 0);

    const plan = this.#upgrade(JSON.parse(row.content), row.schema_version);
    if (row.schema_version === SCHEMA_VERSION) return toStoredPlan(plan, row.revision);
    return this.#saveUpgraded(plan, row.revision);
  }

  async save(plan: Plan, expectedRevision: number): Promise<StoredPlan> {
    const next = toStoredPlan(plan, expectedRevision + 1);
    // The write itself checks the revision, so that two requests cannot pass the check together.
    const { meta } = await this.#db
      .prepare(
        `INSERT INTO plan (id, schema_version, revision, content) VALUES (1, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           schema_version = excluded.schema_version,
           revision = excluded.revision,
           content = excluded.content
         WHERE plan.revision = ?`,
      )
      .bind(next.schemaVersion, next.revision, JSON.stringify(plan), expectedRevision)
      .run();
    if (meta.changes === 0) throw new RevisionConflictError();
    return next;
  }

  /** The new revision makes tabs still using the older format reload. */
  async #saveUpgraded(plan: Plan, revision: number): Promise<StoredPlan> {
    try {
      return await this.save(plan, revision);
    } catch (error) {
      // Another request upgraded it in between.
      if (error instanceof RevisionConflictError) return this.load();
      throw error;
    }
  }
}
