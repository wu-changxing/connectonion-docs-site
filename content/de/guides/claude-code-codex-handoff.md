---
title: "Sitzungen zwischen Claude Code und Codex übertragen | ConnectOnion"
description: "Übertrage eine Codex-Sitzung nach Claude Code oder umgekehrt. Prüf den geschwärzten Entwurf, schick ihn an dich selbst oder jemanden im Team und mach im Projektordner weiter."
heading: "Eine Sitzung zwischen Claude Code und Codex übertragen oder mit dem Team teilen"
lead: "Übertrage eine Codex-Sitzung nach Claude Code oder umgekehrt. Prüf den geschwärzten Entwurf, schick ihn an dich selbst oder jemanden im Team und mach im Projektordner weiter."
source: "380bf72224ee"
anchors: ["install-the-skill-and-cli","preview-the-session-in-the-project-folder","check-the-redactions-and-approve-the-exact-draft","paste-the-line-and-resume-the-conversation","ask-a-question-or-return-the-result","protect-the-handoff-link","faq","can-i-import-a-codex-session-into-claude-code-on-another-computer","how-do-i-share-a-claude-code-session-with-a-colleague","can-i-export-a-claude-code-conversation-to-markdown","related"]
---

**Um eine Codex-Sitzung in Claude Code fortzusetzen, schickst du sie an dich selbst.** Prüf den geschwärzten Entwurf, gib ihn frei und füg dann die Zeile, die `send` ausgibt, in eine neue Unterhaltung in Claude Code im selben Projektordner ein. Für die andere Richtung startest du in Claude Code und fügst die Zeile in Codex ein. Auch auf ein und demselben Computer nutzt das experimentelle `co handoff` den [verschlüsselten Übergabedienst](https://handoff.openonion.ai). Einen Offline-Import gibt es nicht.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Skill und CLI installieren

Installiere den [Handoff-Skill](https://github.com/openonion/handoff) in deinem Coding-Agenten und aktualisiere die ConnectOnion-CLI. Der pip-Befehl lässt Vorabversionen zu. Wer die Sitzung bekommt, braucht Netzwerkzugriff und entweder Codex oder Claude Code.

```bash
npx skills add openonion/handoff
pip install --upgrade --pre connectonion
```

## 2. Die Sitzung im Projektordner als Vorschau ansehen

Schreib in der ursprünglichen Sitzung: „Bereite eine Übergabe für [bob@example.com](mailto:bob@example.com) vor und zeig mir die Vorschau.“ Oder nimm das Terminal-Beispiel unten, um sie an dich selbst zu schicken. Ersetz `you@example.com` durch deine eigene E-Mail-Adresse oder einen gespeicherten Kontakt. Ein Empfänger ist Pflicht. Es kann auch eine vollständige `0x`-Adresse eines Agenten sein.

Mit `--agent claude` startest du stattdessen aus Claude Code. Ohne `--agent` nimmt co die neueste unterstützte Sitzung in diesem Ordner. Mit `--session` und einer ID oder einem Pfad wählst du eine ältere aus.

```bash
co handoff send you@example.com "Continue the slugify tests in Claude Code" --agent codex
```

## 3. Schwärzungen prüfen und genau diesen Entwurf freigeben

Der erste Befehl zeigt nur eine Vorschau. Prüf den Empfänger, deine Nachrichten, zitierte Antworten (lange können gekürzt sein), den Bericht, den Speicherort des Codes und alle angehängten Änderungen. Um etwas zu ändern, ruf die Vorschau noch einmal mit `--edit` auf. Mit `--no-code` lässt du nicht gepushte Commits und nicht committete Änderungen weg. Bericht und Benachrichtigung gibt es nur mit `--lang en` oder `--lang zh`.

Erst wenn alles passt, nimmst du denselben Empfänger und ersetzt die ID im Beispiel durch die ID des geprüften Entwurfs. Zum Senden brauchst du `--draft <id> --yes`.

```bash
co handoff send you@example.com --draft ho-1a2b3c4d --yes
```

## 4. Die Zeile einfügen und die Unterhaltung fortsetzen

Kopier die Zeile, die `send` ausgegeben hat oder die in der Benachrichtigung steht. Öffne im selben Ordner eine neue Unterhaltung im anderen Tool und füg sie ein. Wer aus deinem Team übernimmt, öffnet den eigenen Projektordner. Der Agent führt `co handoff accept <code>` mit dem Code aus dem Prompt aus. Beim Annehmen erfährt die sendende Person die Adresse deines Agenten.

Such in der Seitenleiste von Codex oder unter `/resume` nach `Handoff from <sender>: <title>`, oder führ in Claude Code `claude --resume` aus. Wenn die Unterhaltung fehlt, führ im Projektordner `co handoff thread <id> --agent claude` mit der ID der angenommenen Übergabe aus. Für Codex nimmst du `--agent codex`.

## 5. Nachfragen oder das Ergebnis zurückgeben

Die empfangende Seite nutzt den Code aus dem Prompt für `co handoff ask <code> "Should we keep underscores?"` und `co handoff done <code> "Added slugify tests"`. Mit `--file result.patch` gibt sie einen Patch zurück. Die sendende Seite nutzt die ID der Übergabe für `co handoff status <id>` und `co handoff answer <id> "Yes, keep them"`.

## 6. Den Link zur Übergabe schützen

Prüf die Vorschau auch nach der automatischen Schwärzung. Erkannte Zugangsdaten verhindern das Senden. Tool-Aufrufe und ihre Ausgabe bleiben lokal. Die Übergabe wird auf deinem Computer verschlüsselt, die Benachrichtigung ist aber eine normale E-Mail. Der Link enthält den Schlüssel. Halte ihn und die Zeile zum Einfügen also geheim. Die Aufbewahrung ist befristet. Mit `co handoff withdraw <id>` entfernst du die Seite und sperrst die Abholung vorzeitig. Zugestellte E-Mails und heruntergeladene Kopien bleiben bestehen.

## Häufige Fragen

### Kann ich eine Codex-Sitzung auf einem anderen Computer in Claude Code importieren?

Ja. Schick sie an dich selbst und füg die Zeile auf dem zweiten Computer im Projektordner in Claude Code ein. Beide Geräte brauchen beim Senden oder Empfangen Zugriff auf den Dienst.

### Wie teile ich eine Claude-Code-Sitzung mit jemandem aus meinem Team?

Führ `co handoff send bob@example.com "Review the slugify tests" --agent claude` mit der passenden Adresse aus. Prüf die Vorschau und gib genau diesen Entwurf für dieselbe Adresse frei. Die Zeile lässt sich dann in Codex oder Claude Code einfügen.

### Kann ich eine Unterhaltung aus Claude Code als Markdown exportieren?

Einen Befehl für den Markdown-Export gibt es nicht. Du kannst die Markdown-Vorschau kopieren, ohne sie zu senden.

## Verwandte Seiten

- [Referenz zu co handoff](/cli/handoff)

Aktualisiert am 23.12.2026. Befehle mit der Hilfe von co 1.9.8a26+rempages.1 abgeglichen.
