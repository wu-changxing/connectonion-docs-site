---
title: "Globale oder Projekt-Konfiguration auswählen | ConnectOnion"
description: "Wähl mit co --env-file zwischen der globalen keys.env und einer Projektdatei. So wirken Prozessvariablen, und darum gelten Provider-Zugangsdaten immer für ein ganzes Konto."
heading: "Umgebung auswählen (Umsetzung in 1.8.4)"
source: "b98931fd1947"
anchors: ["seeing-and-editing-the-selected-file","auth-refresh-and-identity","migration-from-183","recovery"]
---

Alle dotenv-Einstellungen, die ConnectOnion verwaltet, liegen standardmäßig in `~/.co/keys.env`, unabhängig vom Arbeitsverzeichnis. Ein geerbter `AGENT_CONFIG_PATH` wählt ein anderes globales Verzeichnis und dessen `keys.env`. Eine dotenv-Datei kann diesen Pfad nicht umlenken. `co init` richtet die globale Konfiguration und die Identität ein. `--env-file` lehnt es mit Exit-Code 2 ab. Lass die Option für die globale Einrichtung weg.

`co` zeigt einen kurzen Überblick über die Befehle mit Konfigurationsbeispielen, `co --help` die vollständige Befehlsliste. `co init ./` richtet ausdrücklich ein Projekt ein.

Eine Projektdatei wählst du ausdrücklich, mit der Option **vor** dem Befehl:

```sh
co gmail inbox
co --env-file /path/to/project/.env gmail inbox
co --env-file /path/to/project/.env auth google
co --env-file /path/to/project/.env auth microsoft
co --env-file /path/to/project/.env status
```

Die ausgewählte Datei ersetzt die globale env-Datei. Für einzelne Schlüssel wird nicht auf die globale zurückgegriffen. Fehlt eine ausdrücklich gewählte Datei, ist sie nicht lesbar oder fehlerhaft, endet der Aufruf mit Exit-Code 2, bevor der Befehl läuft. Ausgenommen ist `co env`: Es läuft mit jeder ausgewählten Datei, damit es die fehlende Datei oder die kaputte Zeile nennen kann. Relative Pfade gelten ab dem Arbeitsverzeichnis des Aufrufs. Absolute Pfade wählen aus jedem Verzeichnis dieselbe Datei.

## Die ausgewählte Datei ansehen und bearbeiten

`co env` zeigt, was in der ausgewählten Datei steht, welche Werte die Shell überschreibt und welcher Provider-Eintrag ignoriert wird, weil der Prozess einen anderen liefert. `co env set KEY VALUE` und `co env unset KEY` bearbeiten sie direkt, unter derselben Sperre, die auch das Erneuern von Provider-Tokens nutzt. Felder eines Provider-Kontos lehnt `set` ab, und `unset` entfernt sie als ganzen Eintrag. So kann ein Eintrag nie so bearbeitet werden, dass er zwei Konten beschreibt. Siehe [`co env`](env.md).

```sh
co env                                  # global ~/.co/keys.env
co --env-file /path/to/project/.env env # the project file, same selector rule
co env set OPENAI_API_KEY sk-...
```

Bei einem gehosteten Agenten kommt eine Ebene dazu: `host()` (das, was `python agent.py` ausführt) liest auch die `.env` des Projekts selbst, unterhalb der Prozessumgebung und oberhalb von `~/.co/keys.env`. Dorthin schreibt `co create` den `CO_INVITE_CODE` des Agenten. Die `co`-Befehle selbst übernehmen weiterhin nie eine `.env` aus dem Verzeichnis, in dem sie laufen. Siehe [host()](../network/host.md).

Geerbte Prozessvariablen haben Vorrang vor Einstellungen aus der Datei. Bei Google und Microsoft wählt schon eine einzige Variable für Access-Token, Refresh-Token, Ablauf, Scopes oder E-Mail den **gesamten Eintrag aus dem Prozess**. Fehlende Felder bleiben leer und werden nie aus einer anderen Quelle geborgt. Die CLI wartet beim Start auf die Dateiauswahl, bevor sie Einstellungen lädt. Eine fehlerhafte globale Datei kann also eine ausdrücklich gewählte gültige Datei nicht blockieren. Gewöhnliche SDK-Importe laden globale Einstellungen weiterhin sofort. Ein Client legt seinen Eintrag fest, wenn er erzeugt wird. Änderst du die Umgebung später, musst du einen neuen Client erzeugen.

## Anmeldung, Erneuerung und Identität

Die Clients für Gmail, Drive, Calendar und YouTube teilen sich denselben Google-Eintrag, Outlook und Microsoft Calendar den Microsoft-Eintrag. Die bisherigen Namen bleiben: `<PROVIDER>_ACCESS_TOKEN`, `REFRESH_TOKEN`, `TOKEN_EXPIRES_AT`, `SCOPES`, `EMAIL`. Ein zweiter globaler Speicher wird nicht angelegt.

Mit deiner Zustimmung wird ein vollständiger Eintrag in der ausgewählten Datei gespeichert. Beim Erneuern bleiben E-Mail, Scopes und Refresh-Token erhalten, wenn der Provider sie weglässt. Erneuerte Zugangsdaten, die aus dem Prozess geerbt sind, bleiben im Arbeitsspeicher. Sie können keine Datei überschreiben, in der ein anderes Konto steht. Soll eine Erneuerung dauerhaft sein, wähl die Datei aus.

