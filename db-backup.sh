
#!/usr/bin/env bash

set -Eeuo pipefail

: "${BACKUP_DATABASE_URL:?Set BACKUP_DATABASE_URL}"

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

umask 077
mkdir -p "$BACKUP_DIR"

TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
FILE="$BACKUP_DIR/tensorafrica-${TIMESTAMP}.dump"
TEMP_FILE="${FILE}.tmp"

cleanup() {
    rm -f "$TEMP_FILE"
}

trap cleanup EXIT

if [[ -e "$FILE" || -e "$TEMP_FILE" ]]; then
    echo "Backup filename already exists. Aborting." >&2
    exit 1
fi

echo "Starting Tensorafrica database backup..."

pg_dump \
    --format=custom \
    --no-owner \
    --no-privileges \
    --file="$TEMP_FILE" \
    "$BACKUP_DATABASE_URL"

if [[ ! -s "$TEMP_FILE" ]]; then
    echo "Backup failed: empty archive." >&2
    exit 1
fi

pg_restore --list "$TEMP_FILE" >/dev/null

mv "$TEMP_FILE" "$FILE"

find "$BACKUP_DIR" \
    -type f \
    \( -name 'tensorafrica-*.dump' -o -name 'mountainpick-*.dump' \) \
    -mtime +"$RETENTION_DAYS" \
    -delete

echo "Backup verified successfully: $FILE"
