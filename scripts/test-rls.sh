#!/usr/bin/env bash
# Runs migrations + RLS behavioural tests against a throwaway local PostgreSQL cluster (no Supabase needed).
set -uo pipefail
PGBIN=${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin | tail -1)}
DIR=$(mktemp -d); chmod 777 "$DIR"; PORT=${PGPORT:-55432}
RUN="su postgres -c"
$RUN "$PGBIN/initdb -D $DIR/data -A trust >/dev/null"
$RUN "$PGBIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/log -w start >/dev/null"
trap "$RUN '$PGBIN/pg_ctl -D $DIR/data -m immediate stop >/dev/null' || true; rm -rf $DIR" EXIT
P="$PGBIN/psql -h $DIR -p $PORT -U postgres -v ON_ERROR_STOP=1 -q -X"
cd "$(dirname "$0")/.."
$RUN "$P -c 'create database rmg'"
for f in tests/rls/00_supabase_stub.sql supabase/migrations/0001_schema.sql supabase/migrations/0002_rls.sql supabase/migrations/0003_seed_roles.sql supabase/migrations/0004_incidents.sql supabase/migrations/0005_separation_comments.sql supabase/migrations/0006_worker_profile_documents.sql tests/rls/rls_test.sql; do
  echo ">> $f"; $RUN "$P -d rmg -f $PWD/$f" 2>&1 | grep -E "NOTICE:  ok|FAIL|ERROR|ALL RLS" | sed -E 's/^psql:[^ ]+ //' || true
done

# Second database: verify the demo seed loads cleanly into the real schema.
$RUN "$P -c 'create database rmg_seed'"
for f in tests/rls/00_supabase_stub.sql supabase/migrations/0001_schema.sql supabase/migrations/0002_rls.sql supabase/migrations/0003_seed_roles.sql supabase/migrations/0004_incidents.sql supabase/migrations/0005_separation_comments.sql supabase/migrations/0006_worker_profile_documents.sql supabase/seed.sql; do
  $RUN "$P -d rmg_seed -f $PWD/$f" >/dev/null 2>$DIR/err || { echo "SEED FAIL in $f"; cat $DIR/err; exit 1; }
done
echo -n "seed loaded: "; $RUN "$P -d rmg_seed -t -A -c \"select (select count(*) from workers)||' workers, '||(select count(*) from factories)||' factories, '||(select count(*) from employment_events)||' events'\""
