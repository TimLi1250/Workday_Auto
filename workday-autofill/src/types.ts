import { Locator, Page } from 'playwright';

export type AnswerBank = Record<string, string>;
export type SynonymMap = Record<string, string>;

export type FieldType = 'input' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'other';

export type FieldInfo = {
  locator: Locator;
  label: string;
  required: boolean;
  type: FieldType;
  name?: string;
};

export type MappedField = {
  field: FieldInfo;
  key?: string;
  value?: string;
  resolved: 'answers' | 'prompt' | 'skipped' | 'unknown';
  note?: string;
};

export type AppConfig = {
  answers: AnswerBank;
  synonyms: SynonymMap;
  tenantHost: string;
};

export type RunOptions = {
  url: string;
  headless: boolean;
  submit: boolean;
  slowMo?: number;
  userDataDir?: string;
  profileDir?: string;
  executablePath?: string;
};

export type FlowResult = {
  filled: MappedField[];
  unresolved: MappedField[];
  reviewReached: boolean;
};

export type StepKind = 'apply' | 'form' | 'review' | 'blocked' | 'unknown';

export type BlockHandler = (page: Page) => Promise<void>;
