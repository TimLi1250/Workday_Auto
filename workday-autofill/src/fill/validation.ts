import { MappedField } from '../types';

export function validateRequiredFields(mapped: MappedField[]) {
  return mapped.filter((item) => item.field.required && !item.value);
}
