---
title: "Discord-CLI: Kanäle lesen und Server verwalten (co discord) | ConnectOnion"
description: "Eine experimentelle Discord-CLI für einen Bot, der dir gehört: Kanäle lesen, Nachrichten posten, Rollen und Mitglieder verwalten. Änderungen am Server zeigen zuerst eine Vorschau."
heading: "Discord-CLI (`co discord`)"
source: "f54074982278"
anchors: ["read-messages-already-on-this-computer","preview-a-history-import","connect-a-server","preview-apply-and-verify","inbox","bot-inbox-setup","as-your-own-account-experimental","what-a-message-looks-like","sending","when-the-connection-drops","upgrades-reach-the-listener"]
---

**Experimentell.** Nimm für die Serververwaltung einen Bot. Ein verknüpftes persönliches Konto ändert nur die Identität des Posteingangs. `co discord bot` prüft die Identität für die Verwaltung, `co discord check` den Posteingang.

## Nachrichten lesen, die schon auf diesem Computer liegen

```bash
co discord inbox --dm --since 7d --json
co discord search "agenda" --dm -n 10
co discord read 345 --json
co discord chats
co discord inbox --chat 234 --sender Ellis
```

Diese Abfragen lesen lokal empfangene Nachrichten, auch schon bearbeitete. Sie lassen die Warteschlange unverändert und starten nie einen Listener. Nimm die Nachrichten- und Kanal-IDs aus deinen Ergebnissen. Listen zeigen die neuesten Zeitstempel zuerst. Im lokalen Speicher können auch Einträge aus früheren Verbindungen auf diesem Computer liegen.

`--dm` schließt nur bestätigte persönliche Direktnachrichten zwischen zwei Personen ein. Gruppen-DMs, Serverkanäle, DMs mit Bots und alte Nachrichten unbekannter Art bleiben draußen. War der Listener zwischendurch aus, entsteht eine Lücke. Ältere Nachrichten, auch deine eigenen gesendeten, findest du in der Discord-App. Ein leeres lokales Ergebnis sagt nichts über Nachrichten außerhalb des Logs. Die aktuelle Verbindung prüfst du mit `co discord check`.

Der mitgelieferte Skill **co-discord** leitet Codex und Claude Code an. Mit `co skills link --only co-discord` verlinkst du nur ihn, mit `co skills link` alle mitgelieferten Skills. Beide Quellen prüfst du mit `co skills discover --no-save`.

## Vorschau auf einen Import des Verlaufs

Discord [verbietet automatisierte persönliche Konten](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots) und kann ein solches schließen. Ohne dieses Risiko prüfst du Lücken in der Discord-App. Die folgenden Befehle sind Vorschauen ohne Netzzugriff.

```bash
co discord backfill --limit 20
co discord backfill --chat 234 --before 345 --limit 20
```

Mit `--yes` nimmt der Befehl über das verknüpfte persönliche Konto Kontakt zu Discord auf und speichert Klartext auf diesem Computer. Standardmäßig liest er die letzten 50 Einträge einer aktuellen Direktnachricht zwischen zwei Personen. Mit `--chats` wählst du bis zu zehn Unterhaltungen, mit `--chat` eine DM-Kanal-ID. Jeder Durchgang liest bis zu `--limit` Einträge (1–1000), beide Seiten und auch Einträge ohne lesbaren Text. Mit der zurückgegebenen Chat-ID und der before-ID gehst du weiter zurück. Eine volle Seite kann schon die letzte sein. Eine Ablehnung oder ein Ratenlimit stoppt den Import, ohne dass er es von selbst wiederholt.

```bash
co discord inbox --dm --include-sent
co discord search "agenda" --dm --include-sent --json
```

Das Archiv enthält den Nachrichtentext und Platzhalter für Anhänge. Bots, Webhooks und leere Ereignisse werden übersprungen. Es lädt keine Anhänge herunter und aktualisiert alten Text nach Bearbeitungen nicht. Ein wiederholter Import überspringt gleiche IDs, lässt aktuelle Einträge in der Warteschlange in Ruhe und sendet keine Lesebestätigungen. Der Verlauf bleibt nach dem Trennen des Kontos auf der Festplatte. Der Listener verarbeitet weiterhin nur, was live ankommt.

## Einen Server verbinden

