# workday-autofill

CLI helper that launches Chromium (persistent sessions per Workday tenant) and walks through application steps, filling mapped fields from local config. It stops at Review by default and will never submit unless `--submit` is passed and you type `SUBMIT` at the prompt.

## Quick start

```bash
npm install
npm run dev -- --url "https://tenant.workday.com/en-US/careers/job/123"
```

Flags:
- `--headless` to run without UI
- `--submit` to allow clicking Submit on review after typing `SUBMIT`
- `--slow-mo <ms>` to slow actions for debugging

## Config
- Answers: `config/answers.json` (see `config/answers.example.json`)
- Label synonyms: `config/synonyms.json` (see `config/synonyms.example.json`)
- Tenant overrides: `config/tenants/<tenant-host>.json`

Mappings prompted for required fields can be saved back into `synonyms.json` automatically.

## Behavior highlights
- Persistent context per tenant: `.sessions/<tenant-host>/`
- Run artifacts: `runs/<timestamp>/` with logs and screenshots on errors
- Form field extraction driven by visible labels / aria labels
- If CAPTCHA or anti-bot is detected, the tool pauses for manual resolution

## Development
- `npm run dev -- --url <URL>`: start the CLI via tsx
- `npm run build`: emit JS to `dist`
- `npm run lint` / `npm run format`: lint or format the codebase

## Notes
This tool is best-effort. Review pages are reported with summaries of filled and unresolved fields so you can finish manually. Never bypass CAPTCHAs or untrusted flows.
