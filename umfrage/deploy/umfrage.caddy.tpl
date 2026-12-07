# Roboter-Umfrage – Caddy-Seite. Liegt auf dem Server in /etc/caddy/sites.d/umfrage.caddy (NICHT im Spiel-Repo);
# das Hauptcaddyfile bindet sie über `import /etc/caddy/sites.d/*.caddy` ein.
# Caddy holt und erneuert das Zertifikat selbst, sobald der DNS-Eintrag auf diesen Server zeigt.
@DOMAIN@ {
	encode zstd gzip
	request_body {
		max_size 1MB
	}
	header -Server
	# Bewusst KEIN `log`-Block: Zugriffsprotokolle würden die IP-Adressen der Schüler:innen speichern.
	reverse_proxy 127.0.0.1:3100
}
