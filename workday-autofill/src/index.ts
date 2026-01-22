import path from 'path';
import prompts from 'prompts';
import { launchPersistentPage } from './core/browser';
import { createRunContext, captureErrorArtifacts } from './core/runContext';
import { loadConfig, getTenantHost } from './core/tenant';
import { runFlow } from './core/stateMachine';
import { RunOptions } from './types';
import { ensureDir } from './util/files';

async function navigateToApply(page: import('playwright').Page, logger: import('winston').Logger) {
  const applyButtons = [
    page.getByRole('link', { name: /apply/i }).first(),
    page.getByRole('button', { name: /apply/i }).first(),
  ];

  for (const btn of applyButtons) {
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      logger.info('Clicked Apply button.');
      break;
    }
  }
}

async function maybeSubmit(page: import('playwright').Page, logger: import('winston').Logger) {
  const submitBtn = page.getByRole('button', { name: /submit/i }).first();
  if (await submitBtn.isVisible().catch(() => false)) {
    await submitBtn.click();
    logger.warn('Submit clicked per user confirmation.');
    return true;
  }
  logger.warn('Submit not found on review page.');
  return false;
}

export async function runAutofill(options: RunOptions) {
  const tenantHost = getTenantHost(options.url);
  const config = await loadConfig(tenantHost);
  const ctx = await createRunContext(options, config);
  const { page, context } = await launchPersistentPage({
    tenantHost,
    headless: options.headless,
    slowMo: options.slowMo ?? 0,
    userDataDir: options.userDataDir,
    profileDir: options.profileDir,
    executablePath: options.executablePath,
  });

  ctx.logger.info(`Starting run ${ctx.id} for tenant ${tenantHost}`);
  await ensureDir(ctx.runDir);

  try {
    await page.goto(options.url, { waitUntil: 'domcontentloaded' });
    await navigateToApply(page, ctx.logger);
    const summary = await runFlow(page, ctx);

    if (summary.reviewReached) {
      ctx.logger.info('Review reached. Summary:');
      ctx.logger.info(`Filled fields: ${summary.filled.map((f) => f.field.label).join(', ')}`);
      ctx.logger.info(`Unresolved fields: ${summary.unresolved.map((f) => f.field.label).join(', ')}`);

      if (options.submit) {
        const confirmation = await prompts({
          type: 'text',
          name: 'confirm',
          message: 'Type "SUBMIT" to confirm submission (or leave blank to stop):',
        });
        if (confirmation.confirm === 'SUBMIT') {
          await maybeSubmit(page, ctx.logger);
        } else {
          ctx.logger.warn('Submission skipped; confirmation text not provided.');
        }
      }
    }
  } catch (err: unknown) {
    ctx.logger.error(`Run failed: ${String(err)}`);
    await captureErrorArtifacts(ctx, page, 'error');
    throw err;
  } finally {
    await context.close();
  }
}
