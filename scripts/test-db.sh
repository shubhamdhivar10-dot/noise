#!/usr/bin/env bash
# Spins up a throwaway local PostgreSQL instance with a minimal Supabase shim,
# applies supabase/schema.sql + supabase/seed.sql (twice, to prove idempotency)
# and runs the RLS/privilege/RPC tests in scripts/db/99-rls-tests.sql.
set -euo pipefail

if [ -z "${PG_BIN:-}" ]; then
  for d in /tmp/pgroot/usr/lib/postgresql/*/bin $(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -Vr) /usr/local/pgsql/bin; do
    if [ -x "$d/initdb" ] && [ -x "$d/pg_ctl" ]; then PG_BIN="$d"; break; fi
  done
fi
if [ -z "${PG_BIN:-}" ]; then echo "PostgreSQL server binaries (initdb/pg_ctl) not found. Set PG_BIN to a PostgreSQL bin directory."; exit 1; fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DATA_DIR="$(mktemp -d /tmp/nwpg.XXXXXX)"
PORT="${PGPORT_TEST:-55432}"
SOCK="${DATA_DIR}"
LOG="${DATA_DIR}/postgres.log"

cleanup() {
  if [ -d "${DATA_DIR}" ]; then
    "${PG_BIN}/pg_ctl" -D "${DATA_DIR}/data" -m immediate stop >/dev/null 2>&1 || true
    rm -rf "${DATA_DIR}"
  fi
}
trap cleanup EXIT

"${PG_BIN}/initdb" -D "${DATA_DIR}/data" -U postgres --auth=trust --encoding=UTF8 >/dev/null
"${PG_BIN}/pg_ctl" -D "${DATA_DIR}/data" -l "${LOG}" -o "-k ${SOCK} -p ${PORT} -c listen_addresses=''" start >/dev/null

psql_bin="${PG_BIN}/psql"; [ -x "${psql_bin}" ] || psql_bin="$(command -v psql)"
PSQL="${psql_bin} -h ${SOCK} -p ${PORT} -U postgres -d postgres -v ON_ERROR_STOP=1 -q"
echo "== Supabase shim"
${PSQL} -f "${ROOT}/scripts/db/00-supabase-shim.sql"
echo "== schema.sql (run 1)"
${PSQL} -f "${ROOT}/supabase/schema.sql"
echo "== schema.sql (run 2, idempotency)"
${PSQL} -f "${ROOT}/supabase/schema.sql"
echo "== seed.sql (run 1)"
${PSQL} -f "${ROOT}/supabase/seed.sql"
echo "== seed.sql (run 2, idempotency)"
${PSQL} -f "${ROOT}/supabase/seed.sql"
echo "== RLS / privilege / RPC tests"
${PSQL} -v ON_ERROR_STOP=1 -f "${ROOT}/scripts/db/99-rls-tests.sql"
echo "== DB tests passed"
