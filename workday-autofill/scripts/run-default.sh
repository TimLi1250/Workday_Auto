#!/usr/bin/env bash
set -euo pipefail

# Run the default dev command with a URL and a specific Chrome profile.
# Override URL or profile settings via CLI args or environment variables.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
URL="${1:-https://bbinsurance.wd1.myworkdayjobs.com/en-US/Careers/job/Daytona-Beach%2C-FL%2C-USA/Technology-Solutions-Internship_R25_0000003139/apply/applyManually?source=jobright&jr_id=6942598ebdcf884a5ade3d92}"

# Profile settings (macOS defaults). Override with env vars: CHROME_PATH, USER_DATA_DIR, PROFILE_DIR.
CHROME_PATH="${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
USER_DATA_DIR="${USER_DATA_DIR:-$HOME/Library/Application Support/Google/Chrome}"
PROFILE_DIR="${PROFILE_DIR:-Profile 3}"

cd "$ROOT"
npm run dev -- \
  --url "$URL" \
  --chrome "$CHROME_PATH" \
  --user-data-dir "$USER_DATA_DIR" \
  --profile-dir "$PROFILE_DIR" \
  --manual-next \
  --manual-login