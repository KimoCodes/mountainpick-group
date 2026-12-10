#!/usr/bin/env bash
# Usage: RESTORE_DATABASE_URL=postgres://owner... ./scripts/db-restore.sh path/to/file.dump
# Restores into the TARGET database, replacing existing objects. Then re-applies permissions.
set -euo pipefail
: "${RESTORE_DATABASE_URL:?Set RESTORE_DATABASE_URL (owner role of the target database)}"
FILE="${1:?Usage: db-restore.sh <dump-file>}"
[ -f "$FILE" ] || { echo "File not found: $FILE"; exit 1; }
echo "This will REPLACE data in the target database with the contents of: $FILE"
read -r -p "Type RESTORE to continue: " CONFIRM
[ "$CONFIRM" = "RESTORE" ] || { echo "Cancelled."; exit 1; }
pg_restore --clean --if-exists --no-owner --no-privileges --dbname "$RESTORE_DATABASE_URL" "$FILE"
echo "Restore finished. Now run: npm run db:harden"
