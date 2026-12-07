#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════════
#  Roboter-Umfrage auf dem Pixel-Parties-Server installieren/aktualisieren
#  (Ubuntu, Caddy, systemd – so wie deploy/setup.sh den Server einrichtet).
#
#  Aufruf auf dem Server (als Benutzer mit sudo). Die Umfrage liegt im Spiel-Repo im Ordner umfrage/.
#
#   A) Von der Branch, OHNE den Spielstand auf dem Server zu verändern (z. B. vor dem Merge nach main):
#        SRC="$(mktemp -d)"
#        sudo -u pixelparties git -C /opt/pixelparties fetch origin claude/fervent-curie-m7u8fm
#        sudo -u pixelparties git -C /opt/pixelparties archive FETCH_HEAD umfrage | tar -x -C "$SRC"
#        sudo SURVEY_DOMAIN=umfrage.pixelpartiestcg.com bash "$SRC/umfrage/deploy/install.sh"
#
#   B) Nach dem Merge nach main und einem normalen deploy.sh:
#        sudo SURVEY_DOMAIN=umfrage.pixelpartiestcg.com bash /opt/pixelparties/umfrage/deploy/install.sh
#
#   Voraussetzung: Der DNS-Eintrag (A-Record) für die Adresse zeigt schon auf diesen Server.
#   Daten später holen (auf dem eigenen Rechner): bash umfrage/deploy/daten-holen.sh
#
#  Was es tut:
#   · legt einen eigenen Dienstbenutzer `umfrage` an (kein Login, keine Shell)
#   · kopiert die Umfrage nach /opt/umfrage (NICHT in /opt/pixelparties – dort setzt
#     deploy.sh den Stand mit `git reset --hard` zurück)
#   · legt Daten in /var/lib/umfrage und das Admin-Token in /etc/umfrage/env ab
#   · richtet den systemd-Dienst `umfrage` (nur 127.0.0.1:3100), ein tägliches Backup
#     und die Caddy-Seite /etc/caddy/sites.d/umfrage.caddy ein
#   · bindet die Caddy-Seite ins Hauptcaddyfile ein (eine einzige Zeile, mit Sicherung)
#
#  Was es NICHT tut: das Spiel anfassen, Firewall ändern, Daten löschen.
#  Wiederholbar: Ein zweiter Lauf (z. B. mit neuem Paket) aktualisiert nur den Code;
#  Daten, Token und Einstellungen bleiben.
# ══════════════════════════════════════════════════════════════
set -euo pipefail

DOMAIN="${SURVEY_DOMAIN:-umfrage.pixelpartiestcg.com}"
SVC_USER="umfrage"
APP_DIR="/opt/umfrage"
DATA_DIR="/var/lib/umfrage"
ENV_DIR="/etc/umfrage"
PORT=3100
SITES_DIR="/etc/caddy/sites.d"
CADDYFILE="/etc/caddy/Caddyfile"
GAME_DIR="/opt/pixelparties"
HOOK='import /etc/caddy/sites.d/*.caddy'
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

log()  { printf '\n\033[1;36m▶ %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m! %s\033[0m\n' "$*"; }
die()  { printf '\n\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# ── Vorprüfungen (vor jeder Änderung) ─────────────────────────
[ "$(id -u)" -eq 0 ] || die "Bitte mit sudo ausführen."
[ -f "$SRC/server.js" ] && [ -d "$SRC/public" ] && [ -d "$SRC/config" ] || die "Das ist nicht der entpackte Umfrage-Ordner ($SRC): server.js/public/config fehlen."
# Nur ein gültiger Rechnername darf in die Caddy-Datei gelangen (keine Zeilenumbrüche, Leerzeichen, Klammern …).
[[ "$DOMAIN" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$ ]] || die "SURVEY_DOMAIN '$DOMAIN' ist kein gültiger Rechnername (z. B. umfrage.pixelpartiestcg.com)."
NODE_BIN="$(command -v node || true)"
[ -n "$NODE_BIN" ] || die "Node.js fehlt (deploy/setup.sh installiert es)."
node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 18 ? 0 : 1)' || die "Node.js ist zu alt (>= 18 nötig, hier $(node --version))."
command -v caddy >/dev/null 2>&1 || die "Caddy fehlt (deploy/setup.sh installiert es)."
[ -f "$CADDYFILE" ] || die "$CADDYFILE fehlt."

