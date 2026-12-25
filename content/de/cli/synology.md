---
title: "Synology CLI: NAS-Dateien ohne SSH verwalten | ConnectOnion"
description: "Suche und übertrage Dateien per HTTPS oder QuickConnect und erstelle befristete Freigabelinks. Auf dem NAS brauchst du kein zusätzliches Paket."
heading: "Synology-NAS-CLI (`co syno`)"
source: "cebea9b193f1"
anchors: ["quickconnect-connection","connection-and-monitoring","command-inventory","listings-and-search","transfers-and-ordinary-directories","copy-move-and-pending-operations","sharing","output-and-exits"]
---

Melde dich mit einem DSM-Konto mit Zugriff auf File Station an. Mit `co syno ls --json` siehst du die verfügbaren Freigaben.

- [Synology MCP-Server oder CLI: Was passt besser?](/guides/synology-mcp)
- [Synology NAS: Dateien ohne SSH finden und übertragen](/guides/synology-without-ssh)
- [Synology QuickConnect per CLI: Anmeldung und Fehler](/guides/synology-quickconnect-cli)
- [Codex und Synology NAS: PDF vor dem Upload prüfen](/guides/codex-synology)
- [Claude Code und Synology NAS](/guides/claude-code-synology)

ConnectOnion 1.8.4 bringt zwanzig alltägliche NAS-Befehle mit: Verbindungsprofile, rein lesende Prüfungen, gewöhnliche Dateien und Freigabelinks. Regressionstests und gezielte Abläufe auf einem echten NAS decken Dateiaktionen und Freigaben ab. Passwort, schon abgelaufene Links und Widerruf wurden auch im Browser geprüft. Das heißt nicht, dass viele Geräte getestet wurden oder der Wechsel um Mitternacht abgedeckt ist. Nachweise und verbleibende Grenzen stehen in den [Versionshinweisen](../releases/1.8.4.md).

```bash
co syno login --name home --url https://nas.example:5001 --username alice
co syno status --json
co syno ls /home/docs --json
co syno search invoice --in /home/docs --type file --json
co syno download /home/docs/invoice.pdf --to ./Downloads/
```

Das Zielverzeichnis in diesem Beispiel muss schon existieren. Pfade sind Pfade zu gemeinsamen NAS-Ordnern wie `/home/docs`, nie ein stillschweigendes entferntes Arbeitsverzeichnis. `/` listet die zugänglichen Freigaben auf, nicht das Systemverzeichnis von DSM.

## Verbindung über QuickConnect

`co syno login` nimmt bei der ersten Abfrage eine QuickConnect-ID oder eine HTTPS-URL. Ausdrücklich geht es mit `co syno login --quickconnect YOUR_ID --username YOUR_USER`. Antworten die direkten Adressen nicht, fordert die Suche das vorübergehende HTTPS-Relay von Synology an und prüft den regionalen DSM-Endpunkt innerhalb des Timeouts des Befehls. Die öffentliche QuickConnect-Webseite allein ist kein Endpunkt der DSM-API. Zertifikate werden immer geprüft, und die Suche sendet nie dein NAS-Passwort.

## Verbindung und Monitoring

Die optionalen Adapter installierst du mit `pip install 'connectonion[synology]'`. File Station über HTTPS funktioniert schon mit dem Hauptpaket. Die Anmeldung prüft den angemeldeten Zugriff auf File Station, bevor sie ein Profil speichert. Schlägt ein Ersetzen fehl, bleibt das zuletzt gespeicherte Profil ausgewählt. Das erste Profil wird zum Standard. Ein weiteres ändert daran nichts.

Die TLS-Prüfung ist immer an. Für eine private Zertifizierungsstelle gibst du `--ca-cert FILE` an. `--quickconnect ID` sucht und testet HTTPS-Kandidaten in einem begrenzten Rahmen. Passt ein Zertifikat nicht, wird nie auf eine unsichere Verbindung ausgewichen. Ein geprüfter LAN-Endpunkt kann nach einem Netzwechsel nicht mehr funktionieren. Melde dich dann ausdrücklich über eine erreichbare, geprüfte URL an.

