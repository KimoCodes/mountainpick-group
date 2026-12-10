#!/usr/bin/env bash
# Usage: BACKUP_DATABASE_URL=postgres://... ./scripts/db-backup.sh
set -euo pipefail
: "${BACKUP_DATABASE_URL:?Set BACKUP_DATABASE_URL (owner or read-only role)}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
umask 077
mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/mountainpick-$(date -u +%Y%m%dT%H%M%SZ).dump"
pg_dump --format=custom --no-owner --no-privileges --file "$FILE" "$BACKUP_DATABASE_URL"
find "$BACKUP_DIR" -name 'mountainpick-*.dump' -mtime +"$RETENTION_DAYS" -delete
echo "Backup written: $FILE"
