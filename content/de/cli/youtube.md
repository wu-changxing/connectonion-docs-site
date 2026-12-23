---
title: "YouTube-CLI: Videos hochladen und bearbeiten (co youtube) | ConnectOnion"
description: "Eine YouTube-CLI für Uploads, Titel und Beschreibungen. Einmal bei Google anmelden, jeden Upload als Vorschau ansehen, dann bestätigen. Für Claude Code und Codex."
heading: "YouTube-CLI (`co youtube`)"
source: "ab3bd16d5e71"
anchors: ["read-results","confirmed-writes","limits"]
---

Nutz die offizielle YouTube Data API mit deiner gespeicherten Google-Anmeldung, so wie `co gmail`. Liste die letzten Uploads auf, lies Kanäle und Videos und sieh dir Uploads oder Änderungen an Metadaten als Vorschau an. Schreiben geht nur mit dem genauen Prüfwert der aktuellen Vorschau.

```bash
co auth google
co youtube
co youtube --help
co youtube channel @YouTube --json
co youtube list @YouTube -n 20
co youtube video 1 --json
co youtube put clip.mp4 --title "Demo #Shorts" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run --json
co youtube update 1 --title "A clearer title" --dry-run --json
```

Verbinde dich einmal mit `co auth google`. Das erweitert den normalen Google-OAuth-Ablauf um die Berechtigung für YouTube. Spätere Befehle nutzen die gespeicherte Anmeldung und erneuern Tokens über dasselbe Backend wie Gmail. Du gibst Tokens nie als Befehlsargument an und fügst sie nie pro Befehl ein. YouTube-Vorgänge rufen die API direkt auf.

Nötig ist der passende Broker von oo-api für lokale Zugangsdaten. Die normale Google-Anmeldung fragt YouTube zusammen mit Gmail, Calendar und Drive an. Mit `--scopes` schränkst du das ein. Die tatsächlich erteilten Scopes werden lokal gespeichert, nicht in einer Datenbankspalte. Wird die Berechtigung verweigert, ist sie abgelaufen oder fehlt sie, verbinde dich mit dem ausgegebenen Befehl neu. Zum Lesen akzeptiert die CLI eine Zustimmung nur für Lesezugriff. Vor einem bestätigten Schreibvorgang prüft sie aber, ob Hochladen und Verwalten erlaubt sind.

Der Betreiber muss die YouTube Data API im vorhandenen Google-OAuth-Projekt aktivieren und die Anforderungen von Google an die App-Überprüfung erfüllen. Die Autorisierung läuft über die normale Zustimmungsseite von Google. Eine YouTube-Webseite wird dabei nicht automatisiert. Die lokale Abnahme in diesem PR nutzt nur synthetische Zugangsdaten und simuliertes HTTP.

## Ergebnisse lesen

`co youtube` allein listet die letzten Uploads des autorisierten Kanals auf. `list` nimmt auch eine Kanal-ID, ein @handle oder eine Kanal-URL. Der Befehl geht die Upload-Playlist durch, behält die Reihenfolge bei, liest Metadaten gebündelt und begrenzt Anfragen auf 200 Einträge und zehn Playlist-Seiten. Suchkontingent verbraucht er nicht.

`video` liest Metadaten und Zahlen, lädt aber weder Video noch Audio herunter. Es nimmt eine ID mit 11 Zeichen, eine URL von watch, Shorts oder youtu.be oder eine Nummer aus der letzten API-Liste. Diese Nummer wird nur über `~/.co/youtube_last_list.json` aufgelöst, eine atomar geschriebene Datei mit Modus 0600, die nur die Zuordnung von Nummer zu ID enthält. Leere Listen lassen die vorige Zuordnung bestehen. Fehlt eine Nummer oder ist sie beschädigt, schlägt der Befehl fehl, ohne ersatzweise eine neue Liste abzurufen. Nimm nach einer Änderung der Zustimmung lieber eine vollständige Video-ID. Beim Ändern wird der tatsächliche Besitzer noch einmal geprüft.

Im Terminal erscheint eine Tabelle. In einer Pipe sind Listen durch Tabs getrennt: Zeilennummer, vollständige ID, Titel, Sichtbarkeit und Aufrufe. Jede Ausführung endet mit genau einem nächsten Befehl. `--json` gibt ein Objekt aus, mit `ok` und `next_command`. Zahlen sind ganze Zahlen oder null, ein fehlender Wert kann also nicht zu einer erfundenen Null werden. Fehlende Videos sind „nicht zurückgegeben“ und gelten nicht automatisch als gelöscht oder privat. Abonnentenzahlen sind der möglicherweise gerundete Wert der API.