Passwörter werden nur in einem echten Terminal abgefragt. `--password-stdin` liest eine Zeile mit dem Passwort und dient nie zugleich als Eingabe für den OTP-Code. Ist ein OTP-Code nötig, wird er nur bei einer interaktiven Anmeldung abgefragt und nie gespeichert. Mit JSON und nicht interaktiven Befehlen geht keine Erstanmeldung mit OTP.

Profile liegen im Unterverzeichnis `synology/` des ausgewählten globalen Konfigurationsverzeichnisses (normalerweise `~/.co/synology`). Sie enthalten Einstellungen und undurchsichtige Verweise auf Zugangsdaten. Secrets liegen standardmäßig im Schlüsselbund des Systems. Der ausdrückliche Ausweg `--credential-store file` nutzt unter POSIX private Dateien und wird unter Windows nicht unterstützt. Beim Abmelden bleiben die Einstellungen erhalten, die lokale Anmeldung wird gelöscht, und du erfährst, ob das Beenden der entfernten Sitzung bestätigt wurde.

`SYNOLOGY_*`-Werte in einer alten `keys.env` werden nicht stillschweigend importiert. Zum Umsteigen meldest du dich noch einmal mit Prüfung an. In diese Datei wird weder Sitzung noch Passwort zurückgeschrieben. Der Umstieg löscht die vorhandene Datei nicht und schreibt sie nicht um.

Optionales Monitoring richtest du bei der Anmeldung ein. Auf dem NAS werden dabei keine Dienste eingeschaltet. `--monitoring FILE` nimmt eine JSON-Datei, die nur nicht geheime Einstellungen für `snmp` und/oder `ssh` enthält:

```json
{
  "snmp": {
    "host": "nas.example", "port": 161, "username": "nas-reader",
    "auth_protocol": "SHA256", "priv_protocol": "AES128", "context": ""
  },
  "ssh": {
    "host": "nas.example", "port": 22, "username": "nas-reader",
    "key_file": "~/.ssh/nas-reader", "known_hosts": "~/.ssh/known_hosts"
  }
}
```

Die SNMP-Schlüssel für Authentifizierung und Verschlüsselung werden abgefragt oder mit `--snmp-secrets-file FILE` aus einer ausdrücklich gewählten privaten JSON-Datei gelesen. Diese Datei enthält nur die nicht leeren Felder `snmp_auth` und `snmp_priv` und ist von der nicht geheimen Monitoring-Konfiguration getrennt. Secrets stehen nie auf der Kommandozeile. Ersetzt du ein Profil, gibst du seine Monitoring-Konfiguration erneut an. Zugangsdaten der Adapter vom vorigen NAS oder Konto werden nicht übernommen.

SSH nutzt den angegebenen Schlüssel und die angegebene known-hosts-Datei, lehnt unbekannte Host-Schlüssel ab und führt nur die beiden dokumentierten Befehle `synoservice --list` aus. Es trägt keine Host-Schlüssel ein, schaltet weder SSH noch SNMP ein, weicht nicht auf ein Passwort aus und steuert keine Dienste.

