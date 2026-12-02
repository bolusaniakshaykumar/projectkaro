#!/usr/bin/env bash
# Payments end-to-end test against the Cashfree SANDBOX. Usage (from repo root):
#   bash tests/payments/run.sh
# Needs .dev.vars with TEST keys (see docs/PAYMENTS.md) and: pip install requests aiosmtpd
set -euo pipefail
cd "$(dirname "$0")/../.."
grep -q "^CASHFREE_ENV=sandbox" .dev.vars || { echo "Refusing: .dev.vars must have CASHFREE_ENV=sandbox"; exit 1; }
export MAIL_DIR="${MAIL_DIR:-/tmp/pk-mail}"; rm -rf "$MAIL_DIR"; mkdir -p "$MAIL_DIR"

# Test-only config: same worker plus a throwaway local D1 database.
python3 - <<'PY'
s = open("wrangler.jsonc").read()
# wrangler dev always uses a local D1 copy; add a binding only if the config has none.
if '"d1_databases"' not in s:
    s = s.replace('"images": {', '"d1_databases": [{ "binding": "DB", "database_name": "pk-test", "database_id": "00000000-0000-0000-0000-000000000000" }],\n\t"images": {', 1)
open(".wrangler-test.jsonc", "w").write(s)
PY
# Local overrides: fake mail server, local site URL (not written to .dev.vars).
cp .dev.vars .dev.vars.backup-e2e
trap 'mv .dev.vars.backup-e2e .dev.vars; rm -f .wrangler-test.jsonc; kill $SMTP $WRANGLER 2>/dev/null || true' EXIT
printf '\nZOHO_SMTP_PASS=x\nZOHO_SMTP_HOST=127.0.0.1\nZOHO_SMTP_PORT=2525\nPUBLIC_SITE_URL=http://localhost:8787\n' >> .dev.vars

python3 tests/payments/mock_smtp.py > /tmp/pk-smtp.log 2>&1 & SMTP=$!
WORKERS_CI=1 npm run build
rm -rf .wrangler/state/v3/d1
npx wrangler dev -c .wrangler-test.jsonc --port 8787 --ip 127.0.0.1 > /tmp/pk-wrangler.log 2>&1 & WRANGLER=$!
for i in $(seq 1 60); do curl -sf -o /dev/null http://127.0.0.1:8787/admin/login && break; sleep 1; done
python3 tests/payments/e2e.py
