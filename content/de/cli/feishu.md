---
title: "Feishu-CLI und Lark-CLI für Bots (co feishu, co lark) | ConnectOnion"
description: "Eine CLI für Feishu und Lark: Bot per QR-Code erstellen, Nachrichten als JSON empfangen und im Terminal antworten. Funktioniert mit Claude Code und Codex."
heading: "Feishu- und Lark-CLI (`co feishu`, `co lark`)"
source: "7b02e36352f7"
anchors: ["setup","the-directory","the-verbs","sending-to-a-person-or-a-group-by-name","changing-a-message-after-it-has-gone-out","markdown-not-plain-text","your-own-agent-no-flags","any-other-agent-two-lines","what-the-tool-does-for-you","the-free-edition39s-api-quota","lark","keeping-it-running","upgrades-reach-the-listener","what-it-does-not-do","integration-acceptance","recovering-a-disconnected-listener"]
---

Mach aus einem Feishu-Bot ein Verzeichnis voller Dateien. Jede Nachricht an den Bot wird zu einer Zeile in einem Log und zu einer Datei in einer Warteschlange. Alles, was eine Datei lesen kann, kann darauf antworten. `co lark` ist dasselbe Tool für Lark (Feishu außerhalb Chinas) mit eigenen Zugangsdaten.

Der Befehl spricht Feishu direkt über die Dauerverbindung des offiziellen SDK an. Die Verbindung geht nach außen, läuft also auch auf einem Laptop hinter NAT, ohne öffentliche Adresse, ohne OpenOnion-Zugangsdaten und ohne Kosten.

## Einrichtung

```bash
co auth feishu
```

Das Feishu-SDK (`lark-oapi`) wird mit connectonion mitgeliefert, mehr musst du nicht installieren.

`co auth feishu` gibt einen QR-Code und einen Link aus. Scanne ihn mit Feishu oder Lark und stimm zu, und die Anwendung existiert: in deinem eigenen Tenant, dir gehörend, mit ihren Zugangsdaten in `~/.co/keys.env`.

