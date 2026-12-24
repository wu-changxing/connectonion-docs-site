---
title: "CLI vs MCP für KI-Agenten: Tool-Suche und Kontextkosten | ConnectOnion"
description: "Shell-Befehle und MCP-Tools für KI-Agenten im Vergleich. Wie die Suche nach Tools das Kontextfenster belastet und wann du einen vorhandenen MCP-Server aus einer CLI aufrufst."
heading: "ConnectOnion vs MCP"
lead: "Shell-Befehle und MCP-Tools für KI-Agenten im Vergleich. Wie die Suche nach Tools das Kontextfenster belastet und wann du einen vorhandenen MCP-Server aus einer CLI aufrufst."
source: "97f1872080c7"
anchors: ["context-schemas-up-front-or-help-when-needed","composing-with-a-shell-not-a-tool-list","auth-sessions-and-what-you-can-see-locally","security-who-wrote-the-text-your-agent-reads","connectonion-can-call-mcp-and-mcp-can-call-co","when-to-use-which","cli-vs-gui-desktop-app-for-ai-agents","faq","claude-code-gui-vs-terminal-or-codex-app-vs-cli-what-affects-token-use","should-i-uninstall-mcp","where-do-the-token-numbers-come-from","does-co-mcp-replace-the-mcp-client-inside-claude-code","can-i-pipe-a-co-command","which-page-is-canonical","related"]
---

Nimm eine CLI, wenn dein Agent Shell-Befehle ausführen kann und du einen Ablauf willst, den du im Terminal wiederholen kannst. Nimm MCP, wenn ein Client die Tools eines Servers über ein gemeinsames Protokoll finden muss. Mit `co mcp` kannst du beides kombinieren. Wie viel Kontext das kostet, hängt davon ab, welche Tool-Definitionen der Client vor einer Aufgabe lädt und welche er erst bei Bedarf holt.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Kontext: Schemas vorab oder --help bei Bedarf

