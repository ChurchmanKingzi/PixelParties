#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════════
#  Erhobene Umfragedaten vom Server auf den EIGENEN Rechner holen.
#  (macOS, Linux, WSL und Git Bash unter Windows; für die Windows-Eingabeaufforderung: daten-holen.ps1)
#
#     bash umfrage/deploy/daten-holen.sh                  # nach ./umfrage-daten/
#     bash umfrage/deploy/daten-holen.sh ~/Studie/Lauf1   # anderer Zielordner
#
#  Gebraucht wird nur das Admin-Token (wurde bei der Installation angezeigt, steht in /etc/umfrage/env auf dem Server).
#  Es wird abgefragt (die Eingabe bleibt unsichtbar) oder aus UMFRAGE_TOKEN gelesen.
#  Andere Adresse:   UMFRAGE_URL=https://andere-adresse.de/umfrage bash umfrage/deploy/daten-holen.sh
#
#  Geholt werden (mit Datum im Namen, bestehende Dateien werden nie überschrieben):
#    personen_….csv            Hauptdatei: 1 Zeile je Person (Komma-getrennt: R, Python, Google Sheets)
#    personen_….Excel-DE.csv   dieselbe Datei mit Semikolon (deutsches Excel)
#    detail_….csv              1 Zeile je Person × Roboter (Reihenfolge, Zeiten, Vergleichsfrage, Freitext …)
#    long_….csv                1 Zeile je Antwort
#    roh_….json                alle Rohdaten (auch unvollständige Teilnahmen)
#    status_….json             Zähler (begonnen / abgeschlossen)
#
#  Alternative per SSH, ohne Token (Rohdaten und die täglichen Sicherungen):
#    ssh al@<server> 'sudo cat /var/lib/umfrage/events.jsonl' > events.jsonl
#    ssh al@<server> 'sudo tar -C /var/backups/umfrage -c .' | tar -x -C ./sicherungen
#
#  Einzelne Datei von Hand (Token steht dann in der Shell-Historie – lieber dieses Skript nehmen):
#    curl -H "Authorization: Bearer <TOKEN>" "https://pixelpartiestcg.com/umfrage/api/admin/export?format=persons&sep=semicolon" -o personen.csv
# ══════════════════════════════════════════════════════════════
set -euo pipefail

URL="${UMFRAGE_URL:-https://pixelpartiestcg.com/umfrage}"
URL="${URL%/}"
OUT="${1:-umfrage-daten}"
TOKEN="${UMFRAGE_TOKEN:-}"

die() { printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }
command -v curl >/dev/null 2>&1 || die "curl fehlt."

if [ -z "$TOKEN" ]; then
	[ -t 0 ] && printf 'Admin-Token: ' >&2
	read -rs TOKEN || true
	[ -t 0 ] && echo >&2
fi
[ -n "$TOKEN" ] || die "Kein Token angegeben."

mkdir -p "$OUT"
STAMP="$(date +%Y-%m-%d_%H%M)"
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

# Pfad holen und unter dem Zielnamen ablegen. Das Token geht über stdin an curl (-K -),
# damit es nicht in der Prozessliste steht. Eine fehlgeschlagene Anfrage hinterlässt keine halbe Datei.
get() {
	local path="$1" target="$OUT/$2" code
	[ ! -e "$target" ] || die "$target existiert schon (nichts überschrieben). Eine Minute warten oder anderen Zielordner wählen."
	code="$(printf 'header = "Authorization: Bearer %s"\n' "$TOKEN" | curl -sS -K - -o "$TMP" -w '%{http_code}' "$URL$path")" \
		|| die "Server nicht erreichbar: $URL"
	case "$code" in
		200) mv "$TMP" "$target"; TMP="$(mktemp)" ;;
		401) die "Das Token ist falsch." ;;
		429) die "Zu viele Fehlversuche – der Server sperrt diese IP für 10 Minuten. Danach erneut versuchen." ;;
		*)   die "Der Server antwortete mit Fehler $code ($path)." ;;
	esac
}

get "/api/admin/status" "status_$STAMP.json"
get "/api/admin/export?format=persons" "personen_$STAMP.csv"
get "/api/admin/export?format=persons&sep=semicolon" "personen_$STAMP.Excel-DE.csv"
get "/api/admin/export?format=trials" "detail_$STAMP.csv"
get "/api/admin/export?format=long" "long_$STAMP.csv"
get "/api/admin/export?format=json" "roh_$STAMP.json"

num() { grep -o "\"$1\":[0-9]*" "$OUT/status_$STAMP.json" | head -1 | cut -d: -f2; }
PERSONEN=$(( $(wc -l < "$OUT/personen_$STAMP.csv") - 1 ))
printf '\n\033[1;32m✓ Fertig.\033[0m  %s Personen in der Hauptdatei (abgeschlossen: %s, begonnen: %s)\n' "$PERSONEN" "$(num completed)" "$(num started)"
printf '  Ordner: %s\n' "$OUT"
for f in "$OUT"/*"$STAMP"*; do printf '    %s\n' "$(basename "$f")"; done
