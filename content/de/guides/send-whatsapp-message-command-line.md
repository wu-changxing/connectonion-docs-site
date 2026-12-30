---
title: "WhatsApp-CLI: Nachrichten aus dem Linux- oder Mac-Terminal senden | ConnectOnion"
description: "Sende WhatsApp-Nachrichten und Dateien mit co whatsapp aus dem Terminal unter Linux oder macOS, oder nutze die Cloud API von Meta. Vergleich und Sperrrisiko."
heading: "So sendest du eine WhatsApp-Nachricht über die Kommandozeile"
lead: "co whatsapp send sendet eine Nachricht von einer verknüpften WhatsApp-Nummer."
source: "8cc0e831f71b"
anchors: ["1-choose-the-account", "2-install", "3-link-the-dedicated-number", "4-check-the-recipient", "5-send-text-a-photo-or-a-file", "6-send-to-a-group-by-name-preview-199a12-only", "faq", "can-i-use-my-personal-number", "does-the-phone-have-to-stay-on", "can-i-message-many-people", "can-claude-code-or-another-ai-agent-send-these-messages", "what-was-checked-for-this-guide", "related"]
---

**Sperrrisiko:** `co whatsapp` ist ein inoffizieller Client. Er verknüpft deinen Computer über neonize und whatsmeow, nach demselben Prinzip wie WhatsApp Web. Die Nutzungsbedingungen von WhatsApp decken das nicht ab. Wer ein privates Konto automatisiert, verstößt gegen die Business Messaging Policy, und Meta sperrt dafür Telefonnummern. **Verwende ausschließlich eine separate Nummer nur für diesen Zweck.** Für Nachrichten an Kunden nimm die WhatsApp Cloud API von Meta.

## 1. Wähle den passenden Weg

| | `co whatsapp` | WhatsApp Cloud API |
|---|---|---|
| Nummer | Eine separate Nummer, die du per QR-Code verknüpfst | Eine bei Meta registrierte Geschäftsnummer |
| Von Menschen erstellte Gruppen | Ja | Nein |
| Erste Nachricht an eine Person | Beliebiger Text | Eine von Meta genehmigte Vorlage |
| Von WhatsApp erlaubt | Nein, die Nummer kann gesperrt werden | Ja |

## 2. Installiere ConnectOnion

Die folgenden Schritte gelten für die stabile Version 1.9.8.post1. Unter Linux ersetzt du die zweite Zeile durch `sudo apt install libmagic1`.

```bash
pip install 'connectonion[whatsapp]'
brew install libmagic
```

Wenn ConnectOnion dich zur Initialisierung auffordert, führe `co init --no-host --no-rem` aus. Ohne diese Optionen startet `co init` zusätzlich einen Host im Hintergrund und legt ein REM-Notizbuch an.

## 3. Verknüpfe die separate Nummer

Öffne auf dem Telefon die Einstellungen und wähle „Verknüpfte Geräte“ und dann „Gerät hinzufügen“. Scanne den QR-Code. Kannst du dieses Terminal nicht sehen, verwende `--phone` mit der separaten Nummer, um die Verknüpfung per Kopplungscode herzustellen. Lass den Prozess laufen und öffne ein zweites Terminal.

```bash
co whatsapp listen
# oder:
co whatsapp listen --phone +61412345678
```

## 4. Prüfe den Empfänger

`lookup` zeigt dir, ob eine Nummer bei WhatsApp registriert ist. Die Person selbst bekommt davon keine Benachrichtigung.

```bash
co whatsapp lookup +61412345678
```

## 5. Sende Text, ein Foto oder eine Datei

Jeder dieser Befehle sendet die Nachricht sofort und ohne Rückfrage und gibt die ID der neuen Nachricht aus. Gib als Empfänger die vollständige Telefonnummer mit Ländervorwahl, den Namen eines gespeicherten Kontakts oder eine Chat-ID an. Für eine Gruppe führst du `co whatsapp chats` aus und kopierst die ID der Gruppe, die auf `@g.us` endet. Die Liste enthält die Chats, die dieser Posteingang bereits erfasst hat.

```bash
co whatsapp chats
co whatsapp send +61412345678 "Das Backup ist fertig"
co whatsapp send 1203630000000@g.us "Das Backup ist fertig"
co whatsapp send +61412345678 --file report.pdf
co whatsapp send +61412345678 --image chart.png "Das Diagramm von heute"
```

`--file` sendet ein Dokument mit bis zu 100 MB. `--image` sendet ein Bild im Format JPEG, PNG oder WebP mit bis zu 16 MB. Mit `--plain` wird der Text genau so gesendet, wie du ihn eingegeben hast, ohne Markdown auszuwerten. Gibst du nur den Empfänger an, liest der Befehl die Nachricht von der Standardeingabe. So kannst du Benachrichtigungen aus einem Skript übergeben. Verwende dabei einen festen, bereits geprüften Empfänger und sorge dafür, dass ein Fehler oder ein erneuter Lauf keine unerwünschten Nachrichten auslöst.

```bash
echo "Deployment abgeschlossen" | co whatsapp send 1203630000000@g.us
```

## 6. Sende an eine Gruppe über ihren Namen (nur Vorschauversion 1.9.9a12)

Eine Gruppe über ihren Namen anzusprechen geht nur in der **Vorschauversion**, geprüft mit 1.9.9a12. Die stabile Version 1.9.8.post1 braucht wie oben beschrieben die Chat-ID der Gruppe. Installiere die Vorschauversion zum Ausprobieren in einer separaten Python-Umgebung:

```bash
pip install --pre 'connectonion[whatsapp]'
co whatsapp group ls --search onboarding
co whatsapp send "Acme onboarding" "Die Dateien sind fertig"
```

Die übrigen Befehle findest du in der [Befehlsliste der stabilen Version](/de/cli/whatsapp#stable-commands-198post1).

## Häufige Fragen

### Kann ich meine persönliche Nummer verwenden?

Nimm lieber eine separate Nummer. Das verknüpfte Gerät sieht alle Chats dieser Nummer, und Meta kann die Nummer sperren.

### Muss das Telefon eingeschaltet bleiben?

Es funktioniert wie WhatsApp Web: Das Konto liegt auf dem Telefon. Öffne dort ab und zu WhatsApp, damit die Verknüpfung nicht abläuft.

### Kann ich vielen Leuten schreiben?

Dafür eignet sich die Cloud API. Schreibe nur Kunden, die dem Erhalt deiner Nachrichten zugestimmt haben.

### Kann Claude Code oder ein anderer KI-Agent diese Nachrichten senden?

Ja. Unter [Claude Code und WhatsApp](/guides/claude-code-whatsapp) (auf Englisch) steht, wie Claude Code Antworten entwirft und vor dem Senden auf deine Zustimmung wartet. Für andere Agenten siehe [einen KI-Agenten mit WhatsApp verbinden](/de/guides/ai-agent-whatsapp).

### Was wurde für diese Anleitung geprüft?

Wir haben die Befehle unter Linux mit der Hilfe der stabilen Version 1.9.8.post1 und der Vorschauversion 1.9.9a12 abgeglichen. Es wurde kein WhatsApp-Konto verknüpft und keine Nachricht gesendet.

## Weitere Seiten

- [Referenz zu co whatsapp](/de/cli/whatsapp)
- [Claude Code und WhatsApp](/guides/claude-code-whatsapp)
- [Einen KI-Agenten mit WhatsApp verbinden](/de/guides/ai-agent-whatsapp)
