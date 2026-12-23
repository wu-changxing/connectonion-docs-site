---
title: "OpenAI Skydive vs CLI: Token-Kosten bei der App-Automatisierung"
description: "Vergleiche ein Live-Video vom Desktop mit dem gefilterten Ergebnis eines Befehls. Probier ein Gmail-Beispiel aus und entscheide, wann du Skydive am Bildschirm lenkst oder ein Skript für dein Team speicherst."
heading: "Skydive vs CLI: Was muss das Modell sehen?"
lead: "Vergleiche ein Live-Video vom Desktop mit dem gefilterten Ergebnis eines Befehls. Probier ein Gmail-Beispiel aus und entscheide, wann du Skydive am Bildschirm lenkst oder ein Skript für dein Team speicherst."
source: "928f1b0ce921"
anchors: ["skydive-vs-command-line-where-the-tokens-go","give-a-coding-agent-access-to-the-apps-it-needs","build-the-recurring-workflow-at-the-command-line","faq","what-is-openai-skydive","how-to-use-skydive-with-someone-supervising","what-are-the-skydive-alternatives-for-app-automation","skydive-vs-codex-or-skydive-vs-claude-for-inbox-work","skydive-vs-muse-or-skydive-vs-duet-for-a-team-workflow","how-do-skydive-pricing-and-usage-limits-work","is-the-command-line-cheaper-in-tokens-than-computer-use","related"]
---

Angenommen, du willst die neueste ungelesene E-Mail prüfen. Ein Befehl kann das Ergebnis auf einen Eintrag aus dem Posteingang begrenzen, bevor das Modell etwas sieht. Bei wiederkehrenden Aufgaben macht diese Kontrolle über den Prompt die CLI zu unserer ersten Wahl, um Tokens zu sparen. Wenn du ein Layout sehen und nebenbei anpassen musst, ist der Bildschirm selbst nützlicher Kontext.

## 1. Skydive vs Kommandozeile: wohin die Tokens gehen