## Bestätigte Schreibvorgänge

Eine Upload-Vorschau läuft offline. Sie prüft, ob es sich um eine normale, nicht leere Datei mit der Endung eines Videos handelt, bildet einen Hash über ihre Bytes und enthält den vorgesehenen Kanal, Titel, Beschreibung, Kategorie, Sichtbarkeit und Benachrichtigungseinstellung. Die Prüfung der Dateiendung ist keine Prüfung von Codec oder Medieninhalt. `--privacy` steht standardmäßig auf `private`, Benachrichtigungen an Abonnenten sind aus. Während der Plan entsteht, wird keine Datei hochgeladen.

Eine Vorschau für eine Änderung liest das ausgewählte Video und prüft, ob es dem Kanal des Tokens gehört. Sie enthält das alte snippet, das vorgeschlagene snippet und das ETag. Nur Titel und Beschreibung lassen sich ändern. Weggelassene Felder im snippet bleiben erhalten, und der Teil status wird nie gesendet.

Hat der Mensch den konkreten Plan geprüft und freigegeben, führst du denselben Befehl noch einmal mit `--confirm <plan.confirmation>` aus. Einen pauschalen Schalter `--yes` gibt es nicht. Ändern sich Dateibytes, Metadaten, Kanal oder ETag, gilt der Prüfwert nicht mehr. Ein bestätigter Upload legt eine vorübergehende private Kopie genau dieser Bytes an und sendet eine fortsetzbare Anfrage, der Fortschritt pro Block steht auf stderr. Für diese Kopie brauchst du freien Speicherplatz. Eine bestätigte Änderung sendet If-Match, damit gleichzeitige Änderungen nicht überschrieben werden.

Vor einem Schreibvorgang verbraucht ein exklusiver lokaler Beleg unter `~/.co/youtube_operations/<digest>.json` den Plan. Gespeichert werden nur der Prüfwert und der Zustand des Versuchs, nie Inhalte oder Tokens. Ein Absturz, ein Timeout oder eine uneindeutige Antwort gibt diesen Beleg nicht frei. Sieh im Konto nach, bevor du etwas Neues startest. Eine automatische Wiederholung oder einen Befehl zum Zurücksetzen des Belegs gibt es absichtlich nicht. Dass der Server einen Upload angenommen hat, beweist nicht, dass das Video verarbeitet oder öffentlich sichtbar ist. Melde die zurückgegebene Sichtbarkeit und „Verarbeitung nicht geprüft“.

Die alte Schätzung aus #261 von 1.600 Kontingenteinheiten pro Upload ist überholt. Die aktuelle offizielle Seite nennt für Uploads ein eigenes Standardkontingent von 100 Aufrufen pro Tag. Eine Änderung der Metadaten kostet 50 Einheiten. Die lokale Vorschau kann das restliche Kontingent des Projekts nicht abfragen. Uploads aus nicht überprüften Projekten können auf privat beschränkt sein. Siehe [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert), [videos.update](https://developers.google.com/youtube/v3/docs/videos/update) und [Schutz vor Überschreiben mit ETags](https://developers.google.com/youtube/v3/getting-started#using-etags).

## Grenzen

Suche, Analysen, Untertitel, Kommentare, das Bearbeiten von Playlists, Löschen, Planen oder das Herunterladen von Medien sind hier nicht enthalten. TikTok gehört nicht zu diesem reinen Google-Release und bleibt zurückgestellt, siehe #1426 und die Vorabversion in #1439.

Exit-Code 0 bedeutet ein Ergebnis beim Lesen, bei der Vorschau oder beim Schreiben. Exit-Code 1 ist ein Fehler im Betrieb mit bereinigter Ursache und nächstem Befehl, Exit-Code 2 ein Verwendungsfehler von Typer. Ob du im Vorschaumodus bist, steht immer ausdrücklich in der Ausgabe. Fehlertexte des Anbieters, URLs und lokale Variablen mit Tokens werden nie ausgegeben.

Jede Vorschau eines Schreibvorgangs gibt einen vollständigen `next_command` mit den genauen Argumenten und dem Prüfwert zur Bestätigung aus. Nimm nach der Freigabe des Plans den ausgegebenen Befehl. Er bleibt auch sichtbar, wenn du die Ausgabe weiterleitest.
