---
title: "TikTok-CLI für Claude Code und Codex: was geht | ConnectOnion"
description: "co tiktok prüft eine Videodatei und die Beschreibung und gibt einen Postplan aus. Hochladen oder veröffentlichen kann es noch nicht. Was heute geht und wie du sicher postest."
heading: "Können Claude Code oder Codex auf TikTok posten? Was die CLI heute kann"
lead: "co tiktok prüft eine Videodatei und die Beschreibung und gibt einen Postplan aus. Hochladen oder veröffentlichen kann es noch nicht. Was heute geht und wie du sicher postest."
source: "f42f1fd0957a"
anchors: ["install-co","check-the-file-and-caption","ask-your-agent-for-captions","upload-it-yourself","faq","why-doesn39t-it-upload","can-it-read-views-or-comments","which-video-site-can-it-upload-to","is-there-an-official-tiktok-api","do-i-need-a-tiktok-mcp-server","is-there-a-skill-for-tiktok","related"]
---

Mit `co tiktok` noch nicht. Heute prüft der Befehl eine Videodatei und die Beschreibung und gibt einen Postplan aus. Er lädt kein Video hoch, speichert keinen Entwurf und veröffentlicht nichts. Claude Code oder Codex können die Beschreibung schreiben und den Plan prüfen. Das Video lädst du selbst in TikTok Studio hoch. `co tiktok` ist experimentell.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren

Dafür musst du dich nicht bei TikTok anmelden.

```bash
pip install connectonion
co init
co skills link
```

## 2. Datei und Beschreibung prüfen

Der Plan zeigt die Dateigröße, einen Fingerabdruck der Datei und die genaue Beschreibung. Sie darf bis zu 2.200 Zeichen haben. Der Kontoname wird nicht überprüft.

```bash
co tiktok post clip.mp4 --caption "Lantern launch day" --account @yourhandle
```

![co tiktok post gibt einen lokalen Plan aus und sagt, dass auf TikTok kein Entwurf, Upload oder Post erstellt wurde](/guides-img/tiktok.png)

## 3. Deinen Agenten nach Beschreibungen fragen

Zum Beispiel: „Schreib drei Beschreibungen mit weniger als 150 Zeichen für clip.mp4, lass mich eine auswählen und prüf sie dann mit co tiktok post.“

## 4. Selbst hochladen

Öffne TikTok Studio, wähl die Datei, füg die Beschreibung ein und leg fest, wer zusehen darf. Du siehst den fertigen Post, bevor er rausgeht.

```bash
co browser tab open tiktok --who me --for "upload one video"
co browser -t tiktok go_to https://www.tiktok.com/tiktokstudio/upload
```

## Häufige Fragen

### Warum lädt der Befehl nichts hoch?

Wir haben das Veröffentlichen mit einem echten Konto noch nicht so gründlich getestet, dass wir uns darauf verlassen würden. Bis dahin verweigert der Befehl es, auch mit `--confirm`.

### Kann er Aufrufe oder Kommentare lesen?

Nein.

### Auf welche Videoplattform kann ich hochladen?

YouTube. [co youtube](/guides/claude-code-youtube) lädt nach einer Vorschau hoch, und neue Videos sind standardmäßig privat.

### Gibt es eine offizielle TikTok-API?

TikTok hat eine Content Posting API. Apps müssen deren Prüfung bestehen, bevor sie öffentlich posten dürfen. `co tiktok` nutzt sie nicht.

### Brauche ich einen MCP-Server für TikTok?

Nein. `co tiktok` ist ein gewöhnlicher Befehl. `co tiktok --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für TikTok?

Ja, `co-tiktok`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co tiktok` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Referenz zu co tiktok](/cli/tiktok)
- [Mit Claude Code oder Codex auf YouTube hochladen](/guides/claude-code-youtube)
- [Einem KI-Agenten einen angemeldeten Browser geben](/guides/ai-agent-browser)

Aktualisiert am 23.12.2026. Den Postplan haben wir mit ConnectOnion 1.9.9a5 ausgeführt. Es wurde nichts hochgeladen.
