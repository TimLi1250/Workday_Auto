#!/usr/bin/env bash
set -euo pipefail

# Run the default dev command with a URL and a specific Chrome profile.
# Override URL or profile settings via CLI args or environment variables.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
URL="${1:-https://tenant.workday.com/en-US/careers/job/123}"

# Profile settings (macOS defaults). Override with env vars: CHROME_PATH, USER_DATA_DIR, PROFILE_DIR.
CHROME_PATH="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
USER_DATA_DIR="${USER_DATA_DIR:-$HOME/Library/Application Support/Google/Chrome}"
PROFILE_DIR="${PROFILE_DIR:-Default}"

cd "$ROOT"
npm run dev -- \
  --url "$URL" \
  --chrome "$CHROME_PATH" \
  --user-data-dir "$USER_DATA_DIR" \
  --profile-dir "$PROFILE_DIR"
