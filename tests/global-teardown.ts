import { execSync } from 'node:child_process';

/** Removes the records the suite created, so test runs don't leave data on the site. */
export default function teardown() {
  if (process.env.E2E_SKIP_CLEANUP) return;
  execSync('npx tsx scripts/cleanup-test-data.ts', { stdio: 'inherit' });
}
