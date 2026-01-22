import path from 'path';
import { chromium } from 'playwright';
import { ensureDir } from '../util/files';

type LaunchOptions = {
  tenantHost: string;
  headless: boolean;
  slowMo?: number;
  userDataDir?: string;
  profileDir?: string;
  executablePath?: string;
};

export async function launchPersistentPage({
  tenantHost,
  headless,
  slowMo = 0,
  userDataDir,
  profileDir,
  executablePath,
}: LaunchOptions) {
  // Default to app-scoped session storage unless a user profile is supplied.
  const baseDir = userDataDir ?? path.join(process.cwd(), '.sessions');
  const resolvedProfile = profileDir ? path.join(baseDir, profileDir) : path.join(baseDir, tenantHost);
  if (!userDataDir) {
    await ensureDir(resolvedProfile);
  }

  const context = await chromium.launchPersistentContext(resolvedProfile, {
    headless,
    slowMo,
    viewport: { width: 1400, height: 900 },
    executablePath,
  });

  const page = context.pages()[0] ?? (await context.newPage());
  return { context, page };
}