**Du hast schon einen Bot?** `co auth feishu --app-id cli_…` autorisiert diesen, statt einen neuen zu erstellen. Er behält so die Gruppen, in denen er schon ist, und die Berechtigungen, die er schon hat. Das ist meistens das, was du willst, denn eine neue Anwendung ist noch in keiner Gruppe. Ist `lark-cli` installiert, listet `co auth feishu` die dort konfigurierten Anwendungs-IDs auf, damit du eine kopieren kannst. Gelesen werden nur die IDs: Das Secret daneben ist ein Verweis auf den Schlüsselbund, und es in eine Klartextdatei zu kopieren wäre ein Rückschritt (#1497). Du musst keine Entwicklerkonsole öffnen und nichts kopieren. Der Befehl beginnt bei Feishu und wechselt von selbst zu Lark, wenn dein Tenant dort liegt. Auch hier musst du also vorher nichts auswählen.

Füg den Bot dann zu einer Gruppe hinzu und erwähne ihn mit @ oder schick ihm eine Direktnachricht.

```bash
co feishu check                  # says what is missing, if anything
```

`check` endet mit Exit-Code 3 und nennt, was fehlt.

<details> <summary>Eine vorhandene Anwendung nutzen</summary>

`co auth feishu` erstellt immer eine neue Anwendung, weil Feishu keine API hat, die deine vorhandenen auflistet. Eine vorhandene konfigurierst du von Hand:

1. Aktiviere unter [https://open.feishu.cn/app](https://open.feishu.cn/app) (Lark: [https://open.larksuite.com/app](https://open.larksuite.com/app)) die Funktion **bot**.
2. Füg unter *Permissions* `im:message.group_at_msg:readonly` (Gruppennachrichten, die den Bot mit @ erwähnen), `im:message:send_as_bot` (antworten) und **`im:message.group_msg`** hinzu. Mit dem letzten kann der Listener nach einer Unterbrechung nachlesen, was er verpasst hat. Ohne diesen Scope ist gar kein Nachholen möglich. Er ist sensibel: Die Anwendung kann damit jede Nachricht in ihren Gruppen lesen. Nimm `im:message.p2p_msg:readonly` dazu, wenn Leute dem Bot direkt schreiben sollen.
3. Wähl unter *Events* **long connection** und abonniere `im.message.receive_v1`. Eine Request-URL ist nicht nötig. Jeder Nachrichtentyp darin wird zu einem Eintrag im Posteingang mit eigenem `kind`: text, post, image, file, audio, media, sticker und die übrigen. Dateien und Bilder behalten ihre Ressourcenschlüssel in `attachments`. Wenn du willst, abonniere auch die Chat-Ereignisse, die der WhatsApp-Listener aufzeichnet. Sie kommen auf demselben Weg an:
   | Lark-Ereignis | `kind` im Posteingang | an den Bot gerichtet |
   | --- | --- | --- |
   | `im.message.reaction.created_v1` | `reaction` (auf eine Nachricht, die dieser Posteingang kennt) | nein |
   | `im.message.recalled_v1` | `recall` | nein |
   | `im.chat.member.bot.added_v1` | `joined` | ja |
   | `im.chat.member.bot.deleted_v1`, `im.chat.member.user.added_v1` / `deleted_v1` / `withdrawn_v1`, `im.chat.updated_v1`, `im.chat.disbanded_v1` | `group-info` | nein |
   `im.message.reaction.deleted_v1` und `im.message.message_read_v1` werden bestätigt und verworfen. Bei jedem anderen Ereignis steht `processor not found` vom SDK im Log, und Feishu versucht es erneut. Bestell das Ereignis dann ab. Lark hat für Bots kein Ereignis für bearbeitete Nachrichten, Bearbeitungen kommen also nicht an.
4. Veröffentliche die Anwendung in deinem Tenant und schreib ihre Zugangsdaten in `~/.co/keys.env`. `co env set` lehnt diese beiden Namen standardmäßig ab, weil es bei einem von Hand getippten App-Secret nicht prüfen kann, woher es stammt. Gib deshalb die Herkunft an:

   ```bash
   co env set FEISHU_APP_ID cli_xxx --from-console
   co env set FEISHU_APP_SECRET xxx --from-console --secret
   ```

   `--secret` verschlüsselt den Wert, statt ihn offen in der Datei zu lassen. Oder schreib beide mit einem Editor:

   ```dotenv
   FEISHU_APP_ID=cli_xxx
   FEISHU_APP_SECRET=xxx
   # Lark uses its own pair
   LARK_APP_ID=cli_yyy
   LARK_APP_SECRET=yyy
   ```

</details>

## Das Verzeichnis

```text
~/.co/inbox/feishu/
├── received.jsonl   every message received, one JSON line, appended, never deleted
├── sent.jsonl       every message sent, and every send that failed
├── done.jsonl       durable completion IDs, including messages handled without replying
├── queue.lock       short kernel lock for queue mutations (never delete lock files)
├── new/             messages nobody has taken yet, one file each
│   └── 1756808267-om_9f8e
├── cur/             taken but not yet replied; back to new/ after an hour
├── bad/             files that were in new/ but are not messages (a zero-byte file from a full disk); one log line each
├── log              the tool's own log: connected, reconnecting, send failed
├── listen.lock      held by the running listener (a kernel lock)
└── listen.pid       the running listener's pid, for you
```

Eingebautes Empfangen, Abschließen und das Zurückholen liegen gebliebener Nachrichten stimmen sich über dieselbe kurze Kernel-Sperre ab. Der Aufräumlauf kann den Zeitstempel der Übernahme und das Umbenennen nicht voneinander trennen. Ein Abschluss wird in `done.jsonl` geschrieben, bevor der Eintrag aus der Warteschlange verschwindet. Eine erneute Zustellung holt also keine Nachricht zurück, bei der sich der Konsument bewusst für Schweigen entschieden hat. So wird der Abschluss festgehalten, ohne vorzugeben, eine Antwort sei gesendet worden. Sperrdateien bleiben liegen. Der Kernel gibt die Sperre frei, wenn ein Prozess endet.

Nur Dateien mit Namen nach dem Muster `<arrival>-<id>` gehören dem Tool. Alles andere, was in `new/` landet (`.DS_Store`, die Swap-Datei eines Editors, eine Notiz), bleibt unberührt und wird nie übernommen, nie aufgeräumt und nie gelöscht.

Die Datei in `new/` und die Zeile in `received.jsonl` bestehen aus denselben Bytes:

```json
{"id":"om_9f8e","chat":"oc_a1b2","thread":null,"sender":"on_7c6d",
 "sender_name":"Eric Fu","text":"@OpsAgent look at today's failed deploys",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-02T10:31:07Z"}
```

`sender_name` ist, wem diese ID gehört, und leer, wenn die Plattform keinen Namen dafür hat. Der Schlüssel bleibt `sender`, denn ein Name ist nicht eindeutig und kann sich ändern.

`quoted` enthält die Nachricht, auf die geantwortet wird, als `{"id", "sender", "text", "kind", "from_me"}`, und ist sonst `null`. `from_me` unterscheidet eine Antwort an den Bot von einer Antwort an jemand anderen in derselben Gruppe. Das sind verschiedene Ereignisse. `mentioned` liest denselben Wert.

Das unten beschriebene Verhalten zu Nachrichtenarten, Anhängen und typisierten Absendern braucht die optionale Vorabversion **1.9.3rc15**. Installiere sie nach der Veröffentlichung mit `python -m pip install --upgrade 'connectonion==1.9.3rc15'`.

`kind` sagt, was angekommen ist: `text` für alles, was sich als Wörter lesen lässt, sonst die Bezeichnung der Plattform selbst. `image`, `sticker`, `audio` und die übrigen kommen mit ihrem tatsächlichen Typ an. Feishu kann einen Platzhalter im Text behalten, etwa `[file]`. Entscheide anhand von `kind`, nicht anhand des Platzhalters, wie du damit umgehst. Ein formatierter Beitrag mit Dateien oder Bildern hat `kind: post`, ein reiner Textbeitrag ist `text`.

Nachrichten aus Feishu und Lark enthalten außerdem optional `attachments` und `sender_ids`, wenn die Plattform sie geliefert hat. Sie überstehen die Warteschlange, `receive` und `consume`, ohne dass `listen --raw` nötig ist:

```json
{
  "kind": "file",
  "attachments": [
    {
      "type": "file",
      "key": "file_v3_example",
      "name": "receipts.zip"
    }
  ],
  "sender_ids": {
    "union_id": "on_example",
    "open_id": "ou_example"
  }
}
```

`attachments` enthält die ursprünglichen Verweise auf Ressourcen, auch die separate Dateiliste und die eingebetteten Bilder in formatierten Beiträgen. Jeder Eintrag hat `type` und `key` und, sofern vorhanden, `name`. Die Typen sind `file`, `image`, `audio`, `media` und `folder`. Ein Verweis auf einen Ordner ist keine herunterladbare Datei. Wiederholte Verweise mit gleichem Typ und Schlüssel erscheinen pro Nachricht einmal. Nur diese Metadatenfelder werden herausgegeben, keine sonstigen Daten des Anbieters. Der Listener zeichnet ein ZIP als Datei auf. Er lädt dessen Inhalt nicht herunter, entpackt ihn nicht, lädt ihn nicht hoch und führt ihn nicht aus. Diese Schritte und die passende Prüfung sind Sache des Programms, das die Nachricht verarbeitet.

Auch der eingebaute Posteingang-Konsument des Hosts gibt dem Agenten bei Nachrichten, die kein Text sind oder Anhänge haben, den vereinheitlichten JSON-Datensatz mit. Reine Textnachrichten kommen wie gewohnt als Text an. So bleiben die ursprünglichen Schlüssel der Anhänge bis zur Eingabe des Agenten verfügbar, ohne `raw` offenzulegen oder die Berechtigungen des Absenders zu ändern.

`chat` ist, woher die Nachricht kam. Antworte dorthin, und die Antwort steht neben der Frage. `sender` bevorzugt weiterhin `union_id` und weicht auf `open_id` aus. Eine Antwort aus dem Verlauf kann nur eine von beiden liefern. `sender_ids` benennt die tatsächlich gelieferten IDs. Eine Anwendung mit Zuordnungen pro App kann also `sender_ids.open_id` prüfen, ohne ihre vorhandenen Schlüssel zu ändern. Eine ID aus einer anderen App darf nicht als Zuordnung derselben App behandelt werden. `mentioned` sagt, ob der Bot mit @ erwähnt wurde (in einer Direktnachricht immer true). Sonst wird nichts von Feishu behalten, außer du startest `listen --raw`. Gruppentitel und Kontaktkarten gelangen also nie versehentlich in einen Prompt.

Das Nachholen aus dem Verlauf fragt Unterhaltungen ab, die dieser Listener bereits aufgezeichnet hat, auch eine, die er sich kurz vor einem unterbrochenen ersten Schreibvorgang ins Journal gemerkt hat. Ursprüngliche Nachrichten-ID, Zeitstempel, Typ und Verweise auf Anhänge bleiben erhalten, und Duplikate werden im Posteingang auf dieselbe Weise aussortiert. Ein neuer Posteingang sucht oder importiert alte Chats nicht automatisch. Bei einem Umzug musst du die bekannten Unterhaltungen und die Grenze für das Nachholen ausdrücklich festlegen.

Um den Posteingang zu verarbeiten, brauchst du die Befehle unten nicht:

```bash
ls ~/.co/inbox/feishu/new/                # how many are waiting
tail -f ~/.co/inbox/feishu/received.jsonl # watch live
grep on_7c6d ~/.co/inbox/feishu/received.jsonl | jq -r .text
co feishu receive --no-start -t 0       # claim with a fresh visibility timestamp
co feishu done MESSAGE_ID              # finish durably without sending a reply
```

Das Standardverzeichnis folgt `$AGENT_CONFIG_PATH`, normalerweise `~/.co`. Ein zweiter Satz Anwendungen bekommt sein eigenes Stammverzeichnis: `CO_INBOX_HOME=~/.co/inbox-ops co feishu listen`. Die Variable verschiebt das ganze Stammverzeichnis, nicht nur einen Kanal. Einen zu verschieben und die anderen stehen zu lassen, ergab immer nur einen halb konfigurierten Rechner.

## Die Verben

```bash
co feishu listen                 # hold the connection, write the directory; Ctrl-C stops
co feishu receive                # block until a message arrives, take it, print it as one JSON line
co feishu receive -t 300         # give up after 5 minutes (exit 124, like timeout(1)); -t 0 looks once
co feishu send oc_a1b2 "all green"
echo "all green" | co feishu send oc_a1b2          # text from stdin, like mail
co feishu reply om_9f8e "fixed"                     # back to the chat and thread that message came from
co feishu done om_9f8e           # took it, decided not to answer; do not bring it back
co whatsapp edit om_9f8e "the corrected text"   # replace a message this account sent
co whatsapp delete om_9f8e       # delete a message for everyone
co feishu check                  # credentials, connectivity, listener, unread; exit 3 on a problem
co feishu ls                     # unread: id, chat, sender, text
co feishu log -f                 # the tool's log, following
co feishu listen --raw           # also keep Feishu's own payload on each received.jsonl line
co feishu receive --no-start     # wait for a message but never start a listener (a cron job, a test)
co feishu consume -- ./answer.sh   # the loop: receive, run the command, reply with its stdout
```

`receive` nimmt eine Nachricht, die schon in der Warteschlange liegt, ohne dafür einen Listener zu brauchen. Ist die Warteschlange leer, startet es ein `listen` im Hintergrund, falls keines läuft. Du musst dir also keinen Daemon merken. Beendet sich dieser Listener sofort (kein SDK, von der Plattform abgelehnte Zugangsdaten), geben `receive` und `consume` den Grund aus dem Log aus und enden mit dem Exit-Code des Listeners: 3, wenn ein Mensch etwas tun muss, sonst 1. Stirbt ein Listener später, während `receive` wartet, wird das innerhalb einer Sekunde bemerkt und nicht erst am Ende der Wartezeit. `listen` im Vordergrund ist dazu da, ihm bei der Arbeit zuzusehen, und für einen Dienstmanager. Pro Verzeichnis gibt es einen Listener. Ein zweites `listen` im selben Verzeichnis sagt `already listening (pid N)` und endet mit Exit-Code 1.

Die Exit-Codes sind bei jedem Verb gleich:

| Exit-Code | Bedeutung | Was du tun kannst |
| --- | --- | --- |
| 0 | fertig |  |
| 1 | die Plattform oder der Listener hat abgelehnt, die Begründung steht im Original auf stderr | lies sie, `log` hat dieselbe Zeile |
| 2 | falsche Verwendung: unbekanntes Flag, nichts zu senden | `co feishu <verb> --help` |
| 3 | nicht konfiguriert: Zugangsdaten, SDK oder die Bot-Funktion fehlen | `check` nennt, was fehlt |
| 124 | `receive -t N` hat in N Sekunden nichts gesehen | wie bei `timeout(1)` |

`listen` gibt nie einen Traceback aus. Lehnt Feishu die Zugangsdaten ab, schreibt es eine Zeile (`Feishu refused the credentials: 10003 invalid param`), verweist auf `log`, gibt die Sperre frei und endet mit Exit-Code 1, ohne die Dauerverbindung aufzubauen. Ein Paar, das Feishu gerade abgelehnt hat, kann sich nicht verbinden, und die Wiederholungen des SDK würden die Ablehnung sonst alle zwei Minuten hinter Zeilen mit `connect failed` verstecken.

`reply ID` braucht nur die ID: Chat und Thread werden aus `received.jsonl` gelesen. Dieselbe Nachricht zweimal zu beantworten lehnt es ab, außer du gibst `--again` an. Eine Schleife, die noch einmal läuft, kann also nicht doppelt antworten. Eine übernommene Nachricht, die weder beantwortet noch mit `done` abgeschlossen wurde, kommt nach einer Stunde zurück in `new/`, weil dann anzunehmen ist, dass ihr Konsument gestorben ist. Mit `done` sagt ein Konsument, dass er sich für Schweigen entschieden hat. `done` lehnt eine ID ab, die dieser Posteingang nie bekommen hat (Exit-Code 1, `Next: co feishu ls`). Sonst würde die ID als erledigt gelten, und die echte Nachricht mit dieser ID würde am Tag ihrer Ankunft verworfen. `send` und `reply` geben die ID aus, die Feishu der neuen Nachricht gegeben hat, und enden mit Exit-Code 1 und der Begründung von Feishu, wenn sie abgelehnt wurde.

### An eine Person oder Gruppe nach Namen senden

`send` nimmt, wem auch immer du schreiben sollst, nicht nur eine Chat-ID (#3000):

```bash
co feishu send alex@example.com "Hello"        # an email
co feishu send +61412345678 "Hello"            # a phone; +country code outside mainland China
co feishu send "Ops Room" "Deploy done"        # a group the bot is in, by its exact name (any case)
co feishu send on_7c6d "Hello"                 # a person's id, the `sender` of a received message
co feishu send ou_4f2a "Hello"                 # an open id, as other tools print it
co feishu send oc_a1b2 "Hello"                 # a chat id, as before
co feishu send Alex "Hello"                    # a saved contact (below)
```

Die Reihenfolge beim Auflösen: Eine ID oder E-Mail-Adresse wird direkt verwendet, dann kommt ein gespeicherter Kontakt, dann wird nachgeschlagen, was wie eine Telefonnummer aussieht. Alles andere gilt als Gruppenname. Ein Name ohne Treffer oder mit zwei gleichnamigen Gruppen wird abgelehnt. Du bekommst die IDs zur Auswahl, und es wird nichts gesendet. `sent.jsonl` hält fest, zu welcher ID der Name aufgelöst wurde.

So findest du Personen und Gruppen, ohne etwas zu senden:

```bash
co feishu lookup alex@example.com     # → on_… (the id send takes); exit 1 if the bot cannot see them
co feishu groups                      # every group the bot is in: chat id, name, "external" for a shared group
co feishu contacts add Alex alex@example.com
co feishu contacts add "Sam Lee" +61412345678   # the number is looked up once, now
co feishu contacts add Ops oc_a1b2
co feishu contacts ls
co feishu contacts rm Alex
```

`groups` fragt Feishu und listet deshalb auch Gruppen auf, in denen noch niemand geschrieben hat. `chats` listet nur die Unterhaltungen auf, aus denen dieser Posteingang Nachrichten bekommen hat. Kontakte sind lokale Namen in `~/.co/inbox/feishu/contacts.json`. Bei Feishu ändert sich nichts, und `co lark` führt seine eigenen.

Was jede Funktion zusätzlich zu den Scopes aus `co auth` braucht:

| Wofür | Scope | Ohne ihn |
| --- | --- | --- |
| an eine E-Mail-Adresse oder ID senden | keiner |  |
| eine Telefonnummer nachschlagen oder an sie senden, eine Nummer als Kontakt speichern | `contact:user.id:readonly` | abgelehnt, mit dem Scope und einem Link, der ihn erteilt |
| `groups`, an eine Gruppe nach Namen senden | `im:chat:readonly` | dasselbe |

Der Link führt auf dieselbe Seite mit einem Klick, die `check` für das Nachholen des Verlaufs ausgibt: Stimm zu und führ den Befehl noch einmal aus. Eine Person, die es laut Feishu gibt, die der Bot aber nicht sehen kann, liegt außerhalb des Kontaktbereichs der App (Developer Console > Permissions). Eine Person, der der Bot nicht schreiben kann (Fehler 230013), liegt außerhalb seiner Verfügbarkeit (App Release > Version Management), und die Ablehnung sagt das.

### Eine gesendete Nachricht ändern

`edit` ersetzt den Text einer Nachricht, die dieses Konto gesendet hat, `delete` entfernt eine für alle. Beide nehmen die ID, die `send` oder `reply` ausgegeben hat.

```bash
ID=$(co whatsapp send 61400000000@s.whatsapp.net "deploy finished at **14:02**")
co whatsapp edit "$ID" "deploy finished at **14:20**"
co whatsapp delete "$ID"
```

WhatsApp kennzeichnet eine Bearbeitung als von dir und prüft das. Deshalb lassen sich **nur eigene Nachrichten bearbeiten**. Versuchst du es mit einer empfangenen Nachricht, sagt dir der Befehl das, statt eine falsche ID zu melden. `delete` funktioniert auch bei Nachrichten anderer, wenn dieses Konto Admin der Gruppe ist. Das entscheidet WhatsApp und nennt bei einer Ablehnung seinen eigenen Grund.

**Vorerst nur WhatsApp.** `co feishu edit`, `delete` und `react` (und dieselben Verben bei `co lark`) prüfen erst, ob der Anbieter das unterstützt, bevor sie Zugangsdaten verlangen. Sie enden mit Exit-Code `1` und `co feishu <verb> is not implemented. WhatsApp is the only provider with it so far; Feishu and Lark have the endpoint for it (...) and nobody has wired it up. Next: co feishu send`. Eine fehlende Funktion sieht so nie nach einer falschen ID oder fehlenden Zugangsdaten aus.

### Markdown, kein reiner Text

`send`, `reply` und `edit` lesen ihren Text als Markdown und übersetzen ihn in die Auszeichnung von WhatsApp. Geschrieben wird der Text nämlich meist von einem Modell, und ein Modell schreibt Markdown. Ohne Übersetzung käme `**ready**` mit den Sternchen an.

| Du schreibst | So kommt es an |
| --- | --- |
| `**ready**` | *ready* fett |
| `*maybe*` | *maybe* kursiv |
| `~~dropped~~` | dropped durchgestrichen |
| `# Deploy failed` | *Deploy failed* fett |
| `- one` | one |
| `[the run](https://…)` | the run: https://… |

In einem abgegrenzten Codeblock oder in `` `backticks` `` wird nichts umgewandelt. `--plain` sendet die Zeichen genau so, wie du sie eingibst.

Feishu und Lark stellen Markdown selbst dar, dort wird also nichts übersetzt. `send` und `reply` gehen als `post`-Nachricht mit einem einzigen `md`-Element raus, und Fettschrift, Kursivschrift, Listen, Links und Codeblöcke kommen formatiert an. Tabellen gehören nicht zum `md`-Element von Feishu. Eine Tabelle wie `| a | b |` kommt als ihre Zeilen an. `--plain` sendet eine `text`-Nachricht mit genau den Zeichen, die du eingibst.

## Dein eigener Agent, ganz ohne Flags

In welchen Kanälen der Agent antwortet, schreibst du in `~/.co/host.yaml`, neben den Namen und die Vertrauensstufe, die dort schon stehen:

```yaml
name: oo
trust: open
listen:
  feishu:
    chats: [oc_a1b2]      # absent or empty = every group the bot is in
    mention_only: true    # a group needs an @; a direct message is already one
  lark: {}
```

Danach startest du ihn wie immer:

```bash
co ai                     # answers the channels in the file
co server                 # so does a deployed Host
```

Auf der Kommandozeile überschreibst du diese Datei für einen einzelnen Lauf, konfiguriert wird dort nicht: `co ai --listen lark` antwortet dieses Mal nur in Lark, `co ai --no-listen` antwortet nirgends. Ein Kanal, den du auf der Kommandozeile nennst, holt sich seine Optionen trotzdem aus der Datei. Ein unbekannter Kanal oder eine `host.yaml`, die sich nicht parsen lässt, bricht den Start ab und sagt, was davon es ist. Ein Agent, den niemand erreichen kann, sieht sonst genauso aus wie ein funktionierender.

Jede Unterhaltung behält ihre eigene Sitzung. Eine Rückfrage erinnert sich also an die Frage davor, und zwei Threads einer Gruppe kommen sich nicht in die Quere. Ein Chat sieht nie die Nachrichten eines anderen: Ein neuer Chat beginnt beim System-Prompt, nicht bei dem Chat, der zuletzt gesprochen hat. Auf einem Host wird die Runde in `.co/session_results.jsonl` neben den interaktiven aufgezeichnet, mit `via: feishu` und dem Absender.

In 1.8.5 kann jeder, der den Bot ansprechen kann, ihm Befehle geben. Eine selbst erstellte Anwendung ist auf deinen Tenant und die Gruppen begrenzt, in die der Bot eingeladen wurde. Das ist also deine Firma, nicht das Internet. Whitelists für Absender kommen in 1.9.

Beide überwachen den Listener, auf den sie angewiesen sind, so wie `receive`. Stirbt er, wird er neu gestartet. Endet er mit Exit-Code 3 (fehlendes SDK, ein von der Plattform abgelehntes Token), wird das einmal mit dem Grund gemeldet, `feishu: the listener exited 3: …`. Dieser Kanal wird dann nicht mehr beantwortet, bis du das Problem behebst und neu startest. Die Web-Oberfläche, andere Kanäle und der Host selbst laufen weiter. Endet er auf andere Weise und lässt sich nicht neu starten, wird das einmal gemeldet und jede Minute erneut versucht. Nachrichten, die schon in der Warteschlange liegen, werden in der Zwischenzeit trotzdem beantwortet.

## Jeder andere Agent, mit zwei Zeilen

```bash
m=$(co feishu receive)                       # {"id":"om_9f8e","chat":"oc_a1b2","text":"...",...}
echo "done, all green" | co feishu reply om_9f8e
```

Oder überlass dem Tool die Schleife:

```bash
co feishu consume -- claude -p                 # one claude per message; its stdout is the reply
co feishu consume -- codex exec -
co feishu consume -- ./answer.sh
```

`consume` führt den Befehl mit dem JSON der Nachricht auf stdin und diesen Variablen aus: `CO_PROVIDER`, `CO_CHAT`, `CO_THREAD`, `CO_SENDER`, `CO_MSG_ID` und `CO_CHAT_DIR` (ein Verzeichnis pro Chat, in dem der Befehl seinen eigenen Zustand ablegen darf). Ist stdout nicht leer, geht der Inhalt als Antwort zurück, und die Nachricht ist erledigt. Leeres stdout mit Exit-Code 0 heißt, dass sich der Befehl für Schweigen entschieden hat. Auch das gilt als erledigt und steht in `log`. Bei einem anderen Exit-Code oder einer von Feishu abgelehnten Antwort wird nichts gesendet. Der Fehler wird mit der ID der Nachricht auf stderr gemeldet, während die Schleife weiterläuft, und die Nachricht bleibt übernommen. Sie kommt nach einer Stunde zurück in `new/`, genau wie bei einem gestorbenen Konsumenten. Ein vorübergehender Fehler wird also noch einmal versucht, und keine Frage verschwindet stillschweigend. Ein Befehl, der gar nicht ausgeführt werden kann (`./answer.sh` ohne Ausführungsrecht), wird mit Exit-Code 2 abgelehnt, bevor eine Nachricht übernommen wird.

`consume` hieß in 1.8.5b1 noch `serve`. Der alte Name ist weg und kein Alias: Dieses Projekt liefert keine versteckten Befehle aus, und `serve` war nur ein paar Stunden in einer optionalen Beta öffentlich. Umbenannt wurde er, weil hier nichts bedient wird. Der Befehl nimmt Nachrichten aus einer Warteschlange und gibt jede an einen Befehl weiter. In diesem Entwurf heißt das überall Konsument, und auch `lark-cli event consume` nennt es so. Ein Verb, das ein anderer Agent erraten kann, ist mehr wert als eines, das man ihm erklären muss.

`consume` führt immer nur einen Befehl gleichzeitig aus, weil dafür geschriebene Befehle schon immer allein liefen und manche nicht gefahrlos doppelt laufen können. `--workers N` beantwortet N Unterhaltungen gleichzeitig. Innerhalb einer Unterhaltung bleiben die Nachrichten in der richtigen Reihenfolge, egal wie groß N ist.

Solange ein Befehl läuft, meldet `consume` das immer wieder. Die Stunde zählt also ab dem letzten Lebenszeichen, nicht ab der Übernahme der Nachricht. Ein Befehl, der neunzig Minuten braucht, wird nicht unterbrochen. Ist sein Prozess gestorben, bekommt wie bisher der nächste Konsument die Nachricht. Eine Nachricht, die viermal ausgegeben und nie fertig wurde, wird mit einer Zeile `gave up` im Log abgeschlossen. Etwas an ihr bringt jeden zu Fall, der sie übernimmt, und würde sie noch einmal ausgegeben, träfe es auch den nächsten Konsumenten, jede Stunde, für immer.

## Was das Tool dir abnimmt

- Bestätigt Feishu innerhalb des Zeitfensters von drei Sekunden, indem der Handler nichts tut, außer die zwei Dateien zu schreiben. Der Agent läuft woanders.
- Schreibt die Logzeile und die Datei für die Warteschlange vor der Bestätigung. Ein Absturz danach verliert also nichts.
- Verwirft erneut zugestellte Nachrichten anhand der ID im Log, ein Duplikat fällt also auch nach einem Neustart weg.
- Legt eine übernommene, aber unbeantwortete Nachricht nach einer Stunde zurück in `new/`. Ein Konsument, der mitten in der Arbeit stirbt, lässt sie also nicht verschwinden.
- Verbindet sich von selbst neu und schreibt jeden Versuch in `log`.
- Versucht eine gedrosselte Nachricht dreimal mit wachsendem Abstand erneut zu senden. Feishu erlaubt fünf Nachrichten pro Sekunde und Gruppe, gemeinsam für alle Bots in dieser Gruppe.
- Holt ein neues Tenant-Token, wenn Feishu sagt, dass das gespeicherte nicht mehr gilt. Änderst du das App-Secret in der Konsole, scheitert `consume` also nicht bei jeder Antwort, bis die zwei Stunden des alten Tokens vorbei sind.
- Erlaubt einen Listener pro Verzeichnis, mit einer Sperre, die der Kernel hält. Nach einem SIGKILL oder einem Neustart des Rechners hält ein Listener nichts mehr. Das nächste `receive` startet also einen neuen, statt auf eine PID zu warten, die es nicht mehr gibt.
- Behandelt eine erneute Zustellung als das, was sie ist: eine Rettung. Wurde die Logzeile geschrieben, die Datei für die Warteschlange aber nicht (ein Absturz dazwischen), kommt die erneut zugestellte Nachricht in die Warteschlange und wird nicht als Duplikat verworfen. Ein Duplikat ist nur eine Nachricht, die schon in der Warteschlange liegt, übernommen oder beantwortet ist.
- Macht aus `reply --again` eine echte zweite Nachricht. Feishu lässt pro Antwortschlüssel eine Nachricht pro Stunde zu. Wird derselbe Text noch einmal versucht, wird der Schlüssel wiederverwendet und die Nachricht verworfen. `--again` nimmt einen neuen Schlüssel und kommt an.

## Das API-Kontingent der kostenlosen Edition

Die kostenlose Edition von Feishu (基础免费版) begrenzt seit November 2024 **alle selbst erstellten Apps eines Tenants zusammen auf 10.000 gezählte API-Aufrufe im Monat**. Ist das Kontingent verbraucht, lehnt sie gezählte Aufrufe für den Rest des Monats ab (Fehler `99991403`). In den kostenpflichtigen Editionen gilt die Grenze nicht. Im Juni 2026 hat Feishu die kostenlose Grenze als zeitlich befristete Änderung auf 1.000.000 angehoben. Welche Zahl heute für dich gilt, zeigt die Admin-Konsole (管理后台 > 费用中心

> 权益数据).

Was dieses Tool verbraucht, nach Feishus eigener Liste der gezählten Aufrufe:

| Aufruf | Gezählt? | Wann |
| --- | --- | --- |
| eine Nachricht über die Dauerverbindung empfangen | nein (Ereignis-Abo) | bei jeder Nachricht |
| `tenant_access_token` | nein (Authentifizierung) | bei jedem Prozess, höchstens einmal |
| `bot/v3/info` | ja | einmal pro Start von `listen` und pro `check` |
| `messages/{id}/reply`, `messages` (senden) | ja | einmal pro `reply` oder `send` |
| `contact/v3/users/batch_get_id` | ja | einmal pro `lookup`, pro `send` an eine Telefonnummer, pro `contacts add` mit einer Nummer |
| `im/v1/chats` | ja | einmal pro 100 Gruppen, pro `groups` und pro `send` an einen Gruppennamen |

10.000 im Monat sind also 10.000 Antworten, und Zuhören kostet nichts. Ruf `check` nicht regelmäßig per Timer auf: Ein Bot, der sich jede Minute selbst prüfte, hat bei anderen den ganzen Monat in einer Woche verbraucht.

## Lark

`co lark` ist dasselbe Tool mit drei Unterschieden: Die Domain ist `open.larksuite.com`, die Zugangsdaten heißen `LARK_APP_ID` und `LARK_APP_SECRET`, und das Verzeichnis ist `~/.co/inbox/lark/`. Alle Verben, Flags, Dateien und Exit-Codes oben sind identisch. Ein Tenant bei Feishu und einer bei Lark sind zwei Anwendungen mit zwei Verzeichnissen, zwischen denen nichts geteilt wird. Fehlermeldungen nennen die Plattform, mit der du gerade sprichst. Wer `co lark` nutzt, wird also nie in die Feishu-Konsole geschickt.

## Dauerhaft laufen lassen

`receive`, `consume`, `co ai` und ein Host starten einen gestorbenen Listener neu. Für die meisten Setups reicht deshalb eine Konsumentenschleife. Soll die Verbindung auch dann stehen, wenn gerade nichts verarbeitet wird, lass `listen` unter dem Dienstmanager laufen, den du schon hast. Unter macOS:

```xml
<!-- ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ai.openonion.co-feishu-listen</string>
  <key>ProgramArguments</key><array><string>/usr/local/bin/co</string><string>feishu</string><string>listen</string></array>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/co-feishu-listen.err</string>
</dict></plist>
```

```bash
launchctl load ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist
```

Unter Linux entspricht dem eine `systemd --user`-Unit mit `Restart=always`. In beiden Fällen liest der Prozess `~/.co/keys.env` selbst, die Unit enthält also keine geheimen Werte. Der Listener schreibt nichts auf stdout. Was er tut, steht in `log`.

## Updates kommen beim Listener an

Ein laufender Listener behält den Code, mit dem er gestartet wurde. Nach einem Update startet er sich deshalb an Ort und Stelle neu, sobald gerade nichts gesendet wird. Solange sich die Versionen unterscheiden, nennt `check` beide. Ein Listener, der vor der Einführung der Versionsverfolgung gestartet wurde, kann das nicht. Ersetz ihn mit einem Befehl:

```bash
co feishu listen --restart     # stop the running listener, start a background one on the installed code
```

Die Einzelheiten sind bei allen Anbietern gleich, siehe [WhatsApp: Updates kommen beim Listener an](whatsapp.md#upgrades-reach-the-listener).

## Was das Tool nicht macht

Es entscheidet nicht, wer einem Agenten Befehle geben darf. Der Scope `group_at_msg` von Feishu begrenzt schon, was den Bot erreicht, nämlich Nachrichten, die ihn mit @ erwähnen. Alles Feinere, etwa eine Whitelist für Absender, gehört in das Programm, das das Verzeichnis verarbeitet. Bilder, Dateien und Karten überträgt es nicht (eine Nachricht, die kein Text ist, kommt als ihr Typ in Klammern an, `[image]`), und Antworten streamt es nicht stückweise.

Nachrichten liegen als reiner Text auf der Festplatte, in einem Verzeichnis, das nur du lesen kannst. Das Log wächst. Rotiere es wie jedes andere mit `logrotate`.

## Abnahme der Integration in 1.8.5

Die Umsetzung wird auf Basis der stabilen Version 1.8.4 integriert. Synthetische Tests decken ab: dauerhaftes Abschließen nach Schweigen, erneute Zustellung nach unvollständigem Schreiben, abgerissene Enden von JSONL-Dateien, unsichere ID-Kollisionen und einen veralteten Aufräumlauf, der mit dem Zeitstempel der Übernahme konkurriert. Eine ungelesene fehlerhafte Datei wird von receive und ls in Quarantäne verschoben. Gültige Nachrichten bleiben verfügbar. Schreibvorgänge für Warteschlange und Log sind abgeschlossen, bevor die Zustellung zurückkehrt.

Die echte Zustellung im Kanal und das Verhalten des Anbieters bei einer Netzwerklücke bleiben eigene Abnahmeschritte. Lokale Tests zur Nebenläufigkeit belegen nicht, dass Feishu Ereignisse über eine beliebig lange Unterbrechung hinweg aufbewahrt. Für einen synthetischen Test allein sollte kein laufender Listener und keine laufende Abfrageautomatik gestoppt werden.

## Nach einer Unterbrechung nachholen

Der Release-Kandidat gleicht den Verlauf beim Start und nach jeder Neuverbindung des SDK ab. Er nutzt nur Unterhaltungen, die in diesem Posteingang schon aufgezeichnet sind. Andere Chats, auf die der Bot zugreifen kann, sucht und importiert er nicht. Der erste Lauf setzt mit der Startzeit des Listeners eine neue Grenze für den Verlauf. Bewahre `recovery.json` beim Neustart zusammen mit dem Posteingang auf: Löschst du die Datei, geht diese Grenze verloren.

Jede Seite des Verlaufs durchläuft dieselbe Aussortierung von Duplikaten nach Nachrichten-ID und dieselben dauerhaften Abschlusseinträge wie WebSocket-Ereignisse. Ein erfolgreicher Durchgang rückt den Prüfpunkt weiter. Schlägt eine Seite fehl, fehlt eine Berechtigung oder scheitert das Speichern, bleibt er unverändert, und der Versuch wird bei der nächsten Neuverbindung oder beim nächsten Neustart wiederholt. Einen Timer gibt es dafür nie, weil jede Seite des Verlaufs ein API-Aufruf auf das Kontingent des Tenants ist. Ein Lauf macht höchstens 40 Aufrufe, die neuesten Unterhaltungen zuerst, und höchstens 2 Seiten (100 Nachrichten) pro Unterhaltung. Eine Unterhaltung, die Lark ablehnt (230001 ungültiger Container, 230002 Bot nicht im Chat), wird einmal protokolliert und übersprungen. Die anderen werden trotzdem nachgeholt. Nur eine echte Thread-ID (`omt_…`) wird als Thread gelesen. `co lark check` meldet, wenn ein Nachholen noch offen und fehlgeschlagen ist.

**Ein zweiter Client an derselben App.** Lark liefert jedes Ereignis nur an eine Dauerverbindung pro app_id. Verbindet sich ein zweiter Prozess (ein anderer Rechner, ein altes Skript) als derselbe Bot, nimmt er stillschweigend einen Teil der Nachrichten weg. Findet das Nachholen eine an den Bot gerichtete Nachricht, die gesendet wurde, während dieser Listener verbunden war, schreibt es `WARNING message <id> reached the bot but not this listener — another client may be connected with this app_id` ins Log, und `co lark check` zeigt es an. Die Nachricht selbst wird beim Nachholen zugestellt. Beheben lässt es sich, indem du den anderen Client stoppst. Diese Arbeit läuft außerhalb des WebSocket-Callbacks, das Abrufen des Verlaufs verzögert also keine Bestätigungen von Live-Ereignissen.

Das Nachholen braucht den Bot-Scope **`im:message.group_msg`** und Zugriff auf jede bekannte Unterhaltung. Ohne ihn scheitert jeder Durchgang mit `230027 … need scope: im:message.group_msg`, der Prüfpunkt bleibt stehen, statt weiterzurücken, und `co <provider> check` gibt einen Link aus, der ihn erteilt: ein Klick, keine Developer Console. Eine mit `co auth` erstellte Anwendung fragt ihn von Anfang an an.

Beim Nachholen in Gruppen kommen nur Nachrichten durch, die diesen Bot erwähnen. Unbeteiligte Gruppengespräche werden nicht zu Arbeit für den Agenten. Bekannte Direktchats werden weiter wie Direktnachrichten behandelt. Bekannte und im Verlauf entdeckte Threads werden getrennt seitenweise gelesen. Für Nachrichten in Unterhaltungen, die der Posteingang nie gesehen hat, für gelöschte Nachrichten und für einen Verlauf, den der Anbieter nicht mehr herausgibt, lässt sich das Nachholen nicht versprechen. Diese Grenzen gelten auch für `co feishu`.

Gemessen in einem echten Lark-Tenant am 15. September 2026: Listener beendet, während einer Lücke von 90 Sekunden eine Nachricht geschrieben, Listener neu gestartet. Ergebnis: `history recovery complete: 1 new message(s)`, die Nachricht genau einmal in der Warteschlange und keine Zeile `received` vom WebSocket dafür. Zugestellt hat sie also das Nachholen und nicht eine erneute Zustellung der Plattform. Der Verlust vom 8. September, der diesen Abnahmeschritt ausgelöst hat, erklärt sich durch den oben genannten fehlenden Scope, den damals kein Einrichtungsweg erteilt hat. Siehe [den Lauf](https://github.com/openonion/connectonion/blob/main/docs/acceptance/1.8.5/lark-live-2026-09-15.md).

Nicht behauptet wird Folgendes: Der Lauf hat einen beendeten und einen eingefrorenen Listener nachgestellt, keinen abgebrochenen Transport, dessen Neuverbindungen abgelehnt werden. Er zeigt, dass das Nachholen zustellt, wenn die Plattform es nicht noch einmal tut.
