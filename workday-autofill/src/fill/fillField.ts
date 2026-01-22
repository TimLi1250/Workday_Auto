import { Logger } from 'winston';
import { MappedField } from '../types';

async function fillSelect(mapped: MappedField, logger: Logger) {
  const { locator, label } = mapped.field;
  if (!mapped.value) return mapped;
  try {
    await locator.selectOption({ label: mapped.value }).catch(async () => {
      await locator.selectOption(mapped.value ?? '');
    });
    return { ...mapped, resolved: mapped.resolved ?? 'answers' };
  } catch (err: unknown) {
    logger.error(`Failed to select option for ${label}: ${String(err)}`);
    return { ...mapped, note: String(err), resolved: 'skipped' };
  }
}

async function fillCheckbox(mapped: MappedField, logger: Logger) {
  const { locator } = mapped.field;
  try {
    const desired = mapped.value?.toLowerCase() === 'true' || mapped.value === '1' || mapped.value?.toLowerCase() === 'yes';
    const current = await locator.isChecked();
    if (desired && !current) await locator.check();
    if (!desired && current) await locator.uncheck();
    return mapped;
  } catch (err: unknown) {
    logger.error(`Failed to toggle checkbox ${mapped.field.label}: ${String(err)}`);
    return { ...mapped, note: String(err), resolved: 'skipped' };
  }
}

export async function fillMappedFields(mapped: MappedField[], ctx: { logger: Logger }) {
  const results: MappedField[] = [];

  for (const item of mapped) {
    if (!item.value) {
      results.push({ ...item, resolved: item.resolved ?? 'skipped' });
      continue;
    }

    switch (item.field.type) {
      case 'select':
        results.push(await fillSelect(item, ctx.logger));
        break;
      case 'checkbox':
        results.push(await fillCheckbox(item, ctx.logger));
        break;
      default: {
        try {
          await item.field.locator.fill(item.value);
          results.push({ ...item, resolved: item.resolved ?? 'answers' });
        } catch (err: unknown) {
          ctx.logger.error(`Failed to fill ${item.field.label}: ${String(err)}`);
          results.push({ ...item, note: String(err), resolved: 'skipped' });
        }
      }
    }
  }

  return results;
}
