import { generateKeyPair, SignJWT } from 'jose';
import { beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { isSignedIn } from './access.ts';

const SETTINGS = { teamDomain: 'team.cloudflareaccess.com', audience: 'keystone' };
const VALID = { issuer: 'https://team.cloudflareaccess.com', audience: 'keystone', expires: '1h' };

let ours: CryptoKeyPair;
let theirs: CryptoKeyPair;

beforeAll(async () => {
  [ours, theirs] = await Promise.all([generateKeyPair('RS256'), generateKeyPair('RS256')]);
});
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

function makeToken(changes: Partial<typeof VALID> = {}, keyPair = ours) {
  const { issuer, audience, expires } = { ...VALID, ...changes };
  return new SignJWT({ email: 'someone@example.com' })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(issuer)
    .setAudience([audience])
    .setIssuedAt()
    .setExpirationTime(expires)
    .sign(keyPair.privateKey);
}

function check(token: string | undefined, settings = SETTINGS) {
  const headers = token ? { 'Cf-Access-Jwt-Assertion': token } : undefined;
  const request = new Request('https://keystone.example/api/plan', { headers });
  return isSignedIn(request, settings, async () => ours.publicKey);
}

test('accepts a request that went through Access', async () => {
  expect(await check(await makeToken())).toBe(true);
});

test('refuses a request without a token, or with a made-up one', async () => {
  expect(await check(undefined)).toBe(false);
  expect(await check('made.up.token')).toBe(false);
  expect(await check(await makeToken({}, theirs))).toBe(false);
});

test('refuses a token that expired, or meant for another app or team', async () => {
  expect(await check(await makeToken({ expires: '-1h' }))).toBe(false);
  expect(await check(await makeToken({ audience: 'another app' }))).toBe(false);
  expect(await check(await makeToken({ issuer: 'https://other.cloudflareaccess.com' }))).toBe(
    false,
  );
});

test('refuses everything until Access is set up', async () => {
  const token = await makeToken({ audience: '' });
  expect(await check(token, { ...SETTINGS, audience: '' })).toBe(false);
  expect(await check(token, { ...SETTINGS, teamDomain: '' })).toBe(false);
});
