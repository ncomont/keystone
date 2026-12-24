-- The whole plan is one JSON document. Its format is versioned by `schema_version` and upgraded in
-- shared/upgradePlan.ts: a change to the plan does not need a new file here.
CREATE TABLE plan (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  schema_version INTEGER NOT NULL,
  revision INTEGER NOT NULL,
  content TEXT NOT NULL
);
