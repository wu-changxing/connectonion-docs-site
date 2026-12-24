---
title: "Mit Claude Code oder Codex auf YouTube hochladen | ConnectOnion"
description: "Lade mit co youtube Videos hoch, ändere Titel und lies Kanalzahlen im Terminal. Jeder Upload braucht einen Code aus der Vorschau, damit nichts aus Versehen rausgeht."
heading: "So lädst du mit Claude Code oder Codex auf YouTube hoch"
lead: "Lade mit co youtube Videos hoch, ändere Titel und lies Kanalzahlen im Terminal. Jeder Upload braucht einen Code aus der Vorschau, damit nichts aus Versehen rausgeht."
source: "e5315cad9f0b"
anchors: ["install-co-and-connect-google","find-your-channel-id","preview-the-upload","upload-it","ask-your-agent","faq","can-it-publish-a-video-as-public","can-it-upload-shorts","can-it-upload-to-tiktok-as-well","can-it-read-another-channel","do-i-need-a-youtube-mcp-server","is-there-a-skill-for-youtube","related"]
---

Führ `co auth google` aus und bitte dann Claude Code oder Codex, mit `co youtube put --dry-run` einen Upload vorzubereiten. Der Befehl gibt den genauen Plan und einen Bestätigungscode aus. Hochgeladen wird erst, wenn der Befehl mit diesem Code wiederholt wird, und neue Videos sind standardmäßig privat. Derselbe Befehl liest Kanaldaten und ändert Titel und Beschreibungen.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und Google verbinden

Wenn du Google verbunden hast, bevor YouTube dazukam, führ `co auth google` noch einmal aus.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Deine Kanal-ID finden

Das ist die `id`, die mit `UC` beginnt. Uploads brauchen sie, damit ein Video nicht im falschen Kanal landet.

```bash
co youtube channel @yourhandle
```

## 3. Den Upload als Vorschau ansehen

Es wird nichts gesendet. Prüf im Plan Datei, Titel, Kanal und Sichtbarkeit.

```bash
co youtube put clip.mp4 --title "Demo" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run
```

![co youtube zeigt Kanaldaten, dann eine Upload-Vorschau mit privater Sichtbarkeit und einem Bestätigungscode](/guides-img/youtube.png)

## 4. Hochladen

Kopiere den Befehl, den die Vorschau ausgibt. Er endet mit `--confirm` und einem Code. Wenn du Titel oder Datei änderst, gilt der alte Code nicht mehr, und du siehst dir eine neue Vorschau an.

## 5. Deinen Agenten fragen

Probier: „Schreib drei Titel für clip.mp4, lass mich einen auswählen und zeig mir dann die Upload-Vorschau.“ Stell das Video selbst in YouTube Studio auf öffentlich, nachdem du es angesehen hast.

## Häufige Fragen

### Kann der Agent ein Video öffentlich stellen?

Der Upload hat eine Option `--privacy`, Standard ist privat. Google kann Uploads aus Apps, die es nicht verifiziert hat, auf privat beschränken. Prüf das Ergebnis also in YouTube Studio.

### Kann ich damit Shorts hochladen?

Die Datei wird so hochgeladen, wie sie ist. Ob ein Video als Short zählt, entscheidet YouTube nach Format und Länge.

### Kann ich auch auf TikTok hochladen?

Nein. [co tiktok](/cli/tiktok) kann einen Postplan prüfen, lädt aber nicht hoch.

### Kann der Befehl einen anderen Kanal lesen?

Ja, öffentliche Angaben und die letzten Uploads: `co youtube list @YouTube`.

### Brauche ich einen MCP-Server für YouTube?

Nein. `co youtube` ist ein gewöhnlicher Befehl. `co youtube --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für YouTube?

Ja, `co-google`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co youtube` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Referenz zu co youtube](/cli/youtube)
- [Referenz zu co tiktok](/cli/tiktok)
- [Claude Code oder Codex mit Google Drive verbinden](/guides/claude-code-google-drive)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen.
