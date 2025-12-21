import path from 'path';
import { Logger } from 'winston';
import { Page } from 'playwright';
import { AppConfig, FlowResult, MappedField, RunOptions } from '../types';
import { ensureDir, timestampId } from '../util/files';
import { buildLogger } from '../util/log';

export type RunContext = {
  id: string;
  runDir: string;
  logger: Logger;
  options: RunOptions;
  config: AppConfig;
  summary: FlowResult;
};

export async function createRunContext(options: RunOptions, config: AppConfig): Promise<RunContext> {
  const id = timestampId();
  const runDir = path.join(process.cwd(), 'runs', id);
  await ensureDir(runDir);
  const logger = await buildLogger(runDir);

  return {
    id,
    runDir,
    logger,
    options,
    config,
    summary: { filled: [], unresolved: [], reviewReached: false },
  };
}

export async function captureErrorArtifacts(ctx: RunContext, page: Page, label: string) {
  try {
    const screenshotPath = path.join(ctx.runDir, `${label}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    ctx.logger.error(`Captured screenshot: ${screenshotPath}`);
    const htmlPath = path.join(ctx.runDir, `${label}.html`);
    await ensureDir(path.dirname(htmlPath));
    const content = await page.content();
    await (await import('fs/promises')).writeFile(htmlPath, content, 'utf-8');
  } catch (err: unknown) {
    ctx.logger.error(`Failed to capture artifacts: ${String(err)}`);
  }
}

export function recordSummary(ctx: RunContext, mapped: MappedField[]) {
  ctx.summary.filled.push(...mapped.filter((m) => m.value));
  ctx.summary.unresolved.push(...mapped.filter((m) => !m.value));
}
