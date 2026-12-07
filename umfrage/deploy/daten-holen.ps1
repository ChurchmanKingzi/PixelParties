# ══════════════════════════════════════════════════════════════
#  Erhobene Umfragedaten vom Server auf den EIGENEN Rechner holen (Windows PowerShell 5.1 oder PowerShell 7).
#
#     .\umfrage\deploy\daten-holen.ps1                      # nach .\umfrage-daten\
#     .\umfrage\deploy\daten-holen.ps1 -Ziel D:\Studie\Lauf1
#     .\umfrage\deploy\daten-holen.ps1 -Url https://andere-adresse.de/umfrage
#
#  Falls Windows das Skript blockiert:  powershell -ExecutionPolicy Bypass -File .\umfrage\deploy\daten-holen.ps1
#  Das Admin-Token wird abgefragt (unsichtbare Eingabe) oder aus der Umgebungsvariablen UMFRAGE_TOKEN gelesen.
#  Dateien und Inhalt: siehe daten-holen.sh. (Dieses Skript wurde nicht unter Windows getestet.)
# ══════════════════════════════════════════════════════════════
param(
	[string]$Url = $(if ($env:UMFRAGE_URL) { $env:UMFRAGE_URL } else { 'https://pixelpartiestcg.com/umfrage' }),
	[string]$Ziel = 'umfrage-daten'
)
$ErrorActionPreference = 'Stop'
$Url = $Url.TrimEnd('/')

$token = $env:UMFRAGE_TOKEN
if (-not $token) {
	$sec = Read-Host 'Admin-Token' -AsSecureString
	$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
	try { $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}
if (-not $token) { throw 'Kein Token angegeben.' }

New-Item -ItemType Directory -Force -Path $Ziel | Out-Null
$stamp = Get-Date -Format 'yyyy-MM-dd_HHmm'
$headers = @{ Authorization = "Bearer $token" }

function Hole([string]$pfad, [string]$datei) {
	$ziel = Join-Path $Ziel $datei
	if (Test-Path $ziel) { throw "$ziel existiert schon (nichts überschrieben)." }
	$tmp = [IO.Path]::GetTempFileName()
	try {
		Invoke-WebRequest -Uri "$Url$pfad" -Headers $headers -OutFile $tmp -UseBasicParsing | Out-Null
		Move-Item $tmp $ziel
	} catch {
		$code = 0
		if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode }
		if ($code -eq 401) { throw 'Das Token ist falsch.' }
		elseif ($code -eq 429) { throw 'Zu viele Fehlversuche - der Server sperrt diese IP 10 Minuten. Danach erneut versuchen.' }
		elseif ($code -eq 0) { throw "Server nicht erreichbar: $Url" }
		else { throw "Der Server antwortete mit Fehler $code ($pfad)." }
	} finally {
		if (Test-Path $tmp) { Remove-Item $tmp -Force }
	}
}

Hole '/api/admin/status' "status_$stamp.json"
Hole '/api/admin/export?format=persons' "personen_$stamp.csv"
Hole '/api/admin/export?format=persons&sep=semicolon' "personen_$stamp.Excel-DE.csv"
Hole '/api/admin/export?format=trials' "detail_$stamp.csv"
Hole '/api/admin/export?format=long' "long_$stamp.csv"
Hole '/api/admin/export?format=json' "roh_$stamp.json"

$status = Get-Content (Join-Path $Ziel "status_$stamp.json") -Raw | ConvertFrom-Json
$personen = @(Get-Content (Join-Path $Ziel "personen_$stamp.csv")).Count - 1
Write-Host ""
Write-Host "Fertig. $personen Personen in der Hauptdatei (abgeschlossen: $($status.completed), begonnen: $($status.started))" -ForegroundColor Green
Write-Host "Ordner: $Ziel"
