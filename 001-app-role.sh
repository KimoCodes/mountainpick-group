#!/bin/sh
# Runs once, when the database volume is first created. Creates the least-privilege runtime role.
set -e
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -v app_password="$APP_DB_PASSWORD" <<'SQL'
CREATE ROLE mountainpick_app LOGIN PASSWORD :'app_password';
GRANT CONNECT ON DATABASE mountainpick TO mountainpick_app;
SQL
