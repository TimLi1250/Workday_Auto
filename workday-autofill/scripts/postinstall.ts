import { spawnSync } from 'child_process';

const result = spawnSync('npx', ['playwright', 'install', 'chromium'], {
  stdio: 'inherit',
});

if (result.status !== 0) {
  console.warn('Playwright browser install may have failed. Please run "npx playwright install chromium" manually.');
}
