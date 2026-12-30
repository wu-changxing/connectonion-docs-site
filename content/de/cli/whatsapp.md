---
title: "WhatsApp-CLI: Nachrichten im Terminal senden und empfangen (co whatsapp) | ConnectOnion"
description: "WhatsApp-CLI zum Senden, Empfangen und Beantworten von Nachrichten im Terminal, mit JSON-Ausgabe und QR-Code. Verwende eine separate Nummer; Sperren möglich."
heading: "WhatsApp-CLI (`co whatsapp`)"
source: "297eff162af1"
anchors: ["whatsapp-cli-quick-start", "stable-commands-198post1", "read-this-before-you-link-a-number", "why-not-the-official-api", "setup", "the-directory", "which-message-a-reply-answers", "photos-documents-and-voice-notes", "joining-a-group-its-earlier-messages", "groups-find-the-chat-id", "groups-when-the-bot-answers", "sending-needs-the-listener-running", "upgrades-reach-the-listener", "a-new-person-check-the-number-save-a-name-then-send", "reading-a-chat-back-your-own-side-included", "sending-photos-and-files", "the-protocol-snapshot", "environment", "preview-199a12", "sending-to-a-group-by-its-name", "mentioning-someone-in-a-group", "voice-notes-as-text", "large-file-downloads", "process-messages-without-replying", "use-from-an-ai-agent"]
---

Mach aus einer WhatsApp-Nummer ein Verzeichnis voller Dateien. Jede Nachricht, die die Nummer empfängt, wird zu einer Zeile in einem Log und einer Datei in einer Warteschlange, auch in Gruppen, die ein Mensch erstellt und zu denen er sie hinzugefügt hat. Antworten kann alles, was eine Datei lesen kann. Es sind dieselben neun Verben wie bei `co feishu`, nur für eine andere Plattform.

## Schnellstart für die WhatsApp CLI

Verwende eine eigene Nummer nur für den Agenten. Starte `co whatsapp listen` und scanne den QR-Code unter „Verknüpfte Geräte“. Lass den Prozess laufen und starte `co whatsapp receive` in einem zweiten Terminal.

```bash
pip install 'connectonion[whatsapp]'
brew install libmagic                  # a system library pip cannot supply; see Setup
co whatsapp listen                     # scan the QR once; every message → ~/.co/inbox/whatsapp/
co whatsapp receive                    # next message as one JSON line
echo "on it" | co whatsapp reply 3EB0A1
co whatsapp consume -- claude -p       # one command per message, stdout is the reply
```

In einem Projekt mit `.co/host.yaml` beantwortet `consume` nur die Absender, die dessen `trust:` zulässt, und sagt dem Befehl, wer der Absender ist (`CO_CALLER_ADDRESS`, `CO_CALLER_TRUST`). Leute fügst du mit `co trust add whatsapp:+<phone>` hinzu, siehe `co trust --help`.

`send` und `reply` senden die Nachricht sofort und ohne Rückfrage. Weitere Beispiele stehen unter [WhatsApp-Nachricht über die Kommandozeile senden](/de/guides/send-whatsapp-message-command-line) und [Claude Code und WhatsApp](/guides/claude-code-whatsapp) (auf Englisch).

## Befehle der stabilen Version (1.9.8.post1)

| Befehl | Funktion |
|---|---|
| `co whatsapp listen` | Verknüpft die Nummer per QR-Code oder mit `--phone` per Kopplungscode und hält die Verbindung offen. |
| `co whatsapp check` | Prüft das verknüpfte Gerät, die Verbindung und den Empfangsprozess, ohne etwas zu senden. |
| `co whatsapp ls` | Listet ungelesene Nachrichten auf und lässt sie in der Warteschlange. |
| `co whatsapp receive` | Nimmt die nächste Nachricht aus der Warteschlange und gibt sie als eine JSON-Zeile aus. |
| `co whatsapp send` | Sendet Text, ein Foto oder eine Datei an eine Chat-ID, einen gespeicherten Kontakt oder eine Telefonnummer. |
| `co whatsapp reply` | Antwortet im selben Chat auf eine empfangene Nachricht. |
| `co whatsapp edit` | Ändert den Text einer Nachricht, die dieses Konto gesendet hat. |
| `co whatsapp delete` | Löscht eine Nachricht für alle Teilnehmer des Chats. |
| `co whatsapp react` | Fügt einer Nachricht eine Reaktion hinzu. |
| `co whatsapp done` | Markiert eine empfangene Nachricht ohne Antwort als erledigt. |
| `co whatsapp chats` | Listet die Chats, die dieser Posteingang erfasst hat, mit ihren IDs auf. |
| `co whatsapp log` | Gibt empfangene Nachrichten als JSON aus; mit `--chat` liest du nur eine Unterhaltung. |
| `co whatsapp lookup` | Prüft, ob eine Telefonnummer bei WhatsApp registriert ist, ohne die Person zu benachrichtigen. |
| `co whatsapp download` | Lädt das Foto, Video, die Sprachnachricht oder das Dokument einer empfangenen Nachricht herunter. |
| `co whatsapp group create`, `group add` | Erstellt eine Gruppe oder fügt Personen einer Gruppe hinzu, die dieses Konto verwaltet. |
| `co whatsapp contacts add`, `ls`, `rm` | Speichert, listet oder entfernt lokale Namen für Telefonnummern. |
| `co whatsapp consume` | Führt dein Programm für jede eingehende Nachricht aus und sendet dessen Ausgabe als Antwort. |

