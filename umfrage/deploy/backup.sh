#!/usr/bin/env bash
# Tägliche Sicherung der Umfragedaten (Aufruf durch umfrage-backup.timer).
# Hinweis: Das schützt vor Fehlern und versehentlichem Löschen, NICHT vor dem Ausfall der Platte –
# für eine Kopie auf einem zweiten Rechner siehe DEPLOY.md.
set -euo pipefail
SRC=/var/lib/umfrage
DST=/var/backups/umfrage
KEEP=30
mkdir -p "$DST"
chmod 700 "$DST"
[ -f "$SRC/events.jsonl" ] || exit 0
gzip -c "$SRC/events.jsonl" > "$DST/events_$(date +%Y-%m-%d_%H%M%S).jsonl.gz"
# nur die letzten $KEEP Sicherungen behalten
ls -1t "$DST"/events_*.jsonl.gz | tail -n +"$((KEEP + 1))" | xargs -r rm -f
