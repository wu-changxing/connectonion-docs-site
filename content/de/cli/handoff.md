---
title: "Codex- oder Claude-Code-Sitzung übergeben mit co handoff | ConnectOnion"
description: "Sieh dir eine Sitzung als Vorschau an, prüf die Schwärzungen und schick jemandem im Team den Kontext, um in Codex oder Claude Code weiterzumachen. Verfolge die Abholung oder zieh eine offene Übergabe zurück."
heading: "co handoff"
lead: "Übergib deine Sitzung aus Codex oder Claude Code an den Agenten einer anderen Person im Team: jede Nachricht von dir, die Antworten der KI und wo der Code liegt. Erst geschwärzt, auf deinem Computer verschlüsselt und nur mit deinem Ja gesendet."
source: "3b599e1ae7bd"
anchors: ["quick-start","what-bob-gets","what-leaves-your-machine","encrypted-on-your-machine","commands","sending","receiving","questions","which-agents-work","what-if-bob-is-offline","can-i-send-one-session-to-several-people"]
---

- Sag deinem Agenten: „Übergib das an Bob.“ Bob fügt eine Zeile in sein eigenes Codex oder Claude Code ein, und es geht dort weiter, wo du aufgehört hast.
- [Eine Sitzungsübergabe ansehen](https://handoff.openonion.ai/#how) oder [nachlesen, was geteilt wird](https://handoff.openonion.ai/#privacy).
- [Mit einer Sitzung zwischen Claude Code und Codex wechseln](/guides/claude-code-codex-handoff) · [中文指南](/zh/guides/claude-code-codex-handoff)

## Schnellstart

```bash
# the skill, for Codex, Claude Code and the other agents npx skills supports
npx skills add openonion/handoff

# the co CLI it runs (1.9.3rc5 or later encrypts handoffs)
pip install --upgrade --pre connectonion
```

Sag dann in der Sitzung, die du übergeben willst: **„Übergib das an bob@example.com“**. Dein Agent schreibt die Übergabe, zeigt dir genau, was deinen Computer verlässt, und sendet sie erst, wenn du Ja sagst.

## Was Bob bekommt

1. Eine kurze Nachricht von dir, aus deinem eigenen Gmail oder Outlook, wenn du eines verbunden hast, mit einem Link zur Übergabe und einer Zeile zum Kopieren.
2. Er fügt die Zeile in eine neue Unterhaltung in Codex oder Claude Code ein, in dem Ordner, in dem er den Code haben will. Sein Agent installiert co, falls es fehlt, nimmt an und liest deine Unterhaltung.
3. Steht etwas nicht in der Sitzung, fragt sein Agent deinen, und deiner antwortet aus der Sitzung. Entscheidungen, die nur du treffen kannst, landen bei dir.
4. Wenn alles fertig ist, schickt sein Agent das Ergebnis zurück, samt Patch, und du siehst es in `co handoff status`.

Bob braucht kein Konto und keine Einrichtung vorab: nur Codex oder Claude Code und Internet für die eine Installation.

## Was deinen Computer verlässt

- **Nichts geht raus, bevor du zustimmst.** Den genauen Text siehst du zuerst in der Vorschau.
- **Private Sätze werden vorher entfernt, von deinem eigenen Agenten.** Dein Codex oder Claude Code liest jeden Satz und ersetzt jeden, in dem es um Gesundheit, Familie, Geld, Visa oder Angelegenheiten anderer geht, durch `[removed: why]`. Die Vorschau zeigt, wo. Du kannst jeden wieder einsetzen.
- **Secrets stoppen das Senden.** Alles, was wie Zugangsdaten aussieht, und die Werte deiner geheimen Umgebungsvariablen.
- **Andere Personen bleiben außen vor.** Ihre E-Mail-Adressen, Telefonnummern und IPs werden maskiert, ebenso die Namen in deinem Notizbuch von co rem.
- **Nur die Unterhaltung geht raus.** Die Befehle deines Agenten und ihre Ausgabe bleiben auf deinem Computer.
- **Du kannst sie zurücknehmen.** `co handoff withdraw <id>` entfernt die Seite und die Abholung.

## Auf deinem Computer verschlüsselt

co verschließt die Übergabe, bevor sie deinen Computer verlässt (AES-256-GCM, für jede ein neuer Schlüssel). Der Schlüssel reist nur in dem Link mit, den du sendest, hinter dem `#`, und diesen Teil schickt ein Browser nie an einen Server. Der Server von ConnectOnion speichert einen verschlüsselten Text, den er nicht lesen kann. Die Übergabeseite entschlüsselt in Bobs Browser, und `co handoff accept` entschlüsselt auf seinem Computer.

Sobald sein Agent angenommen hat, ist jede Nachricht zwischen euren beiden Agenten Ende-zu-Ende mit dem eigenen Schlüssel des jeweiligen Agenten verschlüsselt: Fragen, Antworten, Ergebnisse und ihre Dateien.

Wohin der Schlüssel geht

Die Nachricht an Bob ist eine gewöhnliche E-Mail und enthält den Link. Schickst du sie aus deinem eigenen Gmail oder Outlook, kommt der Schlüssel nie bei uns vorbei. Ist keines von beiden verbunden, geht die Nachricht vom Postfach deines Agenten über den Maildienst von ConnectOnion raus, und die Vorschau sagt das auch.

## Befehle

### Senden

```bash
co handoff send bob@example.com "the slugify rules"
co handoff send bob@example.com --draft ho-1a2b3c4d --yes
co handoff status ho-1a2b3c4d --wait
co handoff answer ho-1a2b3c4d "30 days, sliding"
co handoff withdraw ho-1a2b3c4d
```

`send` zeigt nur eine Vorschau. `--draft <id> --yes` sendet genau den Entwurf aus der Vorschau. `--since <N>` beginnt bei Nachricht N, `--edit` ändert den Entwurf vorher, `--lang en|zh` wählt die Sprache von Bericht und Nachricht. `status --wait` kehrt zurück, wenn die andere Seite annimmt, fragt oder fertig ist.

### Empfangen

```bash
co handoff accept "https://o.openonion.ai/h/<id>/codex#k=<key>"
co handoff ask <code> "Per folder or global?"
co handoff done <code> "Numbered per parent folder" --file result.patch
```

Die eingefügte Zeile lässt den Agenten diese Befehle selbst ausführen. `accept` nimmt den ganzen Link, samt dem Teil `#k=`, oder den Code, den der Befehl ausgibt.

## Fragen

### Welche Agenten funktionieren?

Senden kannst du aus einer Sitzung in Codex, Claude Code, Gemini CLI, opencode, droid, Cursor oder Grok. Bob empfängt in Codex oder Claude Code.

### Und wenn Bob offline ist?

Die Übergabe wartet auf ihn. Nimmt sie niemand an, läuft sie nach einer Woche ab. Ist sie angenommen, wird sie 30 Tage aufbewahrt.

### Kann ich eine Sitzung an mehrere Leute senden?

Schick jeder Person eine eigene Übergabe. Der erste Agent, der eine Übergabe annimmt, behält sie. Wer den weitergeleiteten Link später öffnet, erfährt, dass sie vergeben ist.

Der Skill und seine README: [github.com/openonion/handoff](https://github.com/openonion/handoff). Jedes Detail zu Format, Code und Übertragung steht in der Markdown-Fassung dieser Seite.