| Prüfung | Herkunft der Felder und Grenzen |
| --- | --- |
| `status` | Geprüfte Identität und geprüfter Zugriff bei File Station, dazu jeder eingerichtete Monitor. Fehlende Quellen bleiben als nicht verfügbar markiert, teilweise Abdeckung endet mit Exit-Code 1. |
| `network status` | HTTPS-Endpunkt, TLS und Zeiten beschreiben den Client. SNMPv3 IF-MIB beschreibt die Schnittstellen des NAS, IP-MIB ergänzt verfügbare IPv4-Adressen. IPv6 ist in diesem Adapter ausdrücklich nicht verfügbar. |
| `storage status` | RAID-Zeilen, Status und Kapazitätszähler aus SNMPv3. Die Einheiten bleiben die des Providers, der Prozentwert der Belegung nutzt zusammengehörige Zähler. Zeilen werden nicht summiert und nicht als vermutete Volumes oder Pools bezeichnet. |
| `storage disks` | Identität, Einsatzstatus, Temperatur und verfügbare Gesundheitswerte der Festplatten aus SNMPv3. Ein normaler Einsatzstatus heißt nicht, dass fehlende Gesundheitswerte normal sind. Für alle Gesundheits-OIDs brauchst du DSM 7.1 oder neuer. |
| `service list` | Tatsächliche Aufzählung der Dienste über SSH, mit den laufenden getrennt. Fehlt der Befehl oder die Berechtigung, ist das ein Fehler und keine Liste von API-Namen. |

Ergebnisse enthalten `checked_at`. Alle Prüfungen laufen derzeit frisch, `--refresh` macht also dieselbe Live-Abfrage. Noch hat kein NAS-Modell und keine DSM-Version die Live-Abnahme dieser Aufgabe bestanden. Die APIs von File Station handeln die nötigen Versionen aus. Die Umsetzung richtet sich nach dem dokumentierten Verhalten von File Station ab DSM 6.0, für die zusätzliche Gesundheits-OID der Festplatten ist DSM 7.1+ nötig. Siehe die [Entscheidung zu Quellen und Einrichtung](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/070-synology-inspections-and-durable-operations.md).

## Alle Befehle

Jeder einzelne Befehl hat ein vom Parser erzeugtes `--help`, ein Beispiel und die gemeinsamen Optionen `--nas NAME`, `--json`, `--non-interactive` und `--timeout SECONDS`. Gemeinsame Optionen funktionieren vor einer Gruppe oder nach einem Befehl. Widersprüchliche doppelte Werte sind Verwendungsfehler. Standardmäßig wird insgesamt 60 Sekunden auf das Netz gewartet, höchstens 3600. Die Zeit, in der du etwas eintippst, zählt nicht zur Wartezeit auf den Provider.

| Befehl nach `co syno` | Argumente und Optionen |
| --- | --- |
| `login` | `--name`, `--url` oder `--quickconnect`, `--username`, `--password-stdin`, `--ca-cert`, `--credential-store`, `--monitoring`, `--snmp-secrets-file` |
| `logout` | Behält die Verbindungseinstellungen, löscht die Anmeldung |
| `nas list` | Listet gespeicherte Profile und den Standard auf |
| `nas use NAME` | Wählt den gespeicherten Standard |
| `status` | `--refresh`, oder `--operation ID` mit optionalem `--wait` |
| `network status` | `--refresh` |
| `storage status` | `--refresh` |
| `storage disks` | `--refresh` |
| `service list` | `--running`, `--refresh` |
| `ls [PATH]` | `--limit`, `--cursor`, `--sort name\|modified\|size`, `--order asc\|desc` |
| `info PATH` | Vollständiger NAS-Pfad |
| `search QUERY --in PATH` | `--glob`, `--type file\|directory\|all`, `--limit`, `--cursor` |
| `download PATH` | `--to`, `--recursive`, `--overwrite` oder `--skip-existing`, `--dry-run`, für den Umstieg `--listing` |
| `upload LOCAL REMOTE_DIR` | `--recursive`, `--overwrite` oder `--skip-existing`, `--dry-run` |
| `mkdir PATH` | `--parents`, `--dry-run` |
| `copy SOURCE DEST` | `--recursive`, `--overwrite`, `--dry-run` |
| `move SOURCE DEST` | `--overwrite`, `--dry-run` |
| `share create PATH` | `--expires YYYY-MM-DD` oder `--no-expiry`, `--password` oder `--password-stdin`, `--yes`, `--dry-run`, für den Umstieg `--listing` |
| `share list` | `--limit`, `--cursor`, `--show-url` |
| `share revoke ID` | `--yes`, `--dry-run` |

