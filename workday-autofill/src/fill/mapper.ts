import prompts from 'prompts';
import path from 'path';
import { MappedField, FieldInfo } from '../types';
import { normalizeLabel } from '../dom/label';
import { RunContext } from '../core/runContext';
import { writeJson } from '../util/files';

function findKey(label: string, answersKeys: string[], synonyms: Record<string, string>) {
  const normalized = normalizeLabel(label);
  for (const [k, v] of Object.entries(synonyms)) {
    if (normalizeLabel(k) === normalized) return v;
  }
  const direct = answersKeys.find((key) => normalizeLabel(key) === normalized);
  return direct;
}

async function promptForMapping(field: FieldInfo, ctx: RunContext, proposedKey?: string) {
  const keys = Object.keys(ctx.config.answers);
  const choices = keys.map((key) => ({ title: key, value: key }));
  const response = await prompts([
    {
      type: choices.length ? 'select' : 'text',
      name: 'key',
      message: `Map label "${field.label}" to which answer key?${choices.length ? '' : ' (type a new key name)'}`,
      choices,
      initial: proposedKey ? choices.findIndex((c) => c.value === proposedKey) : 0,
    },
    {
      type: (prev: string) => (prev ? 'text' : 'text'),
      name: 'value',
      message: 'Override value (leave blank to use stored answer):',
    },
    {
      type: 'toggle',
      name: 'save',
      message: 'Save this label->key mapping to synonyms.json?',
      initial: true,
      active: 'yes',
      inactive: 'no',
    },
  ]);

  const key = response.key as string | undefined;
  const value = (response.value as string | undefined) || (key ? ctx.config.answers[key] : undefined);

  if (response.save && key) {
    const synonymsPath = path.join(process.cwd(), 'config', 'synonyms.json');
    const updated = { ...ctx.config.synonyms, [field.label]: key };
    ctx.config.synonyms = updated;
    await writeJson(synonymsPath, updated);
    ctx.logger.info(`Saved mapping ${field.label} -> ${key} to synonyms.json`);
  }

  return { key, value };
}

export async function mapFields(fields: FieldInfo[], ctx: RunContext): Promise<MappedField[]> {
  const mapped: MappedField[] = [];
  const answerKeys = Object.keys(ctx.config.answers);

  for (const field of fields) {
    const key = findKey(field.label, answerKeys, ctx.config.synonyms);
    const value = key ? ctx.config.answers[key] : undefined;

    if (value) {
      mapped.push({ field, key, value, resolved: 'answers' });
      continue;
    }

    if (field.required) {
      const { key: k, value: v } = await promptForMapping(field, ctx, key);
      mapped.push({ field, key: k, value: v, resolved: v ? 'prompt' : 'skipped' });
    } else {
      mapped.push({ field, key, value, resolved: 'unknown' });
    }
  }

  return mapped;
}