Mit `co whatsapp <command> --help` siehst du die Optionen eines Befehls. Funktionen, die es nur in der Vorschauversion gibt, stehen unter [Vorschauversion (1.9.9a12)](#preview-199a12).

## Lies das, bevor du eine Nummer verknüpfst

**Sperrrisiko:** `co whatsapp` ist ein inoffizieller Client auf Basis von neonize und whatsmeow. Verwende ausschließlich eine eigene Nummer nur für diesen Zweck.

Damit verknüpfst du ein **weiteres Gerät**, mit demselben Verfahren wie WhatsApp Web: Das Telefon bleibt das Konto, und dies wird eines der vier Geräte, die es neben sich erlaubt. Das hat zwei Folgen, die du kennen solltest, bevor du etwas scannst.

**Nimm eine Nummer, die nur dafür da ist.** Nie eine private Nummer und nie die Hauptnummer von Angestellten. Ein verknüpftes Gerät sieht jeden Chat, in dem die Nummer ist. Mit einer privaten Nummer laufen also die privaten Unterhaltungen dieser Person durch deine Warteschlange und, wenn du einen Agenten anschließt, durch ein Modell. Kauf eine SIM oder nimm ein Ersatztelefon.

**Die Nutzungsbedingungen von WhatsApp decken das nicht ab.** Den normalen Client automatisiert zu nutzen verstößt gegen die Business Messaging Policy, und Meta sperrt Nummern dafür. Niemand kann dir versprechen, dass eine Nummer überlebt. Das ist der Preis für das eine, was die offizielle API nicht kann, und deshalb ist dies ein Extra, für das du dich bewusst entscheidest, und nicht standardmäßig installiert.

## Warum nicht die offizielle API

Die WhatsApp Cloud API ist der unterstützte Weg, und sie ist wirklich besser, bis du Gruppen brauchst. Sie kann keiner Gruppe beitreten, die ein Mensch erstellt hat: Einen Endpunkt zum Beitreten gibt es gar nicht. Sie kann nur selbst Gruppen erstellen, die auf 8 Teilnehmende begrenzt sind, und braucht dafür überhaupt ein Official Business Account, das nach Prüfung vergeben und über einen Lösungsanbieter beantragt wird. Wenn du willst, dass „ein Bot in der Kundengruppe sitzt, die wir schon haben, und antwortet, wenn wir ihn mit @ erwähnen“, führt mit der Cloud API kein Weg dorthin. Hiermit schon.

Nimm die Cloud API, wann immer es geht: für Einzelnachrichten an Kunden, Benachrichtigungen und alles, was du an deine eigenen Nutzer ausliefern würdest.

## Einrichtung

```bash
pip install 'connectonion[whatsapp]'

# …and libmagic, which the extra cannot install for you:
brew install libmagic        # macOS
apt install libmagic1        # Debian/Ubuntu
dnf install file-libs        # Fedora/RHEL
pip install python-magic-bin # Windows (this one does bundle the library)

co whatsapp listen
```

Das Extra installiert neonize, das `python-magic` importiert, eine *Anbindung* an die Systembibliothek `libmagic`. pip installiert die Anbindung, die Bibliothek selbst kommt vom Betriebssystem. `pip install 'connectonion[whatsapp]'` klappt also, und das erste `co whatsapp listen` bricht trotzdem ab, nennt libmagic und den Befehl für deine Plattform. Einmal installiert, ist das Thema erledigt.

Im Terminal erscheint ein QR-Code. Scanne ihn auf dem Telefon unter **Einstellungen → Verknüpfte Geräte → Gerät hinzufügen**. Die Kopplung wird in `~/.co/inbox/whatsapp/session.db` gespeichert (oder dort, wohin `WHATSAPP_SESSION` zeigt), und diese Datei *ist* das verknüpfte Gerät: Wer sie kopiert, hat das Gerät kopiert, und wer sie löscht, hebt die Verknüpfung auf. Sie wird wie der übrige Posteingang mit Modus 0700 angelegt.

**Du sitzt nicht vor diesem Bildschirm?** Der QR-Code wechselt etwa alle 20 Sekunden, und jemand muss ihn sehen. Lass dir stattdessen einen Code geben, mit der Nummer des Telefons, das ihn verknüpfen wird:

```bash
co whatsapp listen --phone +61412345678
```

```text
Pairing code: H7J4-6CTZ
On the phone with +61412345678: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then type the code. It lasts a few minutes.
```

Den Code kannst du als einfachen Text an die Person schicken, die das Telefon hat. Gibt WhatsApp keinen aus, etwa weil die Nummer kein Konto hat, endet `listen` mit Exit-Code 3 und dem Grund von WhatsApp. `--phone` lässt sich nicht mit `--restart` kombinieren, weil der Code im Vordergrund angezeigt wird.

```bash
co whatsapp check                # says what is missing, if anything
```

`check` endet mit Exit-Code 3 und nennt, was fehlt: das Extra, die Verknüpfung des Geräts oder eine mitgelieferte Protokollversion, die so alt ist, dass sie bald versagt.

## Das Verzeichnis

```
~/.co/inbox/whatsapp/
├── received.jsonl      every message ever received
├── sent.jsonl          every reply
├── own.jsonl           what the account owner typed on their phone (a record, never queued)
├── new/                unread, one file each
├── cur/                taken by a consumer
├── outbox/             replies waiting for the listener (see below)
├── media/              photos, documents and voice notes, as they arrived
├── session.db          the linked device
├── contacts.json       names you saved with `contacts add`
└── log
```

Die anderen Anbieter verwenden dieselbe Verzeichnisstruktur. Die [Feishu-Referenz](/cli/feishu) beschreibt die gemeinsamen Befehle.

`chat` ist bei einer Gruppennachricht die JID der Gruppe (`1203630000000@g.us`) und bei einer direkten die JID des Gegenübers (`447700900123@s.whatsapp.net`). `reply` landet also in beiden Fällen dort, wo gefragt wurde.

### Worauf sich eine Antwort bezieht

Eine empfangene Antwort trägt `quoted` (ID, Absender, Text, kind, `from_me`) und direkt nach ihrem `text` ein einzeiliges `reply_to`:

```json
{"text":"Yes please","reply_to":"↩ replying to you: \"Cover for the launch video, v2\" (id 3EB0COVER)", …}
```

Bei einer Reaktion steht `↩ reacting to …` mit dem Text der Nachricht, auf die reagiert wurde, aus deinem eigenen Log. `co whatsapp log` ergänzt die Zeile auch bei Antworten, die gespeichert wurden, bevor es sie gab. Lies `text` und `reply_to` zusammen, bevor du auf eine kurze Antwort hin handelst.

## Fotos, Dokumente und Sprachnachrichten

Bei einer Mediennachricht sagt `kind`, was sie ist: `image`, `video`, `audio`, `document` oder `sticker`. Die Bytes werden bei der Ankunft nach `media/` geholt. Der Eintrag nennt die Datei:

```json
{"id":"3EB0…","chat":"447700900123@s.whatsapp.net","kind":"image","text":"",
 "media":{"path":"/Users/you/.co/inbox/whatsapp/media/3EB0….jpg",
          "mime":"image/jpeg","size":184320}}
```

Wer das empfängt, kann die Datei also öffnen. Und wer keine Bilder lesen kann, kann wenigstens sagen, welche Datei er nicht liest.

Ein Dokument behält seine eigene Endung (`3EB0….pdf`, nicht `.bin`), und der Eintrag nennt unter `media.name` den Namen, unter dem es gesendet wurde (#2853).

**Bei der Ankunft und auch später noch.** Die Datei wird geholt, wenn die Nachricht ankommt, weil WhatsApp Medien nach einer Weile von seinen Servern löscht. Der Eintrag behält auch, was ein späteres Abholen braucht (`attachments`: der Pfad der Datei auf den WhatsApp-Servern, ihr Schlüssel und ihre Hashes). Was der Listener verpasst hat, kannst du also nachholen:

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6             # → ~/.co/inbox/whatsapp/media/3EB0….pdf
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./files
```

Dafür braucht es keinen Listener: Es ist eine HTTPS-Anfrage an den Medienserver von WhatsApp und eine lokale Entschlüsselung, bei der jeder Hash geprüft wird. Der Exit-Code ist 4, wenn WhatsApp die Datei nicht mehr hat, und 1 mit einem anderen Satz, wenn die Nachricht keine Medien hat oder ankam, bevor co die Schlüssel aufbewahrte (#2853). Der Schlüssel steht in `received.jsonl`, wie der übrige Posteingang mit Modus 0700. Wer die Datei lesen kann, kann auch diese Mediendatei öffnen.

**Schlägt es fehl, erfährst du es.** Eine abgelaufene oder nicht erreichbare Datei hinterlässt `{"media":{"error":"…"}}` im Eintrag und eine Zeile in `log`, aber keine Datei. Ein Dokument mit null Bytes wäre schlimmer als ein Fehler, weil es als leeres Dokument gelesen würde.

**Große Dateien.** In der stabilen Version 1.9.8.post1 werden Dateien über 64 MB abgelehnt.

**Was `kind` bedeutet.** Es nennt, was ein Mensch gesendet hat: `text`, `image`, `audio` und so weiter. WhatsApp hängt Nachrichten auch Zustelldaten an (`messageContextInfo` bei fast jeder Gruppennachricht und eine `senderKeyDistributionMessage`, wenn jemand zum ersten Mal in einer Gruppe schreibt). Diese Daten bestimmen nie die Art. Bis #1858 taten sie es, und 46% der Gruppennachrichten eines Besitzers kamen als `kind: "messagecontextinfo"` an. Wer nur auf `text` antwortete, übersprang sie. Ein Frame, der nichts als diese Daten enthält, ist keine Nachricht und wird nicht aufgezeichnet. Vor #1837 wurde er aufgezeichnet, und weil die echte erste Nachricht des Absenders dieselbe ID hat, wurde sie dann als Duplikat verworfen.

## Einer Gruppe beitreten: ihre früheren Nachrichten

Fügt jemand diese Nummer einer Gruppe hinzu und hat dabei in WhatsApp den Schalter zum Teilen der letzten Nachrichten an, schickt sein Telefon etwa eine Sekunde später ein verschlüsseltes Paket mit diesen Nachrichten. Der Listener lädt es herunter, öffnet es und schreibt jede Nachricht mit eigenem Absender, eigener Zeit und Art und mit `"history": true` in `received.jsonl`. Keine davon wird eingereiht. Es wird also keine Frage beantwortet, die gestellt wurde, bevor das Konto dabei war. `co whatsapp log --chat <id>` zeigt sie. Fotos und Dokumente darin behalten, was `download` braucht. Auch das Paket selbst wird aufgezeichnet (`kind: "history"`), mit der Zahl der enthaltenen Nachrichten oder dem Grund, warum sie sich nicht lesen ließen. Angenommen werden nur Einträge für diese Gruppe (#2853).

neonize (und whatsmeow) können diese Pakete nicht öffnen, deshalb macht co es selbst. Die Schlüsselableitung ("Group History") und die mit zlib komprimierten Daten stammen aus einem Open-Source-Client, der die sendende Seite umsetzt. Mit einem Paket von einem echten Telefon wurden sie noch nicht abgeglichen. Ist der Schlüssel falsch, schlägt die MAC-Prüfung fehl, und der Eintrag des Pakets sagt das. Geraten wird nichts.

## Gruppen: die Chat-ID finden

Führe in der stabilen Version `co whatsapp chats` aus und sende an die Gruppen-ID, die auf `@g.us` endet.

## Gruppen: wann der Bot antwortet

In einer Gruppe ist `mentioned` true, wenn die Nachricht die verknüpfte Nummer mit @ erwähnt, auf etwas von ihr antwortet oder ihre Nummer im Text enthält. In einer Direktnachricht ist es immer true. Setz `mention_only` im Kanal, dann antwortet der Agent nur darauf. Ohne die Einstellung antwortet er auf alles in der Gruppe.

Bis die Verbindung steht, ist die Nummer noch nicht bekannt. In einer Gruppe gilt dann nichts als an sie gerichtet. Ein Kanal mit `mention_only` bleibt in diesem Moment still, statt allen darin zu antworten.

## Senden braucht den laufenden Listener

WhatsApp erlaubt eine Verbindung pro verknüpftem Gerät. Einen REST-Endpunkt zum Posten gibt es nicht. Jedes Byte läuft über den Socket, den `co whatsapp listen` hält. Ein zweiter Prozess mit derselben Sitzung würde sich als dasselbe Gerät ausgeben und dem Listener die Verbindung wegnehmen.

Deshalb verbinden sich `co whatsapp send` und `co whatsapp reply` nicht selbst. Sie schreiben den Text nach `outbox/`, der Listener holt ihn ab und sendet ihn, und die Antwort kommt auf demselben Weg zurück. Läuft kein Listener, starten sie zuerst einen im Hintergrund, wie es auch `receive` macht (#1860). Davor waren 5 von 7 fehlgeschlagenen Sendeversuchen eines Besitzers ein Warten von 30 Sekunden auf einen Listener, den niemand gestartet hatte. Kann der Listener nicht starten oder startet er und antwortet nie, sagt `send` das:

```
No listener answered in 30s, so nothing was sent. WhatsApp allows one connection
per linked device, so sending goes through the listener rather than opening a
second one. Next: co whatsapp listen
```

"Nothing was sent" ist ein Versprechen, und es gilt. Bevor der Fehler ausgegeben wird, wird die Anfrage in einem atomaren Schritt aus `outbox/` zurückgezogen. Der Listener übernimmt eine Anfrage mit derselben Art von Schritt, also hat sie immer genau einer von beiden. War der Listener schneller, wartet `send` auf seine Antwort, statt einen Fehler zu melden. Eine Anfrage, deren Absender weg ist, weil er abgeschossen wurde oder längst einen Fehler gemeldet bekam, wirft der nächste Listener mit einer Zeile in `log` weg und sendet sie nie verspätet.

`send` und `reply` funktionieren also auch ohne installiertes Extra, solange ein Listener läuft. Ohne Listener und ohne Extra könnte nie etwas gesendet werden. Sie enden dann sofort mit Exit-Code 3 und geben den pip-Befehl aus, genau wie `check`.

## Upgrades erreichen den Listener

Ein Listener ist ein lang laufender Prozess, und ein Upgrade von `co` ändert nicht den Code, den ein laufender Prozess geladen hat. Der Listener eines Besitzers lief ab dem 21. September über sechs Releases hinweg. Der am 22. ergänzte Medien-Download lief für ihn nie. Jedes gesendete Foto kam deshalb ohne Datei an, während `check` meldete, alles sei in Ordnung (#1859). Das gilt für `listen` bei jedem Provider, nicht nur bei WhatsApp.

- Der Listener hält in `listener.json` fest, mit welcher Version er gestartet ist.
- Einmal pro Minute vergleicht er sie mit der installierten Version. Nach einem Upgrade startet er sich an Ort und Stelle neu (gleiche PID, gleiche Sitzungsdatei, keine neue Kopplung) und wartet, bis gerade nichts gesendet wird. Im Log steht `installed 1.8.9b15, running 1.8.9b13: restarting`. WhatsApp hebt Nachrichten für ein Gerät, das offline ist, auf und stellt sie beim Wiederverbinden zu. In der Lücke geht also nichts verloren.
- `check` nennt beide Versionen, solange sie sich unterscheiden.
- Ein neu oder automatisch gestarteter Listener behält die Optionen, mit denen der letzte gestartet wurde (`--raw`), festgehalten in `listener.json` (#1882). Früher startete der Ersatz ohne Optionen, und Rohdatenarchiv und echte Namen hörten unbemerkt auf.
- Jedes Ende eines Listeners hinterlässt eine Zeile in `log`: `stopped by SIGTERM`, `stopped by listen --restart (pid N)` oder die Ausnahme. `--restart` beendet einen Listener im Vordergrund (etwa in einem tmux-Fenster) und startet den neuen im Hintergrund. Das sagt der Befehl auch.
- Der Listener im Hintergrund startet im Verzeichnis des Posteingangs. Ein connectonion-Checkout in dem Verzeichnis, in dem du den Befehl ausgeführt hast, wird also nie geladen (#1878). Pro installierter Version wird ein Neustart einmal versucht. Unterscheiden sich die Versionen danach immer noch, steht das im Log, und es gibt keinen weiteren Versuch.
- Ein Listener, der vor dieser Funktion gestartet wurde, kann sich nicht selbst neu starten. `check` meldet `listener started before version tracking`, und ein Befehl ersetzt ihn:

```bash
co whatsapp listen --restart     # stop the running listener, start a background one
```

Der neue Listener läuft mit dem Python des `co`, das du eingetippt hast, egal aus welcher Installation der alte lief (eine eigene venv bleibt, wie sie ist, und wird einfach nicht mehr benutzt). Dieses `co` braucht also das WhatsApp-Extra. Ohne das Extra endet `--restart` mit Exit-Code 3 und dem Installationsbefehl und lässt den alten Listener laufen, statt ihn zu beenden und nichts zu starten (#3001).

## Eine neue Person: Nummer prüfen, Namen speichern, dann senden

Mit der Handynummer eines neuen Kunden kann ein Agent herausfinden, ob sie WhatsApp hat und wem sie gehört, und sie unter einem Namen speichern, bevor die Person irgendetwas bekommt (#2964).

```bash
co whatsapp lookup +61412345678                     # or: 0412345678 --country AU
{"phone": "+61412345678", "on_whatsapp": true, "jid": "61412345678@s.whatsapp.net",
 "name": "Alex E.", "business": "", "about": "Building things", "has_photo": true, "saved_as": ""}

co whatsapp contacts add 61412345678@s.whatsapp.net --name "Alex Example" --note "Acme, new client"
co whatsapp send "Alex Example" "Hi Alex, it's the Acme team"
```

**`lookup PHONE...`** gibt pro Nummer eine JSON-Zeile aus. Es fragt die Server von WhatsApp mit denselben Abfragen, die auch der Kontaktabgleich eines Telefons macht, und sendet der Person nichts. Du kannst es also gefahrlos ohne Aufsicht laufen lassen. Wie `send` geht es über den Listener und startet einen, wenn keiner läuft.

- `on_whatsapp: false` ist eine Antwort, kein Fehler: Die Zeile sagt es, und der Befehl endet mit Exit-Code **4**, wenn eine der Nummern kein Konto hat. Exit-Code 2 heißt, dass eine Nummer keine Nummer ist, 1, dass ein Listener nicht geantwortet hat.
- `name` kommt aus den synchronisierten Kontakten dieses Geräts und ist leer, wenn jemand dieser Nummer noch nie geschrieben hat. `business` ist ein verifizierter Unternehmensname, `about` der Info-Text des Profils, `has_photo` sagt, ob dieses Konto ein Profilfoto sehen kann (ein durch Datenschutzeinstellungen verborgenes Foto erscheint als false).
- Nummern tragen ihre Ländervorwahl (`+61412345678`, `0061…`). Eine Nummer mit führender 0 wird abgelehnt, außer `--country AU` sagt, wie sie zu lesen ist. `0412345678` unverändert gesendet meint nämlich ein anderes Konto oder keines, und das sähe genauso aus wie „nicht auf WhatsApp“. `--country` folgt den Wählregeln des jeweiligen Landes (Italien behält seine 0). Nur dieser Teil braucht das Extra `whatsapp`. Ohne das Extra sagt `--country`, wie du es installierst, und Nummern mit Ländervorwahl funktionieren, wie sie sind.

**`contacts add WHO --name NAME [--note TEXT]`** speichert einen Namen lokal in `~/.co/inbox/whatsapp/contacts.json`. WHO ist die von `lookup` ausgegebene `jid` oder eine Telefonnummer. `contacts ls` listet sie auf (JID, Name, Notiz), und `contacts rm NAME|JID|NUMBER` vergisst einen Eintrag. Ein Name steht für eine Person, deshalb wird ein schon vergebener Name abgelehnt.

Den gespeicherten Namen zeigen `chats`, `ls` und `log` für diese Person, und der Listener schreibt ihn bei neuen Nachrichten als `sender_name`. Er gilt auch, wenn sie aus einer Gruppe schreibt, die sie mit einer LID anspricht, die keine Ziffer mit ihrer Nummer gemeinsam hat: Die LID-Zuordnung der Sitzung verbindet beide. `log --sender "Alex Example"` findet sie darüber.

**`send` nimmt einen gespeicherten Namen oder eine Telefonnummer** genauso wie eine Chat-ID. Eine Telefonnummer oder ein Kontakt, der mit Nummer statt mit JID gespeichert ist, wird zuerst geprüft: Der Listener fragt WhatsApp nach dem Konto und sendet an die JID, die WhatsApp nennt, oder er lehnt mit `+61498765432 is not on WhatsApp, so nothing was sent` ab und endet mit Exit-Code 1. `sent.jsonl` hält die JID fest.

## Einen Chat nachlesen, mit deiner eigenen Seite

`co whatsapp log --chat <id> --since 2d` gibt die Nachrichten dieses Chats aus den letzten zwei Tagen aus, die älteste zuerst. Darunter ist auch, was dieses Konto gesagt hat: Antworten, die `co` gesendet hat (aus `sent.jsonl`), und was der Besitzer am Telefon getippt hat (aus `own.jsonl`), jeweils mit `"from_me": true` markiert und einmal aufgeführt. Ein fehlgeschlagener Sendeversuch erscheint nicht. `--sender` grenzt auf die Nachrichten einer anderen Person ein und lässt unsere deshalb weg (#3001).

## Fotos und Dateien senden

```bash
co whatsapp send 447700900123@s.whatsapp.net --image ./shortlist.png "Tonight's three options"
co whatsapp send 447700900123@s.whatsapp.net --file ./itinerary.pdf
co whatsapp send 120363…@g.us --image ./map.png --reply-to 3EB0C127D8F1A2B4E5F6
co whatsapp reply 3EB0C127D8F1A2B4E5F6 --image ./map.png "Here it is"
```

Eine Bewertungskarte, ein Kartenausschnitt oder ein fertig gestalteter Reiseplan wurde früher zu einer Textwand plattgedrückt, und Text voller Daten ist genau das, was Leute in einem Gruppenchat überspringen (#1856).

- `--image PATH` sendet ein Foto: JPEG, PNG oder WebP, bis 16 MB, direkt im Chat angezeigt. Jeder andere Typ und jedes größere Bild geht mit `--file`.
- `--file PATH` sendet eine beliebige Datei bis 100 MB als Dokument, mit Dateiname und Typ, damit das Telefon anbietet, sie zu öffnen.
- Der Text ist die Bildunterschrift. Er ist optional und wird wie bei jedem Senden als Markdown gelesen, außer mit `--plain`. Lässt du ihn bei `--image` oder `--file` weg, gibt es keine Bildunterschrift: stdin wird nicht gelesen, ein Skript kann also nicht hängen bleiben, weil es darauf wartet.
- `reply MESSAGE_ID --image PATH` / `--file PATH` beantwortet eine empfangene Nachricht mit einem Anhang, im selben Chat und mit Zitat, so wie ein Agent auf Text antwortet.
- `--reply-to` zitiert eine Nachricht, wie bei Text. `react` und `delete` funktionieren mit der ausgegebenen ID. `edit` ändert nur Text und gilt hier deshalb nicht.
- Es läuft über dasselbe `outbox/` wie Text und startet wie Text einen Listener, wenn keiner läuft. Die Anfrage enthält den absoluten Pfad der Datei, und der Listener liest sie von dort. Die Datei muss nur dort bleiben, bis die ID ausgegeben ist.
- Der sendende Listener kann eine ältere Installation sein als das `co`, das du eingetippt hast (eigene venv, vor Wochen gestartet). Einer aus der Zeit vor den Bildern las die Anfrage als Text und antwortete nur `'text'` (#3001). Jetzt prüft `send` zuerst die Version des laufenden Listeners. Ist sie zu alt, endet es mit Exit-Code 1 und nennt sie und `co whatsapp listen --restart`. Eingereiht wird nichts.
- Vor dem Einreihen wird geprüft: Eine fehlende oder leere Datei, beide Optionen zugleich, ein Bild, das WhatsApp nicht direkt anzeigt, oder eine Datei über der Grenze endet mit Exit-Code 1 und einem Satz, der die Lösung nennt. Gesendet wird nichts.
- `sent.jsonl` hält die Bildunterschrift als `text` und den Anhang als `media: {kind, path, size}` fest. `log` zeigt also, was rausging.

`co feishu send`, `co lark send`, `co discord send` und `co slack send` kennen dieselben beiden Optionen und lehnen sie ab, ohne etwas zu senden. Umgesetzt hat sie bisher nur WhatsApp.

## Die Protokollversion

Das Extra legt `neonize` genau fest, nicht mit `>=`. Das Wheel enthält einen kompilierten Stand der Umsetzung des WhatsApp-Protokolls von whatsmeow. Eine neue Version ist also eine Protokolländerung und soll eine bewusste Entscheidung sein.

Die Kehrseite: Der Stand veraltet, und wenn WhatsApp etwas ändert, versagt ein alter auf Arten, die ihren Grund nicht nennen. `check` liest das Datum des Stands aus der gemeinsamen Bibliothek und meldet es, sobald er mehr als sechs Monate alt ist.

Er kann auch schneller veralten. Im November 2026 begann WhatsApp, neonize 0.4.3 beim Verbinden abzulehnen, `Client outdated (405)`. Festgelegt ist deshalb jetzt 0.10.0. Ein so abgelehnter Listener endet mit `WhatsApp rejected this client as outdated (405)`, dem Upgrade-Befehl und Exit-Code 3, statt eine Verbindung zu wiederholen, die nicht gelingen kann. `check` nennt ein installiertes neonize, das älter ist als die festgelegte Version. Das hat zum Beispiel ein Listener in seiner eigenen venv nach einem Upgrade von co. Die Sitzungsdatei bleibt gültig: Ein Listener mit 0.10.0 öffnet eine unter 0.4.3 verknüpfte Sitzung, ohne dass du noch einmal einen QR-Code scannst.

## Umgebung

| Variable | Standard | Was sie macht |
| --- | --- | --- |
| `WHATSAPP_SESSION` | `~/.co/inbox/whatsapp/session.db` | Wo das verknüpfte Gerät gespeichert ist |
| `CO_INBOX_HOME` | `~/.co/inbox` | Verschiebt das ganze Stammverzeichnis des Posteingangs, mit allen Providern darin |

## Vorschauversion (1.9.9a12)

Diese Funktionen gibt es nur in der Vorschauversion, geprüft mit **1.9.9a12**. Die stabile Version 1.9.8.post1 enthält sie nicht. Installiere die Vorschauversion zum Ausprobieren in einer separaten Python-Umgebung:

```bash
pip install --pre 'connectonion[whatsapp]'
co --version
```

### An eine Gruppe über ihren Namen senden

`co whatsapp group ls` fragt WhatsApp über den Listener, in welchen Gruppen dieses Konto ist, und gibt von jeder Chat-ID, Mitgliederzahl und Namen aus. In einer Gruppe, die nicht aufgelistet ist, ist das Konto nicht, und es kann dort nicht senden: Das Konto sendet als verknüpftes Gerät und muss deshalb Mitglied sein.

```bash
co whatsapp group ls --search acme
co whatsapp group ls --json
co whatsapp send "Acme onboarding" "Files attached below"
```

`send` versucht es zuerst mit einem gespeicherten Kontakt, einer Chat-ID und einer Telefonnummer, dann mit einem Gruppennamen. Ein genauer Name gewinnt, Groß- und Kleinschreibung egal. Sonst zählt die eine Gruppe, deren Name den Text enthält. Passen mehrere Gruppen, wird nichts gesendet, und die Kandidaten werden aufgelistet, weil sich eine Nachricht an die falsche Gruppe nicht zurücknehmen lässt. Nimm dann die Chat-ID.

### Jemanden in einer Gruppe erwähnen

Mit `--mention` benachrichtigt WhatsApp eine Person, genau wie wenn du auf dem Telefon nach `@` ihren Namen antippst. Gib eine Telefonnummer mit Ländervorwahl, eine Chat-ID oder den Namen eines gespeicherten Kontakts an, einmal pro Person:

```bash
co whatsapp send "Acme onboarding" "Can you check the invoice?" --mention 61411111111
co whatsapp reply 3EB0C4A1 "Done" --mention Priya --mention 61422222222
```

WhatsApp benachrichtigt nur, wer in den Erwähnungen der Nachricht steht. Eine Telefonnummer, die du im Text als `@61411111111` tippst, wird für dich eingetragen, ein dort getippter gespeicherter Name oder eine LID aber nicht. `--mention` trägt alle drei ein. Für alle, die im Text noch nicht vorkommen, wird vorne `@<number>` ergänzt, damit die anderen in der Gruppe sehen, für wen die Nachricht ist. Eine Erwähnung geht mit Text, noch nicht mit einem Bild oder einer Datei, und eine Nummer und eine LID lassen sich nicht in derselben Nachricht erwähnen. Andere Posteingänge lehnen `--mention` ab und senden nichts. Der Listener muss 1.9.9a1 oder neuer sein. Ein älterer wird abgelehnt, bevor etwas gesendet wird.

### Sprachnachrichten als Text

Eine Sprachnachricht kommt als `kind: "audio"` ohne Worte an, ein Agent hat also nichts zu beantworten. Startest du den Listener mit `--transcribe`, wird jede Sprachnachricht bei der Ankunft in Text umgewandelt: Das Transkript steht in `text`, mit `transcribed: true`, bevor die Nachricht eingereiht wird. Wer sie abholt, liest sie also wie getippten Text. Standardmäßig ist das aus, weil jede Sprachnachricht ein Modell aufruft und Guthaben kostet. Schlägt die Transkription fehl, bleibt der Eintrag, wie er war, mit `media.transcript_error`, und die `.ogg`-Datei ist weiter da. Die Option bleibt bei `listen --restart` und bei automatischen Upgrades erhalten.

```bash
co whatsapp listen --transcribe
```

### Große Dateien herunterladen

**Große Dateien.** Der Listener holt bei der Ankunft nichts über 64 MB, damit ein Posteingang nicht die Festplatte füllt, auf der er liegt. Ein solcher Eintrag sagt `{"media":{"skipped":"too large to fetch on arrival","size":…,"next":"co whatsapp download <id>"}}` und behält seine Schlüssel. `co whatsapp download` streamt auf die Festplatte, statt die Datei im Arbeitsspeicher zu halten. So lässt sich ein Dokument bis zur WhatsApp-Obergrenze von 2 GB holen (so verschickt man unkomprimierte Videos). `--max-size 500M` setzt eine niedrigere Grenze. Dateien über 100 MB melden alle 100 MB den Fortschritt, und wenn eine Prüfung fehlschlägt, bleibt keine unvollständige Datei zurück (#3079).

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./video --max-size 2G
```

### Nachrichten ohne Antwort verarbeiten

In der Vorschauversion 1.9.9a12 gibt dieser Befehl die Ausgabe im Terminal aus, ohne im Chat zu antworten. In der stabilen Version sendet `consume` die Ausgabe immer als Antwort.

```bash
co whatsapp consume --once --no-reply -- cat
```

## Mit einem KI-Agenten arbeiten

Lass den Agenten eine Antwort entwerfen. Prüfe den Chat und den Text, bevor du den Versand erlaubst.

- [AI × WhatsApp](/guides/ai-agent-whatsapp)
- [Codex × WhatsApp](/guides/codex-whatsapp)
- [Hermes Agent × WhatsApp](/guides/hermes-agent-whatsapp)
- [OpenCode × WhatsApp](/guides/opencode-whatsapp)