`--last` und `-n` sind Aliasse für `--limit`, mit Standard 20 und Bereich 1–1000. `get`, `put`, `shares` und `share PATH` bleiben für den Umstieg als Aliasse mit den regulären Optionen erhalten. Neue Hilfebeispiele und Lösungsbefehle nutzen die regulären Namen.

## Listen und Suche

`ls` fordert von DSM die Sortierung nach Namen aufsteigend an. Früher war es die Änderungszeit. DSM kann Verzeichnisse vor Dateien gruppieren, und das Blättern behält diese Reihenfolge bei. Verzeichnisse haben `size: null`, eine leere Datei hat `size: 0`. Maschinenlesbare Ausgabe enthält vollständige Pfade. Live-Seiten von Verzeichnissen und Links können sich zwischen zwei Anfragen ändern, sie sind keine festen Momentaufnahmen.

Cursor sind an die Identität des Profils und an Pfad, Suche, Typ, Sortierung, Reihenfolge und Limit der ursprünglichen Abfrage gebunden. Wiederhole dieselben Parameter mit `--cursor TOKEN` oder nimm den ausgegebenen nächsten Befehl. Abgelehnt wird ein Cursor aus einem anderen Profil, mit geänderter Abfrage, aus einem beschädigten Eintrag oder aus einem Kontext, der nach 15 Minuten abgelaufen ist. Ersetzt du ein Profil, werden seine alten Kontexte ungültig.

Die Suche braucht `--in` und durchsucht rekursiv Namen, nicht Dateiinhalte. Muster brauchen ein ausdrückliches `--glob`. Gewöhnliche Suchen treffen auf Teile des Namens. Der Client wartet, bis die Suche fertig ist, holt bis zu 10.000 Ergebnisse und bittet den Server, die Aufgabe aufzuräumen, bevor er eine lokale Momentaufnahme ausgibt. Auch bei Timeout, Fehler und Abbruch wird das Aufräumen versucht. Ist das NAS nicht verbunden, lässt sich das eventuell nicht bestätigen. Es wird dann nicht als erfolgreiche leere Ausgabe gemeldet.

Alte Zeilennummern brauchen immer genau die `--listing ID`, die in der zugehörigen Liste steht. Der alte veränderliche Zwischenspeicher der letzten Liste wird ignoriert. Das gilt auch im interaktiven Modus und ist absichtlich strenger als eine stillschweigende Bestätigung der letzten Zeile. Nimm besser vollständige Pfade:

```bash
co syno get 3 --listing LISTING_ID --to ./Downloads/
co syno download /home/docs/report.pdf --to ./Downloads/
```

## Übertragungen und gewöhnliche Verzeichnisse

Standardmäßig wird nichts überschrieben. Wähl ausdrücklich `--overwrite` oder `--skip-existing`. Beide zusammen gehen nicht. Unterschiedliche Typen führen immer zu einem Fehler. Existiert ein Zielverzeichnis schon, musst du das Zusammenführen ausdrücklich wählen. Rekursives Hoch- und Herunterladen behält das oberste Quellverzeichnis und leere Verzeichnisse. Ein Verzeichnis wird nie aus einer ZIP-Antwort von DSM rekonstruiert.

In einem vorhandenen lokalen Verzeichnis bekommt das Ergebnis den Namen der Quelle. Ein lokaler Pfad, der kein Verzeichnis ist, gilt als genauer Dateiname, und sein übergeordnetes Verzeichnis muss existieren. Ein fehlendes Verzeichnis mit Schrägstrich am Ende ist ein Fehler. Hochladen braucht ein vorhandenes Zielverzeichnis auf dem NAS. `mkdir --parents` legt gewöhnliche Verzeichnisse in einer vorhandenen Freigabe an, nie neue gemeinsame Ordner in DSM.

