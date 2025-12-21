import path from 'path';
import { z } from 'zod';
import { AppConfig, AnswerBank, SynonymMap } from '../types';
import { ensureDir, fileExists, readJsonIfExists, readJsonWithSchema, writeJson } from '../util/files';

const AnswersSchema = z.record(z.string());
const SynonymsSchema = z.record(z.string());
const TenantSchema = z
  .object({
    answers: AnswersSchema.optional(),
    synonyms: SynonymsSchema.optional(),
  })
  .partial();

async function readBaseConfig<T>(filePath: string, schema: z.ZodSchema<T>, defaultValue: T): Promise<T> {
  const existing = await readJsonIfExists(filePath, schema);
  if (existing) return existing;
  await ensureDir(path.dirname(filePath));
  await writeJson(filePath, defaultValue);
  return defaultValue;
}

export function getTenantHost(url: string) {
  const parsed = new URL(url);
  return parsed.host;
}

export async function loadConfig(tenantHost: string): Promise<AppConfig> {
  const baseDir = path.join(process.cwd(), 'config');
  const answersPath = path.join(baseDir, 'answers.json');
  const synonymsPath = path.join(baseDir, 'synonyms.json');
  const tenantPath = path.join(baseDir, 'tenants', `${tenantHost}.json`);

  const answers = await readBaseConfig<AnswerBank>(answersPath, AnswersSchema, {});
  const synonyms = await readBaseConfig<SynonymMap>(synonymsPath, SynonymsSchema, {});

  let mergedAnswers: AnswerBank = { ...answers };
  let mergedSynonyms: SynonymMap = { ...synonyms };

  if (await fileExists(tenantPath)) {
    const tenantCfg = await readJsonWithSchema(tenantPath, TenantSchema);
    mergedAnswers = { ...mergedAnswers, ...(tenantCfg.answers ?? {}) };
    mergedSynonyms = { ...mergedSynonyms, ...(tenantCfg.synonyms ?? {}) };
  }

  return { answers: mergedAnswers, synonyms: mergedSynonyms, tenantHost };
}