# Verbindungsprobe nur mit Bordmitteln von bash (kommt ohne ss/netstat aus)
if (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null && ! systemctl is-active --quiet umfrage.service 2>/dev/null; then
	die "Port $PORT ist schon von einem anderen Programm belegt. Anderen Port wählen (PORT in deploy/umfrage.service, deploy/umfrage.caddy.tpl und diesem Skript)."
fi

# DNS: Das Zertifikat holt Caddy erst, wenn der Name auf DIESEN Server zeigt. Fehlversuche zählen bei Let's Encrypt mit.
if [ "${SKIP_DNS_CHECK:-0}" != "1" ]; then
	RESOLVED="$(getent ahostsv4 "$DOMAIN" 2>/dev/null | awk '{print $1}' | sort -u | tr '\n' ' ' || true)"
	if [ -z "${RESOLVED// /}" ]; then
		die "$DOMAIN hat noch keinen DNS-Eintrag.
   Beim Anbieter der Domain einen A-Record  $DOMAIN  →  <IP dieses Servers>  anlegen (die IP, auf die auch die Spielseite zeigt),
   kurz warten und erneut starten. (Wer das bewusst überspringen will: SKIP_DNS_CHECK=1)"
	fi
	MINE=" $(hostname -I 2>/dev/null || true) "
	MATCH=0
	for ip in $RESOLVED; do [[ "$MINE" == *" $ip "* ]] && MATCH=1; done
	if [ "$MATCH" -ne 1 ]; then
		die "$DOMAIN zeigt auf $RESOLVED, aber dieser Server hat die Adressen:$MINE
   Der A-Record muss auf die öffentliche IP dieses Servers zeigen. (Steht der Server hinter NAT: SKIP_DNS_CHECK=1)"
	fi
	printf '✓ DNS: %s → %s\n' "$DOMAIN" "$RESOLVED"
fi

# ── 1. Dienstbenutzer ─────────────────────────────────────────
if ! id "$SVC_USER" >/dev/null 2>&1; then
	log "Dienstbenutzer $SVC_USER anlegen"
	useradd --system --home-dir "$DATA_DIR" --shell /usr/sbin/nologin "$SVC_USER"
fi

# ── 2. Code (gehört root, der Dienst kann ihn nur lesen) ──────
log "Code nach $APP_DIR kopieren"
install -d -m 755 "$APP_DIR"
for part in server.js config public deploy; do
	rm -rf "${APP_DIR:?}/$part"
	cp -a "$SRC/$part" "$APP_DIR/$part"
done
chown -R root:root "$APP_DIR"
chmod -R go-w "$APP_DIR"
chmod 755 "$APP_DIR/deploy/backup.sh"

# ── 3. Daten und Geheimnisse ──────────────────────────────────
install -d -m 750 -o "$SVC_USER" -g "$SVC_USER" "$DATA_DIR"
install -d -m 750 -o root -g "$SVC_USER" "$ENV_DIR"
NEW_TOKEN=""
if [ ! -s "$ENV_DIR/env" ]; then
	log "Admin-Token erzeugen"
	NEW_TOKEN="$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"
	printf 'ADMIN_TOKEN=%s\n' "$NEW_TOKEN" > "$ENV_DIR/env"
fi
chown root:"$SVC_USER" "$ENV_DIR/env"
chmod 640 "$ENV_DIR/env"

# ── 4. systemd ────────────────────────────────────────────────
log "systemd-Dienst und Backup einrichten"
sed "s#^ExecStart=.*#ExecStart=$NODE_BIN server.js#" "$SRC/deploy/umfrage.service" > /etc/systemd/system/umfrage.service
install -m 644 "$SRC/deploy/umfrage-backup.service" /etc/systemd/system/umfrage-backup.service
install -m 644 "$SRC/deploy/umfrage-backup.timer" /etc/systemd/system/umfrage-backup.timer
systemctl daemon-reload
systemctl enable umfrage.service >/dev/null 2>&1 || true
systemctl restart umfrage.service
systemctl enable --now umfrage-backup.timer >/dev/null 2>&1 || true

log "Warten, bis die Umfrage antwortet"
OK=0
for i in $(seq 1 30); do
	if curl -fs -o /dev/null --max-time 3 "http://127.0.0.1:$PORT/healthz"; then
		printf '\033[1;32m✓ Umfrage antwortet nach %ss.\033[0m\n' "$i"
		OK=1
		break
	fi
	sleep 1
done
if [ "$OK" -ne 1 ]; then
	journalctl -u umfrage -n 30 --no-pager 2>/dev/null || true
	die "Die Umfrage startet nicht (Protokoll oben). Das Spiel und Caddy wurden NICHT angefasst."
fi

# ── 5. Caddy ──────────────────────────────────────────────────
log "Caddy-Seite für $DOMAIN einrichten"
install -d -m 755 "$SITES_DIR"
SITE_NEW=0
[ -e "$SITES_DIR/umfrage.caddy" ] || SITE_NEW=1
sed "s/@DOMAIN@/$DOMAIN/g" "$SRC/deploy/umfrage.caddy.tpl" > "$SITES_DIR/umfrage.caddy"
chmod 644 "$SITES_DIR/umfrage.caddy"

BACKUP=""
if ! grep -qsE '^[[:space:]]*import[[:space:]]+/etc/caddy/sites\.d/' "$CADDYFILE"; then
	REAL="$(readlink -f "$CADDYFILE")"
	if [[ "$REAL" == "$GAME_DIR"/* ]]; then
		# Das Caddyfile liegt im Spiel-Repo: Ein Eintrag von Hand würde beim nächsten Ausrollen
		# (git reset --hard) verschwinden und die Umfrage still vom Netz nehmen. Deshalb nicht anfassen.
		warn "Der Dienst läuft, aber Caddy kennt die Seite noch nicht:"
		warn "$CADDYFILE liegt im Spiel-Repo ($REAL)."
		warn "Bitte EINMALIG diese Zeile ans Ende von deploy/Caddyfile im Repo schreiben, committen und ausrollen:"
		printf '\n    %s\n\n' "$HOOK"
		warn "Danach dieses Skript erneut ausführen (oder: sudo systemctl reload caddy)."
		exit 3
	fi
	BACKUP="$CADDYFILE.bak-umfrage-$(date +%Y%m%d%H%M%S)"
	cp -a "$CADDYFILE" "$BACKUP"
	printf '\n# Weitere Seiten (z. B. die Umfrage) liegen in /etc/caddy/sites.d/ – ausserhalb des Spiel-Repos.\n%s\n' "$HOOK" >> "$CADDYFILE"
	log "Eine Zeile an $CADDYFILE angehängt (Sicherung: $BACKUP)"
fi

if ! caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null 2>&1; then
	warn "Die Caddy-Konfiguration ist mit der Umfrage ungültig – mache alles rückgängig, die Spielseite bleibt unberührt."
	[ -n "$BACKUP" ] && cp -a "$BACKUP" "$CADDYFILE"
	[ "$SITE_NEW" -eq 1 ] && rm -f "$SITES_DIR/umfrage.caddy"
	caddy validate --config "$CADDYFILE" --adapter caddyfile 2>&1 | tail -5 || true
	die "Abgebrochen. Prüfen mit: caddy validate --config $CADDYFILE --adapter caddyfile"
fi
systemctl reload caddy || die "Caddy-Reload fehlgeschlagen – bitte prüfen: journalctl -u caddy -n 50"

# ── Fertig ────────────────────────────────────────────────────
log "Fertig."
cat <<EOF

  Umfrage:      https://$DOMAIN/
  QR-Code:      https://$DOMAIN/qr.html   (zum Drucken oder Speichern)
  Auswertung:   https://$DOMAIN/admin.html
  Daten:        $DATA_DIR   (Sicherung täglich nach /var/backups/umfrage)
  Protokoll:    journalctl -fu umfrage

EOF
if [ -n "$NEW_TOKEN" ]; then
	printf '  \033[1;33mAdmin-Token (wird nur jetzt angezeigt, steht auch in %s/env):\033[0m\n  %s\n\n' "$ENV_DIR" "$NEW_TOKEN"
else
	printf '  Admin-Token: unverändert (steht in %s/env)\n\n' "$ENV_DIR"
fi
echo "  Beim ersten Aufruf holt Caddy das Zertifikat – das kann einige Sekunden dauern."
