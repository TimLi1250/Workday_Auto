import fs from 'fs/promises';
import path from 'path';
import { z } from 'zod';

export async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

export async function fileExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch (err: unknown) {
    return false;
  }
}

export async function readJsonWithSchema<T>(filePath: string, schema: z.ZodSchema<T>): Promise<T> {
  const raw = await fs.readFile(filePath, 'utf-8');
  const parsed = JSON.parse(raw);
  return schema.parse(parsed);
}

export async function readJsonIfExists<T>(filePath: string, schema: z.ZodSchema<T>): Promise<T | null> {
  if (!(await fileExists(filePath))) {
    return null;
  }

  return readJsonWithSchema(filePath, schema);
}

export async function writeJson(filePath: string, data: unknown) {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
}

export function timestampId() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}