Die Vorprüfung lehnt lokale Symlinks ab, ebenso entfernte Pfade, die nach dem Auflösen oder über ein virtuelles Mount nach draußen führen. Unter POSIX hält das Herunterladen die übergeordneten Verzeichnisse über Deskriptoren fest, die keinen Links folgen. Windows prüft die vorhandene Pfadkette, bietet aber nicht denselben Schutz vor Race Conditions über Deskriptoren wie POSIX. File Station kennt für Übertragungen kein Compare-and-Swap. Wird das entfernte Dateisystem gleichzeitig geändert, bleibt das eine Race Condition.

Downloads schreiben eine private temporäre Datei, prüfen die verfügbaren Angaben zur Byte-Länge und legen das Ergebnis atomar an. Der ausgegebene SHA-256 beschreibt die heruntergeladenen Bytes und keinen erfundenen Hash des Servers. Bei Fehlern bleibt eine vorhandene lokale Datei erhalten. Uploads melden die Bestätigung von DSM und die lokale Größe. Ist die Antwort mehrdeutig, wird nie automatisch wiederholt. Sieh zuerst auf dem NAS nach.

Rekursive Ausgabe nennt fertige, übersprungene, fehlgeschlagene und nicht begonnene Einträge. Teilweise Übertragungen sind nicht atomar. `--dry-run` macht eine begrenzte Vorprüfung mit einer schon gespeicherten Sitzung und kann dafür den Speicher der Zugangsdaten lesen. Es erneuert keine Anmeldung, fragt nichts ab, speichert keinen Zustand, legt keine Zwischenspeicher an, schreibt keine Dateien und sendet keine Änderungen. Ein Probelauf reserviert nichts und garantiert keine Berechtigung. Bei passwortgeschützten Freigaben prüft die Vorschau das Passwort noch nicht.

## Kopieren, Verschieben und offene Aktionen

In einem vorhandenen Zielverzeichnis bekommt das Ergebnis den Namen der Quelle, sonst ist der angegebene Pfad das genaue Ziel. Vorhandene Verzeichnisbäume werden nicht zusammengeführt. Ein Verzeichnis zu kopieren braucht `--recursive`. Beim Verschieben ist der Inhalt des Verzeichnisses dabei. Aktionen in ein eigenes Unterverzeichnis und unterschiedliche Typen werden abgelehnt.

Ziele mit demselben Namen nutzen die Aufgabe CopyMove von DSM. Genaue neue Namen brauchen eventuell ein eigenes Zwischenverzeichnis und Schritte zum Umbenennen und Ablegen. Eine Quelle kann dadurch vorübergehend im gemeldeten Zwischenpfad liegen. Ein atomares Umbenennen über Ordner hinweg ist das nicht. Aufgeräumt wird nur das leere Zwischenverzeichnis dieser Aktion.

Jeder ändernde Schritt wird festgehalten, bevor er abgeschickt wird. Bekannte Aufgaben-IDs überstehen einen Neustart der CLI. Unklare Übermittlungen werden nicht wiederholt. Ein Timeout mit Aufgaben-ID meldet `operation_pending` und eine `operation_id`:

```bash
co syno status --operation OPERATION_ID --wait --json
```

Die Statusabfrage beobachtet nur die aktuelle Aufgabe. Braucht ein mehrstufiger Ablauf einen weiteren Schreibschritt, meldet sie `continuation_required` und genau den ursprünglichen Befehl zum Kopieren oder Verschieben, mit dem es weitergeht. Wiederholst du diesen Befehl, setzt er den aufgezeichneten Ablauf fort, statt die frühere Aufgabe noch einmal abzuschicken. Kam keine Aufgaben-ID an, musst du bei `submission_unknown` auf dem NAS nachsehen. Nach einem Neustart des NAS kann der Aufgabenverlauf weg sein. Das beweist nicht, dass die Aktion fehlgeschlagen ist. Belege laufen nicht automatisch ab.

`--wait` braucht `--operation`. `--operation` und `--refresh` lassen sich nicht kombinieren.

## Teilen

```bash
co syno share create /home/docs/report.pdf --expires 2026-09-30 --yes
co syno share list --json
co syno share list --show-url --json
co syno share revoke LINK_ID --yes
```

