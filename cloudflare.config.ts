import { bindings, defineConfig } from 'cf/config';
import { DEPLOYMENT } from './deployment.ts';
import { LOCAL_DATABASE_ID } from './scripts/local.ts';
import * as entrypoint from './server/worker.ts' with { type: 'cf-worker' };

/** Only `npm run deploy` uses the `online` mode: anything else stays local and without a login. */
export default defineConfig(({ mode }) => {
  const isOnline = mode === 'online';
  return {
    worker: {
      name: 'keystone',
      entrypoint,
      compatibilityDate: '2026-12-17',
      assets: { runWorkerFirst: ['/api/*'] },
      env: {
        DB: bindings.d1({
          name: 'keystone',
          id: isOnline ? DEPLOYMENT.databaseId : LOCAL_DATABASE_ID,
        }),
        LOGIN: bindings.text(isOnline ? 'access' : 'none'),
        ACCESS_TEAM_DOMAIN: bindings.text(DEPLOYMENT.accessTeamDomain),
        ACCESS_AUDIENCE: bindings.text(DEPLOYMENT.accessAudience),
      },
      // A local version has no login, so it must never get a public address.
      workersDev: isOnline,
      previewUrls: false,
    },
  };
});
