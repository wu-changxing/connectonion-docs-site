---
title: "KI-Agent mit Gmail und Outlook verbinden | ConnectOnion"
description: "Verbinde einen KI-Agenten mit co auth google mit Gmail oder mit co auth microsoft mit Outlook. Du registrierst keine OAuth-App. Der Agent liest, sucht, sendet und antwortet mit co gmail und co outlook."
heading: "So verbindest du einen KI-Agenten mit Gmail und Outlook"
lead: "Verbinde einen KI-Agenten mit co auth google mit Gmail oder mit co auth microsoft mit Outlook. Du registrierst keine OAuth-App. Der Agent liest, sucht, sendet und antwortet mit co gmail und co outlook."
source: "f1b79e9ab246"
anchors: ["install-and-sign-in","connect-the-account","read-and-search-mail","send-and-reply","use-the-calendar","faq","do-i-need-to-register-an-oauth-app","can-the-agent-draft-without-sending","how-does-an-agent-written-in-python-use-it","can-i-use-more-than-one-google-account","related"]
---

Führ `co auth google` für Gmail oder `co auth microsoft` für Outlook aus. Die Zustimmung läuft über die OAuth-App von OpenOnion. Du registrierst also keine eigene App, und die Zugangsdaten werden nur auf deinem Computer gespeichert. Danach kann jeder Agent mit einer Shell über `co gmail` oder `co outlook` Mails auflisten, lesen, suchen, senden und beantworten. Beide decken auch den Kalender ab.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Installieren und anmelden

Installiere das Paket und leg die Identität des Agenten an.

```bash
pip install connectonion
co init
```

## 2. Das Konto verbinden

Wähl den Anbieter. Jeder Befehl öffnet einmal die Zustimmungsseite des Anbieters.

```bash
co auth google       # Gmail, Calendar, Drive, YouTube
co auth microsoft    # Outlook mail, contacts, calendar
```

## 3. Mails lesen und suchen

Die Listen sind nummeriert. Um eine Zeilennummer zu verwenden, gibst du die Listing-ID mit, die daneben steht.

```bash
co gmail inbox --unread
co gmail search "from:billing@example.com newer_than:7d"
co gmail read 2 --listing <listing-id>
co outlook inbox
co outlook search "invoice"
```

## 4. Senden und antworten

Outlook kann den Versand mit `--at` planen und abbrechen, bevor die Mail rausgeht.

```bash
co gmail send alice@example.com "Weekly report" "Attached." --attach report.pdf
co gmail reply <message-id> "Thanks, on it."
co outlook send bob@example.com "Tomorrow" "See you at 10." --at +2h
```

## 5. Den Kalender nutzen

Dieselben Anmeldungen gelten für Google Calendar (mit Meet-Links) und den Outlook-Kalender (mit Teams-Besprechungen).

```bash
co gcalendar today
co gcalendar free 2026-09-28 --minutes 30
co outlook calendar today
```

## Häufige Fragen

### Muss ich eine OAuth-App registrieren?

Nein. `co auth google` und `co auth microsoft` nutzen die OAuth-Apps von OpenOnion. Die Zugangsdaten kommen verschlüsselt mit einem Einmalschlüssel zurück, den deine CLI erzeugt hat, und werden nur auf deinem Computer gespeichert.

### Kann der Agent Entwürfe schreiben, ohne zu senden?

Ja. `co gmail draft create` legt einen Entwurf an, der nicht gesendet wird. `co gmail draft send` verlangt ein Review-Token oder eine interaktive Bestätigung.

### Wie nutzt das ein Agent, der in Python geschrieben ist?

Er kann dieselben `co`-Befehle über ein Shell-Tool aufrufen oder die Gmail- und Outlook-Tools aus dem Python SDK von ConnectOnion verwenden.

### Kann ich mehr als ein Google-Konto nutzen?

Ja. Die Zugangsdaten werden in der ausgewählten env-Datei gespeichert. Setz `--env-file /absolute/path/.env` vor einen Befehl, um die eigene Datei eines Projekts zu nutzen.

## Verwandte Seiten

- [Referenz zu co gmail](/cli/gmail)
- [Referenz zu co outlook](/cli/outlook)
- [Referenz zu co gcalendar](/cli/gcalendar)
- [Claude Code Zugriff auf Gmail geben](/guides/claude-code-gmail)

Aktualisiert am 26.09.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
