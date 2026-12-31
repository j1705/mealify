#!/usr/bin/env bash
set -euo pipefail
umask 077

readonly BACKUP_DIR="${BACKUP_DIR:-/var/backups/mealify}"
readonly CONTAINER="${CONTAINER:-mealify-postgres}"
readonly DATABASE="${DATABASE:-mealify_prod}"
readonly DATABASE_ADMIN="${DATABASE_ADMIN:-user}"
readonly BACKUPS_TO_KEEP=14

remove_old_backups() {
  find "$BACKUP_DIR" -maxdepth 1 -name "$DATABASE-*.dump" | sort -r |
    tail -n "+$((BACKUPS_TO_KEEP + 1))" | xargs -r -d '\n' rm --
}

mkdir -p "$BACKUP_DIR"
backup="$BACKUP_DIR/$DATABASE-$(date +%Y%m%d-%H%M%S).dump"
trap 'rm -f "$backup.partial"' EXIT

docker exec "$CONTAINER" pg_dump -U "$DATABASE_ADMIN" -Fc "$DATABASE" >"$backup.partial"
mv "$backup.partial" "$backup"
remove_old_backups
echo "Backup saved to $backup"
