#!/usr/bin/env bash
set -euo pipefail

# Encrypted PostgreSQL backup script for SEPHÉLIA Orthodox Events.
# Required env vars:
#   DATABASE_URL          PostgreSQL connection URI
#   BACKUP_ENCRYPTION_KEY Strong passphrase for AES-256-CBC encryption
# Optional:
#   BACKUP_DIR            Target directory (default: ./backups)
#   RETENTION_DAYS        Days to keep local backups (default: 30)

: "${DATABASE_URL:?DATABASE_URL is required}"
: "${BACKUP_ENCRYPTION_KEY:?BACKUP_ENCRYPTION_KEY is required}"

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${BACKUP_DIR}/sephelia-${TIMESTAMP}.sql.gz.enc"

mkdir -p "${BACKUP_DIR}"

echo "[backup] Dumping and encrypting database to ${OUT_FILE}..."
pg_dump "${DATABASE_URL}" --no-owner --no-acl \
  | gzip -9 \
  | openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:BACKUP_ENCRYPTION_KEY -out "${OUT_FILE}"

chmod 600 "${OUT_FILE}"
echo "[backup] Completed: ${OUT_FILE}"

# Prune old encrypted backups
find "${BACKUP_DIR}" -name "sephelia-*.sql.gz.enc" -type f -mtime +"${RETENTION_DAYS}" -delete || true
