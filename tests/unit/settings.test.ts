import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const SETTINGS = { MYSQL_HOST: '127.0.0.1', MYSQL_USER: 'nobody', MYSQL_PASSWORD: 'local-only', MYSQL_DATABASE: 'nowhere' };

beforeEach(() => {
  vi.resetModules();
  // Port 1 answers nobody, so a missing check shows up as a refused connection.
  vi.stubEnv('MYSQL_PORT', '1');
  for (const [name, value] of Object.entries(SETTINGS)) vi.stubEnv(name, value);
});

afterEach(async () => {
  const { closeForTests } = await import('@/server/db');
  await closeForTests();
  vi.unstubAllEnvs();
});

test.each(Object.keys(SETTINGS))('the panel does not guess %s when it is not set', async name => {
  vi.stubEnv(name, '');
  const { query } = await import('@/server/db');
  await expect(query('SELECT 1')).rejects.toThrow('The database is not configured');
});
