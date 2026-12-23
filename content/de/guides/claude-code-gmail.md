---
title: "Claude Code oder Codex mit Gmail verbinden | ConnectOnion"
description: "Installiere ConnectOnion, melde dich an, autorisiere Google und verlinke den Gmail-Skill. Lies zuerst selbst eine Nachricht, dann lass Claude Code oder Codex an deinen Posteingang."
heading: "So verbindest du Claude Code oder Codex mit Gmail"
lead: "Installiere ConnectOnion, melde dich an, autorisiere Google und verlinke den Gmail-Skill. Lies zuerst selbst eine Nachricht, dann lass Claude Code oder Codex an deinen Posteingang."
source: "b1f41157bdeb"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","link-the-skills-into-claude-code-and-codex","list-your-inbox-and-copy-the-listing-line","read-that-message","if-the-listing-has-expired","ask-your-agent","optional-send-mail","faq","does-this-work-with-outlook-too","where-are-the-gmail-credentials-stored","can-i-limit-what-the-agent-can-access","does-it-also-work-with-google-calendar-and-drive","do-i-need-a-google-cloud-project-or-oauth-client","how-is-this-different-from-gmail39s-mcp-server-or-connector","is-there-a-skill-for-gmail","related"]
---

Bei einer frischen Installation brauchst du vier Befehle: `pip install connectonion`, `co init`, um dich bei OpenOnion anzumelden, `co auth google`, um dein Google-Konto zu verbinden, und `co skills link`, um die mitgelieferten Skills von ConnectOnion, darunter co-google, in Claude Code und Codex zu verlinken. Lies dann mit `co gmail inbox` und `co gmail read` selbst eine Nachricht. So weißt du, dass die Verbindung steht, bevor ein Agent sie benutzt. Ein Google-Cloud-Projekt legst du nicht an, und die Zugangsdaten werden nur auf deinem Computer gespeichert.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion installieren und anmelden

`co init` legt deine Identität an und meldet dich bei OpenOnion an. Das braucht die Verbindung zu Google. Überspring den Befehl, wenn du ihn auf diesem Computer schon einmal ausgeführt hast.

```bash
pip install connectonion
co init
```

## 2. Dein Google-Konto verbinden

Die Zustimmung läuft über die Google-App von OpenOnion. Die Zugangsdaten kommen verschlüsselt mit einem Einmalschlüssel zurück, den deine CLI erzeugt hat. Standardmäßig fordert der Befehl Zugriff auf Gmail, Calendar, Drive und YouTube an. Mit `--scopes` forderst du weniger an. Die [Referenz zu co auth](/cli/auth) listet die Scopes auf und erklärt, wie du dich neu verbindest.

```bash
co auth google
# Opening Google consent. Credentials will be saved only on this computer.
# Google connected. Actual granted scopes saved locally. Next: co status
```

## 3. Die Skills in Claude Code und Codex verlinken

Damit landen die mitgelieferten Skills in beiden Agenten. co-google leitet Arbeit am Google-Konto an die Befehle für Gmail, Drive, Calendar und YouTube weiter.

```bash
co skills link
```

## 4. Den Posteingang auflisten und die Listing-Zeile kopieren

`co gmail inbox` gibt über den Zeilen eine Zeile mit `Listing:` aus. Eine Zeilennummer funktioniert nur zusammen mit dieser Listing-ID. Die Ausgabe unten ist ein Beispiel. Deine Zeilen und deine ID sehen anders aus.

```bash
co gmail inbox --unread
# Listing: 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 (expires in 15 minutes; use --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 with a row number)
#  #  From                 Subject              Received
#  1  Alice <alice@…>      ● Notes from today   Dec 21 09:14
```

## 5. Diese Nachricht lesen

Gib die Zeilennummer und die Listing-ID aus der eben kopierten Zeile mit. Lesen verändert das Postfach nicht: Die Nachricht bleibt ungelesen, außer du hängst `--mark-read` an. Wenn der Befehl die Nachricht ausgibt, ist Gmail verbunden.

```bash
co gmail read 1 --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3
```

## 6. Wenn die Liste abgelaufen ist

Eine Liste gilt 15 Minuten. Danach meldet `read`, dass sie nicht verfügbar oder abgelaufen ist. Führ `co gmail inbox` noch einmal aus und wähl die Zeile aus der neuen Liste, oder nimm die vollständige ID der Nachricht, die keine Liste braucht. Verwende keine Zeilennummer aus einer alten Liste.

```bash
co gmail inbox --unread
co gmail read <message-id>
```

## 7. Deinen Agenten fragen

Frag in Claude Code oder Codex zum Beispiel: „Fass meine ungelesenen Gmail-Nachrichten von heute zusammen.“ Der Agent führt `co gmail` über sein normales Shell-Tool aus, es gelten also seine üblichen Einstellungen zur Freigabe von Befehlen.

## 8. Optional: Mails senden

Senden ist vom ersten Lesen getrennt. Leg einen Entwurf an, sieh ihn dir an und sende ihn erst nach der Prüfung. Die [Referenz zu co gmail](/cli/gmail) beschreibt Entwurf, Prüfung und Versand vollständig.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for today."
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## Häufige Fragen

### Funktioniert das auch mit Outlook?

Ja. Führ `co auth microsoft` aus und folge dann der [Outlook-Anleitung](/guides/claude-code-outlook).

### Wo werden die Gmail-Zugangsdaten gespeichert?

Standardmäßig in deiner globalen `~/.co/keys.env`, auf deinem Computer. Um ein Projekt getrennt zu halten, setzt du `--env-file /absolute/path/.env` vor den Befehl.

### Kann ich einschränken, worauf der Agent zugreift?

Ja. `co auth google --scopes` nimmt eine durch Kommas getrennte Liste eingeschränkter Scopes statt des Standards aus Gmail, Calendar, Drive und YouTube.

### Funktioniert das auch mit Google Calendar und Drive?

Ja. Dieselbe Anmeldung gilt für `co gcalendar` (Termine und Meet-Links) und `co gdrive` (auflisten, suchen, herunterladen, hochladen).

### Brauche ich ein Google-Cloud-Projekt oder einen OAuth-Client?

Nein. Die Zustimmung läuft über die Google-App von OpenOnion. Du brauchst also kein Cloud-Projekt, keinen Zustimmungsbildschirm und keine Verifizierung.

### Was ist der Unterschied zum MCP-Server oder Konnektor von Gmail?

Ein MCP-Server oder Konnektor wird in jedem Client einzeln eingerichtet. `co gmail` ist ein Befehl, den jeder Agent mit einer Shell ausführen kann. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Gmail?

Ja, `co-google`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co gmail` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Tägliche E-Mail-Zusammenfassung mit Claude Code oder Codex](/guides/daily-email-summary-claude-code)
- [Gmail-CLI](/cli/gmail)
- [Einen KI-Agenten mit Gmail und Outlook verbinden](/guides/ai-agent-gmail)

Aktualisiert am 26.09.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