Die Erneuerung einer Datei hält eine zeitlich begrenzte Sperre zwischen Prozessen, die Netzwerkaufruf und atomares Speichern umfasst. Ein wartender Prozess übernimmt ein neueres gültiges Token für dieselbe geprüfte E-Mail-Adresse oder dieselbe unveränderte Berechtigung zur Erneuerung. Ein Kontowechsel schlägt fehl, bevor geschrieben wird. Hat ein alter Eintrag weder eine passende E-Mail-Adresse noch ein passendes Refresh-Token, versuch es mit einem neuen Client noch einmal, denn der Resolver kann nicht beweisen, dass es noch dasselbe Konto ist. Beim Schreiben bleiben andere Einstellungen erhalten, und unter Unix darf nur der Besitzer auf die Datei zugreifen.

Scopes werden nie erfunden. Fehlen Angaben zu Scopes, entscheidet der Provider bei der eigentlichen Aktion über die Berechtigung. Die Diagnose meldet das als unvollständige Metadaten. Eine erfolgreiche Erneuerung kann die tatsächlichen Scopes des Providers wiederherstellen. Maßgeblich bleibt die API, und eine verweigerte Aktion endet mit einem Exit-Code ungleich null.

Auch die Standardidentität zum Signieren ist global. Ein ausdrückliches `--env-file` nutzt die Identität im `.co` neben der ausgewählten Datei, wenn es eine gibt, sonst die globale. Das ausdrückliche `project_identity(co_dir=...)` im SDK wird weiter unterstützt. Vorhandene Projektschlüssel und Dateien bleiben erhalten. `co create` und die ausdrückliche Projekteinrichtung gibt es weiterhin.

## Umstieg von 1.8.3

Die PRs #1381/#1382 hatten festgelegt, dass das **Projekt zuerst** geladen wird. Die Änderung in 1.8.4 ersetzt diese Regel bewusst. `--env-file` ist in der CLI die einzige Auswahl. Vor 1.8.4 gab es kein `co env`. Das in 1.8.4 ergänzte zeigt und bearbeitet die Datei, die ausgewählt wurde, und wählt selbst nie eine aus.

Anwendungen, die `connectonion` importieren, laden jetzt nur globale Einstellungen. Soll eine Anwendung ihre projekteigene Umgebung behalten, lade deren Datei ausdrücklich in deiner Anwendung, bevor du ConnectOnion importierst, oder übergib Prozessvariablen über deinen Launcher. Diese Werte sind dann Prozesskonfiguration, die dem Aufrufer gehört.

In CLI-Automatisierungen änderst du `co gmail ...` in `co --env-file /absolute/.env gmail ...`, überall dort, wo das Projektkonto gewollt ist. Lass alle Felder eines Kontos in dieser Datei. Kopier keine Scopes und keine E-Mail-Adresse aus einem anderen Eintrag, damit ein unvollständiger verbunden aussieht. Alte Projektdateien werden nicht automatisch umgeschrieben oder gelöscht.

Auch das Deployment nutzt die ausgewählte env-Datei. Die globale Voreinstellung lässt persönliche Zugangsdaten für Google/Microsoft und Identitätsfelder des Betreibers aus den exportierten Daten heraus. Ein ausdrückliches `--env-file` wählt die Anwendungsdatei zum Exportieren. Die gesamte Umgebung des Betriebssystems wird nie exportiert. Ein env-Pfad in `host.yaml` wählt nicht mehr stillschweigend eine Projektdatei. Passe den Deploy-Befehl so an, dass er sie ausdrücklich auswählt.

## Fehler beheben

| Fehler | Exit-Code | Nächster Befehl |
| --- | --- | --- |
| Ausgewählte Datei fehlt, ist nicht lesbar oder fehlerhaft | 2 | `co env` mit derselben Auswahl: Es nennt die kaputte Zeile, oder `co env set` legt eine fehlende Datei an |
| Provider nicht eingerichtet oder ausdrücklich widerrufen | 1 | `co auth google` oder `co auth microsoft`, mit derselben Auswahl |
| Broker-Schlüssel von OpenOnion fehlt oder wurde abgelehnt | 1 | `co auth` |
| Netz- oder Provider-Fehler, ungültige Antwort beim Erneuern, gleichzeitiger Kontowechsel | 1 | `co status`, danach die gewünschte Leseabfrage wiederholen |
| Google/Graph verweigert tatsächlich die Berechtigung | 1 | Der Anmeldebefehl für den Provider, den die fehlgeschlagene Aktion ausgibt |

`co env`, `co status`, `co doctor` und `co keys` prüfen dieselben ausgewählten Quellen. Die Standarddiagnose zeigt Quelle und Zustand, nie Token-Werte. Halte `--reveal` aus geteilten Logs heraus. Findet ein Provider-Befehl kein Token oder nur einen unvollständigen Eintrag, nennt er die gelesene Quelle und verweist auf `co env`, noch vor seiner Zeile `Next: co auth …`. Dieses Dokument beschreibt den Implementierungszweig, nicht eine veröffentlichte 1.8.4.

Die Übersicht der Umgebung verbirgt standardmäßig alle Werte. `co env --json` stellt Skripten dieselben geschwärzten Quellen bereit. `co env get` folgt der Auswahl ganzer Provider-Einträge und füllt fehlende Kontofelder nicht aus einer anderen Quelle auf.
