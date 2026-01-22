import prompts from 'prompts';
import { Page } from 'playwright';
import { FlowResult, StepKind } from '../types';
import { extractFields } from '../dom/fieldExtractor';
import { mapFields } from '../fill/mapper';
import { fillMappedFields } from '../fill/fillField';
import { recordSummary, RunContext } from './runContext';
import { clickNextButton } from '../dom/selectors';
import { sleep } from '../util/sleep';

const BLOCK_PATTERNS = [/captcha/i, /bot.?detection/i, /unusual activity/i];

export async function detectStep(page: Page): Promise<StepKind> {
  const url = page.url();
  const content = await page.content();
  if (/review/i.test(content) || /Review and Submit/i.test(content)) {
    return 'review';
  }
  if (/apply/i.test(url)) {
    return 'form';
  }
  if (BLOCK_PATTERNS.some((re) => re.test(content))) {
    return 'blocked';
  }

  return 'unknown';
}

async function waitForManualResolution(page: Page) {
  const response = await prompts({
    type: 'toggle',
    name: 'continue',
    message: 'Encountered potential block (captcha or MFA). Resolve manually, then continue?',
    initial: true,
    active: 'continue',
    inactive: 'stop',
  });
  if (!response.continue) {
    throw new Error('User aborted after block detection.');
  }
  await sleep(500);
  await page.waitForTimeout(300);
}

export async function runFlow(page: Page, ctx: RunContext): Promise<FlowResult> {
  const { logger } = ctx;
  while (true) {
    const step = await detectStep(page);
    logger.info(`Detected step: ${step}`);

    if (step === 'blocked') {
      await waitForManualResolution(page);
      continue;
    }

    if (step === 'review') {
      ctx.summary.reviewReached = true;
      logger.info('Review step reached. Halting before submission.');
      break;
    }

    const fields = await extractFields(page, logger);
    if (!fields.length) {
      logger.warn('No fields detected on this step. Attempting to continue.');
      const advanced = await clickNextButton(page, logger);
      if (!advanced) break;
      await sleep(300);
      continue;
    }

    const mapped = await mapFields(fields, ctx);
    const filled = await fillMappedFields(mapped, ctx);
    recordSummary(ctx, filled);

    const advanced = await clickNextButton(page, logger);
    if (!advanced) {
      logger.warn('Could not find a Next/Continue button. Ending run.');
      break;
    }

    await sleep(500);
  }

  return ctx.summary;
}
