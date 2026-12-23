---
title: "Referenz zur CLI co email | ConnectOnion"
description: "Befehle für das Postfach deines Kontos, ausdrückliche Obergrenzen für Versandkosten, Statusprüfung nach unklarem Versand und Verwaltung der Adressen."
heading: "OpenOnion-E-Mail"
source: "fb5963c2bfa2"
anchors: ["everyday-mail","attachments","browser-connection","monthly-free-sends-then-payg","addresses-and-allowance","transfer-one-address","validation"]
---

`co email` und [OO Mail](https://mail.openonion.ai) nutzen dasselbe Konto, dasselbe Postfach und dieselbe Server-API. Standard ist die global ausgewählte Identität. Mit `co --env-file PATH email ...` wählst du ausdrücklich ein Projektkonto. Die Befehlsreferenz ist die Hilfe selbst: `co email --help`.

## Mail im Alltag

```sh
co email inbox --last 50
co email inbox --address you@mail.openonion.ai
co email read 123
co email sent
co email sent read 456
co email search "launch" --last 100 --offset 0 --json
```

`--address` grenzt den Posteingang auf ein Postfach ein. Eine Adresse, die diesem Konto nicht gehört und für die es keinen Lesezugriff bekommen hat, endet mit einem Fehler, der die Adressen dieses Kontos auflistet. Die API für empfangene Mails gibt bei einer Adresse, die sie nicht bestätigt, eine leere Seite zurück. Deshalb prüft der Befehl die Adressliste des Kontos, bevor er diese Seite „keine Mails“ nennt.

Ausgewählte Nachrichten als gelesen markieren:

```sh
co email mark-read 123 124
```

Eine Nachricht als ungelesen markieren:

```sh
co email mark-unread 123
```

Eine Antwort wird sofort gesendet:

```sh
co email reply 123 "Thanks for the update."
```

Auch eine Weiterleitung wird sofort gesendet:

```sh
co email forward 123 you@example.com "For your review."
```

Beim Lesen aus Empfangen und Gesendet wird ein Eintrag anhand seiner ID geholt, auch ältere Nachrichten außerhalb der neuesten Seite. Lesen allein ändert nichts daran, ob eine Nachricht ungelesen ist. Empfangenes zu lesen braucht den Backend-Endpunkt `/email/received/{id}`, der Lesestatus wird über `/email/s/mark-unread` geändert. Für HTTP 404 und eine abgelaufene Anmeldung gibt es jeweils eigene Hinweise zur Lösung.

Die Suche durchsucht eine begrenzte Seite empfangener Mails: Absender, Empfänger, Betreff und Text. Ihre Ausgabe nennt die Zahl der durchsuchten Mails und den Offset. Mit dem nächsten Offset kommst du an ältere Nachrichten. Ein serverweiter Suchindex ist das nicht. Antworten und Weiterleitungen laufen über den vorhandenen idempotenten Sendeweg mit zitiertem Klartext. Sie werden sofort gesendet und bekommen keine RFC-Header für Threads. Antworten können neue Dateien enthalten. Weiterleitungen enthalten standardmäßig die ursprünglichen Anhänge.

## Anhänge

```sh
co email send you@example.com "Report" "See attached." --attach report.pdf
co email attachments 123
co email download 123 456 --to ./downloads
co email raw 123 --output original.eml
```

Senden nimmt bis zu 100 Dateien und insgesamt 20 MiB an Anhängen. Die Anhang-IDs bekommst du von `co email attachments`. Downloads prüfen SHA256 und speichern in eine neue Datei. Gesendete Mails, Weiterleiten, Python und das Auslesen als Klartext beschreibt die [Referenz zu Anhängen](mail-attachments.md).

## Verbindung mit dem Browser

```sh
co email open
co email open --qr
co email open --no-browser
co email connect <challenge-from-the-OO-Mail-dialog>
```

`co email open` öffnet das ausgewählte Konto auf deinem Computer und gibt einen **eigenen, unbenutzten Link fürs Telefon** aus. Der automatische Aufruf am Computer kann das Ticket fürs Telefon nicht verbrauchen. In interaktiven Terminals erscheint auch der QR-Code dazu. `co email open --qr` gibt einen QR-Code samt Link fürs Telefon aus und öffnet nie den Browser des Computers. `--no-browser` gibt auf stdout nur eine unbenutzte URL aus, zum Kopieren oder für Automatisierung. Diagnosemeldungen bleiben auf stderr.

Links funktionieren einmal und gelten bis zu zehn Minuten, höchstens aber so lange wie die Zugangsdaten, mit denen sie erstellt wurden. Öffne den ausgegebenen Link direkt in Safari oder Chrome auf dem Telefon oder scanne ihn mit der Kamera. Er ist schon ein Anmeldelink, du musst nichts zurückkopieren. Eine bestehende Browsersitzung kann unter **Settings → Open on phone** auch einen neuen QR-Code erstellen, ohne dass der ursprüngliche Computer mit der CLI online bleibt.

Der Link enthält im URL-Fragment einen undurchsichtigen Zufallscode, nicht dein API-Token und nicht deinen privaten Schlüssel. Der Browser entfernt dieses Fragment, tauscht den Code einmal ein und bewahrt seine Sitzung in einem HttpOnly-Cookie auf. Ist schon ein anderes Konto verbunden, fragt er vor dem Wechsel nach. Ein erneut verwendeter oder abgelaufener Link nennt den Befehl, den du noch einmal ausführen sollst. Die Startseite ohne Anmeldung ist eine Seite zum Verbinden. `/demo` ist ein abgeschottetes Beispielpostfach, auch wenn ein echtes Konto angemeldet ist.

Eine ältere CLI mit `open` kann mit `co email open --no-browser` einen unbenutzten Link fürs Telefon erstellen. Der alte Ablauf mit signierter Challenge bleibt in der Kompatibilitätshilfe der Startseite erhalten. Erzeug die Challenge im Browser, führ den angezeigten Befehl `co email connect` aus und füg seine Ausgabe wieder in diesen Browser ein. Ein Hilfsprogramm zum Herunterladen gibt es im Dialog weiterhin. Auch bei diesem Kompatibilitätsablauf bleibt der private Schlüssel lokal.

## Monatlich kostenlos senden, danach nach Verbrauch

Jedes kostenlose Konto bekommt **100 E-Mails pro Kalendermonat (UTC) inklusive**. Was du nicht nutzt, wird nicht übertragen. Schon gekaufte monatliche Kontingente bleiben verfügbar. Ist das Kontingent verbraucht, kostet eine angenommene E-Mail **USD $0.003**, abgezogen von vorhandenem OpenOnion-Guthaben. Es gibt kein Pflichtabo, keine automatische Verlängerung und kein automatisches Aufladen. Für das Lesen und lokale Entwürfe ändert sich nichts.

```sh
co email tier
```

Nur das Inklusivkontingent nutzen:

```sh
co email send you@example.com "Hello" "My message"
```

Oder bis zu USD $0.003 für eine E-Mail erlauben. Mails aus dem Kontingent kosten weiterhin $0:

```sh
co email send you@example.com "Hello" "My message" --max-cost 0.003 --idempotency-key my-send-001
```

Diesen Versand prüfen, ohne noch einmal zu senden:

```sh
co email status my-send-001 --json
```

`--max-cost` funktioniert auch mit `reply` und `forward`. Liegt der Preis nach einer Änderung über dieser Grenze oder reicht das Guthaben nicht, wird der Versand abgelehnt, bevor etwas rausgeht. Bei unklarer Zustellung wiederholst du mit **derselben Versand-ID, demselben Empfänger, Betreff, Text, derselben Absenderadresse und demselben Budget**. Mach aus einem unklaren Versand keine andere Nachricht. `status` prüft, ohne erneut zu senden oder noch einmal etwas zu berechnen, und kann abgelaufene Reservierungen freigeben. Lehnt der Anbieter den ersten Versuch endgültig ab, wird der reservierte Betrag erstattet. Unbestätigte Sendevorgänge laufen nach 24 Stunden ab. Normalerweise gibt eine Hintergrundaufgabe den Betrag innerhalb der nächsten Minute frei, oder eine Statusprüfung tut es, ohne dass automatisch neu gesendet wird. Sieh in Gesendet und beim Empfänger nach, bevor du noch einmal schreibst. Den Postfachverlauf zu löschen oder zu übertragen hebt weder die Kosten für den ursprünglichen Zahler auf noch den Verbrauch des kostenlosen Kontingents.

Antworten nutzen die Adresse, an die die Mail ging, solange sie dir noch gehört. Ein ausdrückliches `--from` hat Vorrang. Ist diese Adresse nicht verfügbar, nennt die CLI vor dem Senden den Standardabsender, den sie stattdessen nimmt.

## Adressen und Kontingent

```sh
co email tier --json
co email quota
co email domains
co email addresses
co email setup mailbox --domain steadmail.com
co email change you@mail.openonion.ai --domain steadmail.com
co email delete-history you@mail.openonion.ai
```

Diese Beispiele zeigen nur an oder geben eine Vorschau. Eine Adresse zu erstellen oder zu ändern kostet erst mit `--buy` Guthaben. setup befragt die rein lesende Namensprüfung, bevor es einen Preis nennt. Einen Namensteil, den sie ablehnt (falsche Zeichen, ein reservierter Name wie `admin` oder ein automatisches `0x`-Postfach), weist es dort ab, ohne Preis und ohne Zeile mit `--buy`. Ein Name, der nur vergeben ist, zeigt trotzdem den Preis. Welche Domain frei ist, entscheidet sich beim Kauf, und eine vergebene Adresse wird nicht berechnet. Kann die Namensprüfung nicht antworten, zeigt die Vorschau den Preis wie bisher. `--buy` geht direkt zum Kauf, für den dieselben Regeln gelten. `co email quota --buy --idempotency-key <unique-key>` kauft genau eine im Tarif festgelegte Erweiterung. Nimm beim Wiederholen denselben Schlüssel. Verlauf zu löschen erfordert `--yes`. Standardmäßig betrifft das den empfangenen Verlauf, `--include-sent` löscht auch die Protokolle gesendeter Mails. Es setzt weder das monatliche Kontingent zurück noch entfernt es Versandbelege. Die Adresse bleibt erhalten.

Die vorhandenen Befehle decken eigene Namen, die Standardadresse des Kontos, Teilen und Widerrufen sowie Tarif-Upgrades ab. `co email setup` ersetzt keine andere Adresse, und `--buy` (bei `setup` und `name`) behält den aktuellen Standardabsender, außer du hängst `--default` an. Danach gibt der Befehl aus, welche Adresse der Standard ist. `co email addresses` listet immer die aus deinem Schlüssel abgeleitete Adresse `0x…` auf, und `co email default 0x…@mail.openonion.ai` macht sie wieder zum Standard. `co email default N` nimmt die N-te Adresse, die `co email addresses` in diesem Moment auflistet (die Spalte `#` im Terminal; in Skripten erscheinen dieselben Zeilen in derselben Reihenfolge, ohne Nummern). Die ältesten Zeilen stehen oben. Ein neuer Kauf kommt also unten dazu und nummeriert die anderen nicht um. Die abgeleitete Adresse ist Zeile 1, außer ein älterer Tarif hat sie als Eintrag gespeichert (`keep_address`). Dann steht sie dort, wo ihr Erstellungsdatum sie einordnet. `change` ermittelt die Eintrags-ID deiner Adresse und zeigt den aktuellen Preis des Backends als Vorschau. Namen und Domains werden vor der Preisberechnung normalisiert.

## Eine Adresse übertragen

```sh
co email transfer prepare you@mail.openonion.ai --to <recipient-public-key> --out request.json
```

Wer die Adresse bekommt, führt das mit der eigenen ausgewählten Identität aus:

```sh
co email transfer accept request.json --out approval.json
```

Wem die Adresse bisher gehört, sieht sich den Abschluss als Vorschau an:

```sh
co email transfer complete approval.json
```

Danach schließt diese Person die Übertragung ab:

```sh
co email transfer complete approval.json --yes
```

Beide Schlüssel signieren genau die Übertragungsnachricht des Backends, die fünf Minuten gilt und die Adresse samt ihrem vorhandenen Verlauf an empfangenen und gesendeten Mails nennt. Die ersten beiden Befehle schreiben neue Dateien mit Modus 0600 und überschreiben nichts. Der Abschluss zeigt ohne `--yes` nur eine Vorschau. Erst mit der Option wechselt die Adresse den Besitz. Die automatische, aus dem Schlüssel abgeleitete Adresse lässt sich nicht übertragen. Das Backend prüft den Besitz und überträgt Adresse und Verlauf in einem einzigen atomaren Schritt.

Archiv, Papierkorb, Sterne, Entwürfe und Threads, die mit dem Server synchronisiert werden, bietet die vorhandene E-Mail-API nicht. Was du in OO Mail für dich sortierst, bleibt im Browser. Diese CLI erfindet dafür keine Server-Endpunkte.

## Prüfung

Protokollsignaturen, Ablauf, Manipulation, Identitätsauswahl, direktes Lesen, Wiederverwendung des Schlüssels bei Wiederholungen, Vorschauen in der Verwaltung, Adresspreise und teilweise fehlgeschlagene Sammelaktionen sind durch Offline-Tests abgedeckt. Eine unabhängige Prüfung durch eine KI hat Abläufe für Benutzer, Genauigkeit der Ausgabe, Sicherheit der Signaturen und Rechtegrenzen untersucht. Das echte Konto war in OO Mail verbunden. Nachrichten-IDs und Text stimmten zwischen CLI und Web überein, und eine im Web an sich selbst gesendete UTF-8-Mail erschien einmal in Gesendet und einmal im Posteingang. Käufe, Adressübertragungen und das Löschen von Verlauf wurden mit Mocks und lokalen Testidentitäten geprüft, ohne sie auf dem echten Konto auszuführen.