[OpenAI beschreibt](https://openai.com/index/meet-skydive/), wie Skydive ein Live-Video des gesamten Desktops an das Modell überträgt, auch während es klickt und tippt. Sprache fügt einen Strom von Audio-Tokens hinzu. Bei Pro und Business Premium zehrt Skydive von dem Kontingent, das es sich mit ChatGPT Work und Codex teilt. [Zuhören im Hintergrund zählt auch bei Stille](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows). Dieses Kontingent sagt dir, wann du an ein Limit stoßen könntest. Es sagt dir nicht, wie viele Tokens ein Blick in den Posteingang kostet.

Mit einer Shell schreibt das Modell einen kurzen Befehl. Der Computer kann lokal suchen, sortieren und Zeilen verwerfen, bevor das Modell das Ergebnis sieht. Probier das in einer Unix-Shell aus, in der [ConnectOnion installiert](/quickstart) ist. Der Befehl durchsucht die Befehlsliste, ohne deinen Posteingang zu öffnen. Die einzige Zeile, die der Agent zurückbekommt, sollte `co gmail inbox List recent inbox emails, numbered for read/reply.` lauten.

```bash
co commands | grep '^co gmail inbox '
```

## 2. Einem Coding-Agenten Zugriff auf die nötigen Apps geben

Eine Shell allein kann deinen Posteingang nicht lesen. Sobald du [Gmail verbunden](/guides/claude-code-gmail) hast, kann derselbe Agent mit `co gmail inbox --unread -n 1` einen einzelnen ungelesenen Eintrag abrufen. Du bekommst höchstens einen Nachrichteneintrag und die Angaben zur Liste. Wenn der Eintrag wichtig aussieht, liest du diese Nachricht mit der [Gmail-CLI](/cli/gmail) über ihre ID. Sonst bleibt der Text aus dem Prompt heraus.

Wähl den engsten Befehl, den dein Konto zulässt.

| Aufgabe | Befehl und Zugriff |
| --- | --- |
| Eine Datei finden oder die Meetings des Tages prüfen | [`co gdrive search invoice`](/guides/claude-code-google-drive) durchsucht Dateinamen. [`co gcalendar today`](/guides/claude-code-google-calendar) listet die heutigen Termine auf. |
| Den Posteingang eines Bots prüfen | [`co feishu`](/guides/claude-code-feishu) und `co lark` nutzen das [offizielle Bot-SDK](https://github.com/larksuite/oapi-sdk-python). Sie arbeiten über den eingerichteten Bot. |
| Lokale Chats lesen | [`co wechat`](/guides/claude-code-wechat) gibt es nur für macOS und nur lesend. Du kannst Chats auflisten, lesen, durchsuchen und Kontakte nachschlagen. Du kannst nicht senden, antworten oder löschen. |
| Einen WhatsApp-Posteingang verknüpfen | [`co whatsapp`](/guides/ai-agent-whatsapp) fügt ein verknüpftes Gerät hinzu. Nimm eine separate Nummer. Lies die [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy), bevor du Nachrichten automatisierst. Verstöße können dich den Zugang kosten. |

## 3. Den wiederkehrenden Ablauf auf der Kommandozeile bauen

Ein Forward Deployed Engineer (FDE) bei einem Großhändler könnte damit anfangen, jemandem aus der Sachbearbeitung beim Abgleich von Bestellungen per E-Mail mit einem internen ERP zuzusehen. Wenn das ERP weder API noch CLI hat, probier Skydive aus, während diese Person zusieht. Sie kann zeigen, welche Bestellung eine Korrektur ist, und vor einer Änderung eingreifen.

Für den täglichen Lauf baust du eine rein lesende Bestellabfrage auf einer freigegebenen internen Datenquelle. Sie bekommt eine Bestell-ID und gibt den Status zurück. Hier verdient sich die CLI ihren Platz als technischer Standard.

- **Atomar.** Teste die Bestellabfrage getrennt von der Suche im Posteingang.
- **Extrem sparsam mit Tokens.** Vergleiche die Datensätze lokal und zeig dem Modell nur die Abweichungen.
- **`--help` ist der Prompt.** Der Agent kann Argumente und Beispiele genau dann abfragen, wenn er sie braucht.
- **Die CLI selbst ist ausführbarer Code.** Speichere die getesteten Befehle in einem Skript. Prüf den Diff, versioniere es, führ es noch einmal mit einer bekannten Bestellung aus und plane es ein.

Eine Folge von Klicks in einer Live-Sitzung hinterlässt der nächsten Person im Team keinen ausführbaren Ablauf. Mit einem eingecheckten Skript lässt sich die Ausnahme nachstellen und die Abgleichsregel an einer einzigen Stelle ändern.

## Häufige Fragen

### Was ist OpenAI Skydive?

Eine [ChatGPT-Desktop-Oberfläche für Mac und Windows](https://learn.chatgpt.com/docs/features/skydive). Du kannst sprechen oder tippen, während es durch Apps navigiert, und es lenken, während du zusiehst.

### Wie nutze ich Skydive unter Aufsicht?

Aktualisiere ChatGPT, wähl Skydive neben deinem Profil und folge den Berechtigungsabfragen. Lass dir zuerst die Schaltfläche zum Exportieren zeigen, bevor du es klicken lässt. Mit Stop beendest du die Aufgabe. Die Anforderungen an Konto und System stehen in der [Einrichtungsanleitung von OpenAI](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows).

### Welche Alternativen zu Skydive gibt es für die App-Automatisierung?

Wenn es um den Zugriff auf Daten geht, gibt [ConnectOnion](https://github.com/openonion/connectonion) als Open-Source-Alternative Agenten Shell-Befehle. Die Abfrage des Posteingangs oben deckt es ab. Bei einer visuellen Entscheidung, etwa wo ein Diagramm auf eine Folie passt, sollte weiter ein Mensch auf den Bildschirm sehen.

### Skydive vs Codex oder Skydive vs Claude für den Posteingang?

Für eine wiederkehrende Zusammenfassung gibst du [Codex](/guides/connect-codex-to-apps) oder [Claude Code](/guides/connect-claude-code-to-apps) einen getesteten Befehl, der die relevanten Mails zurückgibt. Nimm Skydive, wenn du eine einmalige Änderung am Layout des Posteingangs lenken willst.

### Skydive vs Muse oder Skydive vs Duet für einen Team-Ablauf?

Mach mit jedem Tool denselben Übergabetest. Kann jemand aus deinem Team die Bestellprüfung danach mit einer neuen ID wiederholen und genau nachsehen, was ins Modell ging? Wenn dir das wichtig ist, leg die Abfrage in einem Skript ab, egal welchen Assistenten du nutzt.

### Wie funktionieren Preise und Nutzungslimits bei Skydive?

Welche Tarife infrage kommen, steht in [OpenAIs Übersicht zum Zugang](https://learn.chatgpt.com/docs/features/skydive), geteilte Nutzung und Guthaben erklärt [das Help Center](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows). Ist die enthaltene Nutzung aufgebraucht, kann eine Aufgabe mit verfügbarem Guthaben weiterlaufen.

### Braucht die Kommandozeile weniger Tokens als Computer Use?

Das kann sein. Lokales Filtern hält unwichtige Daten aus dem Prompt heraus. Wer das ganze Postfach in den Kontext kippt, kann diesen Vorteil zunichtemachen. Für diese Aufgabe haben wir keinen gemessenen Token-Vergleich.

## Verwandte Seiten

- [CLI vs MCP](/guides/cli-vs-mcp)
- [Was ist ein Agent-CLI-Harness?](/guides/what-is-an-agent-cli-harness)

Aktualisiert am 23.12.2026. Befehle mit ConnectOnion 1.9.8 abgeglichen. Das Beispiel mit der Befehlsliste läuft ohne verbundenes Konto.
