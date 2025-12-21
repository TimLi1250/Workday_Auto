#!/usr/bin/env node
import { Command } from 'commander';
import { runAutofill } from './index';

const program = new Command();

program
  .name('workday-autofill')
  .description('Workday job application autofill helper (never auto-submits)')
  .requiredOption('-u, --url <url>', 'Workday job URL')
  .option('--headless', 'Run browser in headless mode', false)
  .option('--submit', 'Allow submitting after review (requires confirmation)', false)
  .option('--slow-mo <ms>', 'Slow down Playwright actions', (v) => parseInt(v, 10), 0)
  .option('--user-data-dir <path>', 'Use an existing Chrome user data dir (profile) for login reuse')
  .option('--profile-dir <name>', 'Profile directory name inside the user data dir (e.g. "Default" or "Profile 1")')
  .option('--chrome <path>', 'Path to Chrome/Chromium executable to pair with the profile')
  .action(async (opts) => {
    try {
      await runAutofill({
        url: opts.url,
        headless: Boolean(opts.headless),
        submit: Boolean(opts.submit),
        slowMo: opts.slowMo,
        userDataDir: opts.userDataDir,
        profileDir: opts.profileDir,
        executablePath: opts.chrome,
      });
    } catch (err: unknown) {
      console.error(err);
      process.exit(1);
    }
  });

program.parseAsync(process.argv);