Das interaktive Erstellen fragt nach einem Datum oder ausdrücklich nach „kein Ablauf“ und dann nach der Bestätigung. Ohne Aufsicht brauchst du eine Angabe zum Ablauf und `--yes`. Datumsangaben sind Kalendertage in der Ortszeit des NAS. Das Ergebnis erfindet keine unbekannte Zeitzone des NAS. Passwörter werden mit `--password` abgefragt oder mit `--password-stdin` aus einer Zeile gelesen. Die ausgehandelte Schnittstelle v3 nimmt höchstens 16 Zeichen. Es wird nichts abgeschnitten und nichts stillschweigend abgeschwächt.

Beim Erstellen wird der neue Link von DSM zurückgelesen. Erst wenn Identität, Passwortschutz und Ablaufdatum stimmen, gibt der Befehl die URL mit `settings_verified: true` zurück. Der Ablauf enthält die von DSM zurückgegebene Uhrzeit, wenn es eine gibt. Weichen die Einstellungen ab, versucht die CLI, nur diesen neu erkannten Link zu widerrufen, und meldet einen Fehler. Sind Zurücklesen oder Widerruf unklar, sieh in `co syno share list` nach, bevor du es wiederholst. Ein weiterer Link wird nie stillschweigend erstellt. Diese Prüfung der Einstellungen ersetzt keinen Test des Zugriffs über die Freigabeseite.

Die Übersicht verbirgt URLs, mit denen jeder Zugriff hätte, außer du hängst `--show-url` an. Sie enthält ID, Pfad, Ablauf, Schutz und den Status des Providers. Widerrufen braucht eine Bestätigung oder `--yes` und löscht nie die Quelle. In diesem Kern gibt es keinen öffentlichen Befehl zum Löschen von Dateien oder zum Steuern von Diensten.

## Ausgabe und Exit-Codes

Jeder Befehl unterstützt ein JSON-Envelope mit Schema 1: `provider`, `nas`, `command`, `ok`, `status`, `complete`, `data`, `error` und ein für die Shell korrekt gequotetes `next_command`. `--json` fragt nie nach und gibt kein ANSI aus. Ergebnisse für Menschen sind lesbares JSON auf stdout, der eine Hinweis zur Lösung geht nach stderr. Die Ausgabe für Menschen ist keine Schnittstelle für Skripte.

| Exit-Code | Bedeutung |
| --- | --- |
| 0 | Aktion abgeschlossen oder leere, erfolgreiche Liste |
| 1 | Fehler im Betrieb, teilweise Abdeckung oder Übertragung, offene oder unklare Aktion oder abgelehnte Bestätigung |
| 2 | Falsche Verwendung oder Eingabe, oder eine nur interaktive Option ohne Aufsicht |
| 130 | Abgebrochen; sieh auf dem NAS nach, bevor du eine Änderung wiederholst |

Lies neben dem Exit-Code auch das Ergebnis. Fehlende Anmeldung, nicht unterstützte Quellen, veraltete Cursor, Konflikte, unvollständige Suchen und unklare Änderungen haben eigene Fehlercodes. Leere Ergebnisse schlagen nie vor, eine erste Zeile herunterzuladen, die es nicht gibt.

Für eine freiwillige Abnahme der Befehle führst du `scripts/acceptance/synology_release.py` mit dem Python des Kandidaten und ausdrücklich mit `--nas`, `--parent` und `--allow-fixture-writes` aus. Häng `--allow-test-share` nur an, wenn du künstliche Freigabelinks willst. Das Skript legt ein eigenes Testverzeichnis an, prüft Befehlsergebnisse und übertragene Bytes und entfernt danach seine eigenen Dateien und Links. Deine Anmeldung bleibt erhalten. Berichte können lokale Testpfade enthalten. Sieh sie durch, bevor du sie teilst. Berichte von echten Geräten sind in dieser Änderung nicht enthalten.
