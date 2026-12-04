#!/bin/sh
set -eu
# Intended for the local Docker handoff: never replace a recipient's existing DB.
tables=$(psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Atqc "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'")
if [ "$tables" != "0" ]; then
  echo 'Database already contains tables. Kept existing data; snapshot was not imported.'
  exit 0
fi
pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB" /tmp/til-mix.dump
echo 'PostgreSQL snapshot restored. Existing sessions were excluded from the handoff.'