1. Erstelle im [Discord Developer Portal](https://discord.com/developers/applications) einen Bot.
2. Führ `co discord setup` aus, um das Ziel zu prüfen. Führ dann `co discord setup --yes` aus und füg das Bot-Token in die verdeckte Eingabe ein. Nach der Prüfung ersetzt es `DISCORD_BOT_TOKEN` in der ausgewählten env-Datei (normalerweise `~/.co/keys.env`). Ein Wert aus der Shell, der sie überschreibt, muss vorher entfernt werden.
3. Öffne den Installationslink aus setup oder `co discord bot`, wähl den Server und vergib in den Servereinstellungen die Rechte, die du brauchst. Der Link verlangt keine zusätzlichen Rechte. Für Rollenänderungen muss die Rolle des Bots über den Rollen stehen, die er verwaltet. Mitglieder aufzulisten erfordert den Server Members Intent.
4. Führ `co discord server list` aus. Setz in den Beispielen unten die IDs aus deinen Ergebnissen ein. Die Serverbefehle funktionieren ohne den Listener des Posteingangs.

| Ziel | Hier anfangen |
| --- | --- |
| Server, Audit-Log, Events, aktive Threads oder Emojis ansehen | `co discord server --help` |
| Kanäle und Kategorien verwalten, Verlauf lesen, Nachrichten anpinnen oder senden | `co discord channel --help` |
| Rollen erstellen, bearbeiten oder löschen | `co discord role --help` |
| Rollen zuweisen, Nicknames und Timeouts setzen, kicken, bannen oder entbannen | `co discord member --help` |
| Einladungen auflisten, erstellen oder widerrufen | `co discord invite --help` |

## Vorschau, anwenden, prüfen

Jede Verwaltungsänderung des Bots zeigt ohne Netzzugriff eine Vorschau, außer du hängst `--yes` an. Eine Vorschau prüft nur die lokalen Argumente. Den Zugriff prüft Discord erst beim Anwenden. Sieh dir die Ziel-ID an, bevor du bestätigst. **`send` und `reply` im Posteingang senden sofort.**

```bash
co discord server list
co discord channel list 123
co discord channel create 123 notes --reason "Weekly meeting notes"
co discord channel create 123 notes --reason "Weekly meeting notes" --yes
co discord channel list 123 --json
```

```bash
co discord member list 123 --limit 50
co discord role list 123
co discord member grant 123 345 456
co discord member show 123 345
co discord member timeout 123 345 10
co discord member timeout 123 345 0
co discord invite create 234 --uses 1 --hours 24
```

Eine Rolle mit `--permissions` zu bearbeiten ersetzt das vollständige dezimale Bitfeld der Rechte. Grant und revoke ändern jeweils eine Mitgliedschaft. Ein Timeout von null Minuten hebt ihn auf. Wird ein Benutzer gebannt, bleibt sein Nachrichtenverlauf erhalten. Behandle Einladungscodes als privat.

```bash
co discord channel history 234 --limit 20
co discord channel send 234 "New release"
co discord edit 345 "Updated release" --channel 234
co discord react 345 "👍" --channel 234
co discord react 345 "👍" --channel 234 --remove
co discord channel pin 234 345
co discord delete 345 --channel 234
```

Nimm `--channel` mit einer Nachrichten-ID aus dem Live-Verlauf. Ohne die Option sucht die CLI den Kanal in den lokalen Logs des Posteingangs. Nur wer eine Nachricht geschrieben hat, kann sie bearbeiten. Eine fremde Nachricht zu löschen erfordert das Recht Manage Messages. Kanalverläufe und Serverlisten geben eine einzelne Seite zurück. Den Cursor findest du in der Hilfe des Befehls.

Alle Verwaltungsbefehle verstehen `--json`, mit einem einzigen Ergebnis auf stdout und Hinweisen auf stderr. Exit-Code 0 schließt Vorschauen ein. Exit-Code 1 heißt, dass eine Anfrage oder das Speichern fehlgeschlagen ist, 2 ungültige Eingabe und 3, dass das Bot-Token fehlt. Bei einem Timeout sieh auf dem Server nach, bevor du eine Änderung wiederholst. Bei HTTP 429 wartest du die angegebene Zeit ab. Die CLI wiederholt eine Verwaltungsänderung nie von selbst.

## Posteingang

Mach aus einem Discord-Bot, der dir gehört, oder (experimentell und gegen die Nutzungsbedingungen von Discord) aus deinem eigenen Konto ein Verzeichnis voller Dateien. Jede Nachricht, die der Bot sehen kann, wird zu einer Zeile in einem Log und einer Datei in einer Warteschlange. Antworten kann alles, was eine Datei lesen kann. Es sind dieselben Verben wie bei [`co feishu`](feishu.md), nur für eine andere Plattform.

```bash
co discord check                        # token, listener, connection, unread count
co discord listen                       # hold the Gateway connection; every message → ~/.co/inbox/discord/
co discord receive                      # block for the next message, take it, print one JSON line
echo "on it" | co discord reply 123456789012345678   # a reply to that message, in its channel
co discord send 234567890123456789 "deployment finished"
co discord done 123456789012345678      # took it, decided not to answer
co discord consume -- claude -p         # one command per message, stdout is the reply
co discord ls                           # what is waiting
co discord chats                        # which channels have spoken
co discord log -f                        # everything, as it arrives
```

Der Listener wählt sich nach außen in das Gateway von Discord ein. Du musst also keinen öffentlichen Endpunkt öffnen, und Zugangsdaten von OpenOnion sind nicht beteiligt.

### Posteingang für den Bot einrichten

1. Leg unter [https://discord.com/developers/applications](https://discord.com/developers/applications) eine Anwendung an und füg ihr auf der Seite **Bot** einen Bot hinzu.
2. Schalte auf derselben Seite unter **Privileged Gateway Intents** den **Message Content Intent** ein. Ohne ihn schließt Discord die Verbindung mit Code 4014, und `co discord listen` hält an und sagt das.
3. Lade den Bot auf deinen Server ein (OAuth2 → URL Generator, Scope `bot`), mit den Rechten View Channels, Read Message History und Send Messages.
4. Leg das Token in deine globale Datei für Zugangsdaten:

   ```dotenv
   # ~/.co/keys.env
   DISCORD_BOT_TOKEN=...
   ```

Das Token liest nur der lokale Prozess. Es wird nie an OpenOnion gesendet, nie in den Posteingang geschrieben und taucht in keiner Fehlermeldung auf. `co status` und `co keys` zeigen, ob es gefunden wurde, und verbergen seinen Wert.

## Mit deinem eigenen Konto (experimentell)

> **Warnung.** Damit wird ein normales Benutzerkonto automatisiert (ein „Self-Bot“). Die Nutzungsbedingungen von Discord verbieten das ([Support-Artikel 115002192352](https://support.discord.com/hc/articles/115002192352)), und Discord kann das Konto dafür einschränken oder schließen. **Verknüpf zuerst ein Wegwerfkonto** und lass es ein bis zwei Wochen laufen, bevor du das verknüpfst, an dem dir etwas liegt.

```bash
co discord link --yes                 # shows a QR; scan it with the Discord phone app
co discord link --token --yes         # or paste a token (hidden input, or piped on stdin)
co discord check                      # says "acting as your own Discord account @you"
co discord listen                     # DMs and group DMs → ~/.co/inbox/discord/
co discord reply 123456789012345678 "yes, after lunch"
```

`link` gibt die Warnung oben aus und braucht `--yes` oder ein `y` auf die Rückfrage. Der QR-Code ist der von Discord selbst, „Mit QR-Code einloggen“: Das Telefon zeigt, welches Konto sich gleich anmeldet, du bestätigst dort, und co bekommt ein Token für eine neue Sitzung, die nur co nutzt. Verlangt Discord ein Captcha, sagt co das und verknüpft nichts. Nimm dann `--token`. Du kannst auch `DISCORD_USER_TOKEN=...` in `~/.co/keys.env` eintragen. Nimm ein Token, das kein anderer Client nutzt: Teilen sich zwei Clients eine Sitzung, fallen Konten genau dadurch auf.

Das Token liegt in `~/.co/inbox/discord/user-session.json` und ist nur für dich lesbar (Modus 0600). Es gibt vollen Zugriff auf das Konto. Um die Verknüpfung zu lösen, löschst du die Datei. Solange sie existiert, laufen Aktionen im Posteingang über das verknüpfte Konto. Serververwaltung, `channel send`, `edit`, `delete` und `react` nutzen immer den Bot.

Was es tut und was nicht:

- **Empfängt** Direktnachrichten und Gruppen-DMs. Nachrichten auf Servern werden ignoriert, außer die Kanal-ID steht in `DISCORD_USER_CHANNELS=<id>,<id>` in `~/.co/keys.env`. Die eigenen Nachrichten des Kontos kommen nie in die Warteschlange.
- **Antwortet und sendet** nur in DMs und Gruppen-DMs, die das Konto schon hat (der Listener lernt sie), und in freigegebenen Kanälen. Vor jeder Nachricht zeigt es „schreibt …“ und wartet einen Moment, der mit der Länge wächst.
- **Begrenzt** das Senden auf 3 Nachrichten pro Minute und Kanal und 10 pro Minute insgesamt. Was darüber liegt, wird abgelehnt und nicht eingereiht.
- **Verweigert**, eine neue DM zu öffnen, eine Freundschaftsanfrage zu senden, einem Server beizutreten oder in einem anderen Kanal zu posten. Für genau diese Aktionen werden Konten geschlossen.
- **Hört endgültig auf**, wenn Discord Einspruch erhebt: ein 401, eine Antwort wie "account disabled" oder "verify your account", ein Captcha oder ein Gateway-Abbruch mit 4004. co stoppt den Listener, schreibt den Grund in `user-stopped.json` und meldet sich nicht von selbst wieder an. Bring das Konto in der offiziellen App in Ordnung und führ dann `co discord link --yes` noch einmal aus.
- Gibt sich dem Gateway gegenüber als Webclient aus (Chrome, unsichtbar). Der Client-Build, den es nennt, ist eine Konstante in `connectonion/inbox/discord_user.py` und veraltet, sobald Discord neue Builds ausliefert.

## So sieht eine Nachricht aus

```json
{"id":"123456789012345678","chat":"234567890123456789","thread":null,
 "sender":"456789012345678901","sender_name":"Ellis","text":"@OpsBot check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-05T05:00:00.000000+00:00"}
```

- **`id`** ist die Nachrichten-ID von Discord, plattformweit eindeutig.
- **`chat`** ist die Kanal-ID. Ein Thread ist in Discord ein eigener Kanal. Eine Nachricht in einem Thread hat deshalb die ID des Threads als `chat`, und eine Antwort dorthin landet im Thread.
- **`mentioned`** ist bei einer Direktnachricht true, und auf einem Server, wenn die Nachricht den Bot erwähnt oder auf eine seiner Nachrichten antwortet. Erwähnungen von Rollen und `@everyone` zählen nicht.
- **`kind`** ist `text` oder `image` / `audio` / `video` / `document` für einen Anhang ohne Text. Der Text ist dann `[image]` und so weiter. Die Datei wird noch nicht heruntergeladen.
- Nachrichten von Bots (auch von diesem) und Webhooks werden nie geschrieben.

## Senden

Eine Antwort verweist auf die Nachricht, die sie beantwortet, und benachrichtigt niemanden: nicht die Person, der du antwortest, keine Rolle und nicht `@everyone`, egal was im Text steht. Discord begrenzt eine Nachricht auf 2000 Zeichen. Eine längere wird abgelehnt, bevor etwas gesendet wird. Ein Ratenlimit (HTTP 429) wird abgewartet und dann wiederholt, ein zweites wird gemeldet.

Eine Antwort trägt eine Nonce, die aus Nachricht und Text abgeleitet ist. Wird eine Antwort nach einem Timeout wiederholt, liefert sie die Nachricht zurück, die Discord schon gepostet hat, statt sie doppelt zu posten. `co discord reply --again` ist ein bewusster zweiter Beitrag und bekommt eine neue.

## Wenn die Verbindung abbricht

Der Listener sendet Heartbeats in dem Abstand, den Discord vorgibt. Bleibt einer unbestätigt, schließt er den Socket selbst, statt auf eine Verbindung zu warten, die nichts mehr liefert. Dann verbindet er sich neu und **setzt** die Sitzung **fort**, und Discord spielt das Verpasste nach. Eine nachgespielte Nachricht, die der Posteingang schon hat, wird als Duplikat protokolliert und nicht noch einmal eingereiht. Der Sitzungszustand liegt im Arbeitsspeicher. Ein vollständiger Neustart des Listeners meldet sich also frisch an, und was in der Zwischenzeit ankam, wird nicht nachgespielt.

Manche Abbrüche behebt keine neue Verbindung. Sie beenden `listen` mit Exit-Code 3 und sagen, was zu tun ist: 4004 (das Token wurde abgelehnt), 4014 (der Message Content Intent ist aus) und die Fehler zu Sharding und Intents 4010–4013.

## Upgrades erreichen den Listener

Ein laufender Listener behält den Code, mit dem er gestartet ist. Nach einem Upgrade startet er sich deshalb an Ort und Stelle neu, sobald gerade nichts gesendet wird, und `check` nennt beide Versionen, solange sie sich unterscheiden. Ein Listener aus der Zeit vor der Versionserfassung kann das nicht. Ihn ersetzt du mit einem Befehl:

```bash
co discord listen --restart     # stop the running listener, start a background one on the installed code
```

Die Einzelheiten sind bei jedem Provider gleich, siehe [WhatsApp: Upgrades erreichen den Listener](whatsapp.md#upgrades-reach-the-listener).

Soll dein eigener Agent antworten, trägst du den Kanal in `~/.co/host.yaml` unter `listen:` als `discord` ein und führst `co ai` aus, genau wie bei Feishu.
