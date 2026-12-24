import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { DEPLOYMENT } from '../deployment.ts';
import { ROOT } from './local.ts';

/** Puts the current version online: the tables first, since the new version may need them. */

const { databaseId } = DEPLOYMENT;
if (!databaseId)
  throw new Error('Create the online database, then set its id in deployment.local.json');

function cf(...args: string[]) {
  execFileSync(join(ROOT, 'node_modules/.bin/cf'), args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, CF_SEND_TELEMETRY: 'false' },
  });
}

cf('d1', 'migrations', 'apply', databaseId);
cf('deploy', '--mode', 'online');
