import { Page } from 'playwright';
import { Logger } from 'winston';
import { FieldInfo, FieldType } from '../types';
import { deriveLabel } from './label';

function toFieldType(tag: string, inputType?: string): FieldType {
  if (tag === 'textarea') return 'textarea';
  if (tag === 'select') return 'select';
  if (tag === 'input' && inputType === 'checkbox') return 'checkbox';
  if (tag === 'input' && inputType === 'radio') return 'radio';
  if (tag === 'input') return 'input';
  return 'other';
}

export async function extractFields(page: Page, logger: Logger): Promise<FieldInfo[]> {
  const locator = page.locator('input, textarea, select');
  const count = await locator.count();
  const fields: FieldInfo[] = [];

  for (let i = 0; i < count; i += 1) {
    const fieldLocator = locator.nth(i);
    const handle = await fieldLocator.elementHandle();
    if (!handle) continue;
    const visible = await fieldLocator.isVisible().catch(() => false);
    if (!visible) continue;

    const meta = await handle.evaluate((el) => {
      const input = el as HTMLInputElement;
      return {
        tag: el.tagName.toLowerCase(),
        inputType: input.type,
        required: Boolean((el as HTMLInputElement).required || (el as HTMLSelectElement).required),
        name: input.name,
      };
    });

    const label = (await deriveLabel(handle)) || meta.name || meta.tag;
    const type = toFieldType(meta.tag, meta.inputType);

    fields.push({
      locator: fieldLocator,
      label,
      required: meta.required,
      type,
      name: meta.name,
    });
  }

  logger.info(`Extracted ${fields.length} fields`);
  return fields;
}