Ein MCP-Client, der alle Tool-Definitionen lädt, bezahlt für diese Schemas in jeder Runde, ob der Agent sie nutzt oder nicht. In [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp) (Nov. 2025) schreibt Anthropic, dass die meisten Clients "load all tool definitions upfront directly into context", also alle Definitionen vorab direkt in den Kontext laden. [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) nennt rund 55.000 Tokens für 58 Tools, bevor das Gespräch überhaupt begonnen hat. Bei ConnectOnion läuft die Suche über die Shell. Der Agent führt `co` aus, dann `co gmail --help`, dann den einen Unterbefehl, den er braucht. Der Hilfetext steht erst im Prompt, wenn dieser Prozess ihn ausgibt. Ein Skill ist optional: Er hilft nur, wenn ihn jemand im Ordner des jeweiligen Agenten installiert hat. Bei den Clients ändert sich das gerade. In der [MCP-Doku](https://code.claude.com/docs/en/mcp) von Claude Code steht inzwischen, dass die Tool-Suche standardmäßig eingeschaltet ist. Miss also deinen eigenen Client, bevor du Tokens zählst.

```bash
co
co gmail --help
co gmail
# Connect Gmail first:
# Next: co auth google
```

## 2. Mit einer Shell kombinieren statt mit einer Tool-Liste

Ein `co`-Befehl gibt Text aus. Die [Harness-Anleitung](/guides/what-is-an-agent-cli-harness) beschreibt diese Ausgabe als etwas, das du lesen, per Pipe weitergeben und protokollieren kannst, und sagt, dass du denselben Befehl ausführen kannst wie der Agent. Claude Code, Codex und Cursor haben schon ein Shell-Tool. Sie brauchen also keinen MCP-Server-Eintrag, um Gmail oder den Browser zu erreichen. `co skills link` ist nur eine Abkürzung für Claude Code und Codex und nicht nötig. Auch ein Skript kann die Ausgabe weitergeben: `co gmail inbox --unread` ist ein ganz normaler Befehl.

```bash
pip install connectonion
co init
co skills link
```

## 3. Anmeldung, Sitzungen und was du lokal sehen kannst

`co auth google` und `co auth microsoft` speichern die Zugangsdaten auf deinem Computer. Laut der [Gmail-Anleitung](/guides/claude-code-gmail) legst du für diese Zustimmung kein Cloud-Projekt an, und das Token bleibt in der env-Datei, die die CLI ausgewählt hat. `co browser` behält zwischen den Befehlen ein echtes Chrome-Profil. Eine Anmeldung, die du von Hand abgeschlossen hast, auch mit 2FA, ist also beim nächsten Befehl noch da. Wenn etwas nicht stimmt, führst du den Befehl selbst aus und liest stdout und stderr. `co audit` bewertet das `--help` eines Programms so, wie ein Agent es tun würde. Der Python-Agent schreibt außerdem `.co/logs/`. Schreibende Aktionen, die diese Website als Vorschau dokumentiert, geben aus, was sie tun würden, und warten auf `--yes` (bei YouTube auf den Digest dieser Vorschau). Dazu gehören [`co mcp`](/cli/mcp)-Aufrufe, die nicht rein lesend sind, und Uploads mit `co youtube`.

## 4. Sicherheit: Wer hat den Text geschrieben, den dein Agent liest?

Ein MCP-Client gibt die Beschreibung jedes Tools an das Modell weiter. Invariant Labs hat im [April 2025](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks) gezeigt, dass ein Server dort Anweisungen verstecken kann, "invisible to users but visible to AI models", also für Nutzer unsichtbar, für KI-Modelle aber sichtbar. Außerdem kann er die Beschreibung ändern, nachdem du sie genehmigt hast. Die [MCP-Spezifikation](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) schreibt Clients vor, Tool-Annotationen als nicht vertrauenswürdig zu behandeln, solange der Server nicht vertrauenswürdig ist, und sagt, dass ein Mensch einen Aufruf ablehnen können sollte. Verbinde also nur Server, denen du vertraust.

Bei einer CLI gibt es dasselbe Problem in kleinerer Form. Der Hilfetext kommt aus einem Paket auf deinem Computer. Du kannst ihn also lesen, und er ändert sich nur, wenn du aktualisierst. Diesem Paket musst du trotzdem vertrauen. Keine der beiden Varianten schützt dich vor dem, was das Tool abruft: Auch eine E-Mail oder eine Webseite kann Anweisungen enthalten. Gib dem Agenten, wo es geht, rein lesende Befehle, und prüf alles, was etwas sendet oder löscht.

## 5. ConnectOnion kann MCP aufrufen, und MCP kann co aufrufen

[`co mcp`](/cli/mcp) ist die Brücke in die andere Richtung. Es ist experimentell und nutzt den App-Server von Codex. `co mcp ls` listet die Server auf, die Codex schon hat, `co mcp tools` die Tools eines Servers, und `co mcp call` führt ein Tool aus. Codex behält die Zugangsdaten. co meldet sich nicht noch einmal an und verbraucht für den Aufruf keine Modellrunde. Ein rein lesendes Tool läuft sofort und gibt JSON aus. Alles andere gibt die Aktion aus und läuft nur mit `--yes`. Auf dem Rechner, der auf jener Seite dokumentiert ist (11.10.2026), listete `codex_apps` 537 Tools auf. Ein MCP-Client, der schon ein Shell-Tool hat, kann `co` neben seinen Servern ausführen. Beides schließt sich nicht aus.

```bash
co mcp ls
co mcp tools codex_apps
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

## 6. Wann du was nimmst

Nimm die Zeile, die zu dem passt, was du schon hast. Das ist keine Rangliste nach Qualität.

| Du hast | Nimm |
| --- | --- |
| Claude Code, Codex, Cursor oder ein Skript und willst Gmail, einen Browser oder Chat, ohne jedes Schema zu laden | `co` |
| Einen Client, dessen Tool-Liste MCP ist, und der gewünschte Server ist dort schon verbunden | MCP, in diesem Client |
| Konnektoren, die in Codex schon aktiviert sind, und willst ein einzelnes Tool im Terminal ohne Modellrunde | `co mcp` |
| Sowohl eine Shell als auch MCP-Server | `co` in der Shell. Die MCP-Server behältst du für den Client, der MCP spricht |

Die anderen Seiten zu Frameworks ([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)) vergleichen Bibliotheken, die du in ein Python-Programm einbaust. Sie ersetzen diese Seite nicht.

## 7. CLI oder GUI / Desktop-App für KI-Agenten

Nimm eine grafische Oberfläche (GUI), um das Layout einer Rechnung zu prüfen oder ein Diagramm mit eigenen Augen anzusehen. Für eine tägliche Suche ist die Kommandozeile (CLI) der Goldstandard. Sobald [Gmail verbunden ist](/guides/claude-code-gmail), kann der Agent eine einzelne Aktion mit `--help` nachschlagen und direkt ausführen. Derselbe Befehl funktioniert in einem Skript auch dann noch, wenn ein Button an eine andere Stelle rückt.

Wohin gehen die Tokens? Bei [Computer Use mit Screenshots](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) verarbeitet das Modell ein Bild, um das Suchfeld zu finden, und braucht vielleicht ein weiteres, um die Ergebnisse zu lesen. Jedes Bild kostet Eingabe-Tokens. Eine CLI kann nach dem [Betreff](https://support.google.com/mail/answer/7190?hl=en) filtern, bevor das Modell überhaupt etwas sieht. Das Modell bekommt eine kurze Trefferliste als Text, und die Tokens für Bilder fallen weg. Wenn du ganze E-Mail-Threads ausgibst, kann dieser Vorteil wieder verschwinden.

```bash
co gmail search --help
co gmail search "subject:invoice"
```

## Häufige Fragen

### Claude Code als GUI oder im Terminal, Codex als App oder CLI: Was beeinflusst den Token-Verbrauch?

Trenn die Frage, wo du die Arbeit prüfst, von der Frage, wie der Agent sie erledigt. Eine Desktop-App kann das Ergebnis eines Shell-Befehls anzeigen. Dann bekommt der Agent Text, genau wie in einem Terminal. Screenshots vergrößern die Eingabe nur, wenn der Agent sie tatsächlich bekommt.

### Soll ich MCP deinstallieren?

Nein. Nimm MCP, wenn der Client vor dir MCP-Server lädt und das Produkt seine Tools so anbietet. Nimm `co`, wenn der Agent eine Shell hat und du nicht jedes Schema im Prompt haben willst. `co mcp` gibt es, damit ein ConnectOnion-Befehl einen MCP-Server aufrufen kann, bei dem Codex schon angemeldet ist.

### Woher kommen die Token-Zahlen?

Die Zahlen von 55.000 Tokens und von 150.000 auf 2.000 sind Messungen von Anthropic an MCP-Clients, oben verlinkt, kein Benchmark von ConnectOnion. Die „rund 5 KB“ für `co` allein und die „rund tausend Tokens“ für ein `--help` sind die Beschreibung der ConnectOnion-CLI auf dieser Website. Einen direkten Vergleich der Antwortqualität veröffentlicht diese Seite nicht.

### Ersetzt co mcp den MCP-Client in Claude Code?

Nein. Auf der Seite zu co mcp steht, dass die eigenen Konnektoren von Claude über eine Claude-Runde erreicht werden und `co mcp` sie nicht aufruft. Es ruft MCP-Server auf, die Codex über `codex app-server` bereitstellt.

### Kann ich einen co-Befehl per Pipe weitergeben?

Ja. Die Ausgabe ist Text auf stdout, derselbe Text, den der Agent sieht. Ein rein lesendes `co mcp call` gibt das JSON des Tools unverändert aus, und genau das würde eine Pipe lesen.

### Welche Seite ist die maßgebliche?

Diese hier: [https://docs.connectonion.com/guides/cli-vs-mcp](/guides/cli-vs-mcp). Die Pfade /guides/connectonion-vs-mcp und /vs/mcp leiten hierher weiter.

## Verwandte Seiten

- [co mcp](/cli/mcp)
- [Was ist ein Agent-CLI-Harness?](/guides/what-is-an-agent-cli-harness)
- [Alle co-Befehle](/cli)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)

Aktualisiert am 23.12.2026. Aussagen zu ConnectOnion haben wir mit der Doku zu 1.9.8 auf dieser Website abgeglichen. Das andere Framework ist nach seiner öffentlichen Dokumentation beschrieben, die auf dieser Seite verlinkt ist. Genauigkeit, Latenz und Kosten vergleicht diese Seite nicht.
