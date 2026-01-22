import { Locator, Page } from 'playwright';
import { Logger } from 'winston';

const NEXT_LABELS = [/^next$/i, /continue/i, /save and continue/i];

export function buttonByText(page: Page, labels: RegExp[]): Locator {
  return page.getByRole('button', { name: new RegExp(labels.map((re) => re.source).join('|'), 'i') });
}

export async function clickNextButton(page: Page, logger: Logger) {
  for (const label of NEXT_LABELS) {
    const btn = page.getByRole('button', { name: label }).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      logger.info('Clicked Next/Continue button.');
      return true;
    }
  }

  // fallback to link
  const link = page.getByText('Next');
  if (await link.isVisible().catch(() => false)) {
    await link.click();
    logger.info('Clicked text Next link.');
    return true;
  }

  return false;
}
