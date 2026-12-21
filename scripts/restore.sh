#!/usr/bin/env bash
set -euo pipefail

# Encrypted PostgreSQL restore script for SEPHÉLIA Orthodox Events.
# Usage:
#   BACKUP_ENCRYPTION_KEY="..." DATABASE_URL="..." ./scripts/restore.sh ./backups/sephelia-YYYYMMDDTHHMMSSZ.sql.gz.enc

: "${DATABASE_URL:?DATABASE_URL is required}"
: "${BACKUP_ENCRYPTION_KEY:?BACKUP_ENCRYPTION_KEY is required}"

ARCHIVE_PATH="${1:-}"
if [[ -z "${ARCHIVE_PATH}" || ! -f "${ARCHIVE_PATH}" ]]; then
  echo "Usage: $0 <path-to-sephelia-*.sql.gz.enc>" >&2
  exit 1
fi

echo "[restore] Decrypting and restoring ${ARCHIVE_PATH}..."
openssl enc -d -aes-256-cbc -pbkdf2 -pass env:BACKUP_ENCRYPTION_KEY -in "${ARCHIVE_PATH}" \
  | gunzip \
  | psql "${DATABASE_URL}" --single-transaction --set ON_ERROR_STOP=1

echo "[restore] Restore completed successfully."
