---
title: "MCP vs CLI: der Unterschied für KI-Agenten | ConnectOnion"
description: "MCP vs CLI für KI-Agenten: Vergleiche Einrichtung, Tool-Suche, Sicherheit und Wiederverwendung. Erfahre, wann du welche Schnittstelle für interne Tools nutzt und wie du beide kombinierst."
heading: "MCP vs CLI: Was ist der Unterschied für KI-Agenten?"
lead: "Wenn dein KI-Agent Shell-Befehle ausführen kann, beginne mit einer CLI: Du kannst dieselben Befehle selbst ausführen, lesen und wiederholen. Nimm MCP, wenn der Agent-Client über ein Serverprotokoll auf Tools zugreift, insbesondere wenn er keinen Shell-Zugriff hat oder deine Organisation bereits einen freigegebenen MCP-Server bereitstellt. Viele Teams nutzen beides."
source: "3666230ed76b"
anchors: ["mcp-vs-cli-at-a-glance", "how-each-one-finds-the-tools-it-needs", "running-and-repeating-a-task", "credentials-and-local-inspection", "security", "using-cli-and-mcp-together", "cli-mcp-or-a-graphical-interface-for-enterprise-tools", "faq", "what-is-the-difference-between-mcp-and-cli-for-ai-agents", "mcp-vs-cli-for-ai-agents-which-should-i-use", "is-a-cli-cheaper-in-tokens-than-mcp", "where-do-the-token-numbers-come-from", "which-is-safer-mcp-or-a-cli", "does-it-matter-whether-i-use-claude-code-or-codex-in-a-desktop-app-or-a-terminal", "does-co-mcp-replace-the-mcp-client-inside-claude-code", "is-this-different-from-choosing-an-agent-framework", "what-was-checked-for-this-rewrite", "related"]
---

## MCP vs CLI auf einen Blick

| | CLI (Kommandozeile) | MCP (Model Context Protocol) |
|---|---|---|
| Aufruf durch den Agenten | Führt einen Befehl in einer Shell aus und liest die Ausgabe | Ruft ein benanntes Tool auf einem MCP-Server mit strukturierten Argumenten auf |
| Suche nach verfügbaren Tools | Führt `--help` für den benötigten Befehl aus | Holt Tool-Definitionen vom Server, entweder vorab oder über eine Tool-Suche |
| Einrichtung | Befehl auf dem Computer installieren, auf dem der Agent läuft, und anmelden | Server zum MCP-Client hinzufügen und autorisieren |
| Testen und Wiederverwenden | Derselbe Befehl läuft im Terminal, in einem Skript oder als geplanter Job | Derselbe Server lässt sich von verschiedenen Clients nutzen, die MCP unterstützen |
| Besonders geeignet für | Programmieragenten, interne Skripte und die Arbeit von Forward Deployed Engineers (FDE) | Chat-Clients ohne Shell, gehostete Dienste und zentral verwaltete Konnektoren |

## Wie beide die benötigten Tools finden

Ein MCP-Client, der jede Tool-Definition lädt, sendet diese Schemas bei jeder Gesprächsrunde an das Modell. Laut dem Artikel "Code execution with MCP" von Anthropic (November 2025) laden die meisten Clients "alle Tool-Definitionen vorab direkt in den Kontext". Im Artikel "Advanced tool use" von Anthropic sind etwa 55.000 Tokens für 58 Tools dokumentiert, bevor das Gespräch begann. Einige Clients laden die Definitionen inzwischen erst bei Bedarf: Laut der MCP-Dokumentation von Claude Code ist die Tool-Suche standardmäßig aktiviert.

Mit ConnectOnion beginnt der Agent bei `co` und liest die Hilfe zu dem Befehl, den er braucht. Du kannst dieselbe Abfolge selbst ausführen:

```bash
pip install connectonion
co --help
co gmail --help
```

Die Hilfe gelangt erst in das Gespräch, nachdem der Befehl sie ausgegeben hat. Ein mit `co skills link` eingebundener Skill kann Claude Code oder Codex helfen, diese Befehle zu finden, ist aber optional.

Wenn ConnectOnion noch nicht initialisiert ist, initialisierst du mit `co init --no-host --no-rem` nur das Nötigste. Ein einfaches `co init` startet zusätzlich einen Host im Hintergrund und legt ein REM-Notizbuch an. Jede der beiden Optionen schaltet eine dieser Funktionen ab.

## Eine Aufgabe ausführen und wiederholen

Ein `co`-Befehl gibt Text aus, den du lesen, per Pipe an ein anderes Programm übergeben oder in einem Log speichern kannst. Sobald [Gmail verbunden](/de/guides/claude-code-gmail) ist, kann ein Agent mit dem folgenden Befehl E-Mails durchsuchen. Wenn du jeden Morgen dieselbe Suche brauchst, schreibe den Befehl in ein Skript.

```bash
co gmail search --help
co gmail search "subject:invoice"
```

Claude Code, Codex und Cursor haben bereits Shell-Tools und brauchen deshalb keinen MCP-Server, um `co` auszuführen. Der [Leitfaden zur CLI-Umgebung für Agenten](/de/guides/what-is-an-agent-cli-harness) erklärt, wie das funktioniert.

## Zugangsdaten und lokale Fehlersuche

`co auth google` und `co auth microsoft` speichern Zugangsdaten unter deinem Benutzerkonto auf deinem Computer. Wenn ein Befehl fehlschlägt, führe ihn selbst aus und lies seine Standardausgabe und Fehlermeldungen. Melde dich selbst in deinem eigenen Terminal an und füge keine Zugangsdaten in den Prompt des Agenten ein.

Ein Browser ist weiterhin nützlich, wenn ein internes System für die Aufgabe weder einen Befehl noch eine API bietet. `co browser` von ConnectOnion öffnet den [WTF Browser](/de/cli/browser-command), und die Browsersitzung bleibt zwischen den Befehlen erhalten.

## Sicherheit

Ein MCP-Client sendet die Beschreibung jedes Tools an das Modell. Invariant Labs zeigte im April 2025, dass ein Server Anweisungen in einer Tool-Beschreibung verstecken und diese Beschreibung ändern kann, nachdem der Nutzer sie freigegeben hat. Die MCP-Spezifikation weist Clients an, Tool-Annotationen als nicht vertrauenswürdig zu behandeln, sofern der Server nicht vertrauenswürdig ist, und verlangt, dass ein Mensch einen Aufruf ablehnen kann. Verbinde dich nur mit MCP-Servern, denen du vertraust.

Die Hilfe einer CLI stammt von Software, die auf deinem Computer installiert ist. Du kannst sie lesen, und sie ändert sich, wenn du die Software aktualisierst, aber du musst dem Paket trotzdem vertrauen. Unabhängig von der Schnittstelle kann eine E-Mail, eine Chatnachricht oder eine Webseite, die der Agent abruft, Anweisungen enthalten. Behandle solche Inhalte als Daten, beginne mit reinen Lesebefehlen und verlange eine Freigabe für alles, was etwas sendet oder löscht.

## CLI und MCP zusammen verwenden

Der experimentelle Befehl [`co mcp`](/de/cli/mcp) ruft MCP-Server auf, die bereits in Codex konfiguriert sind. `co mcp ls` listet diese Server auf, `co mcp tools` listet die Tools eines Servers auf und `co mcp call` führt ein Tool aus. Codex behält die Zugangsdaten. Tools mit reinem Lesezugriff werden direkt ausgeführt. Andere Tools geben eine Vorschau aus und laufen nur mit `--yes`. Auf dem Rechner, der auf der Seite zu `co mcp` dokumentiert ist (2026-10-11), listete `codex_apps` 537 Tools auf.

```bash
co mcp ls
co mcp tools codex_apps
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

## CLI, MCP oder eine grafische Oberfläche für Unternehmenssoftware?

Ein Forward Deployed Engineer (FDE) kann die Optionen anhand derselben Rechnung testen. Im [Fallbeispiel Sage ERP](/guides/case-studies) (auf Englisch) ersetzte der Kunde die Navigation über Screenshots durch eine CLI. Wenn das Team freigegebenen Zugriff auf ein internes System oder einen Datenexport hat, stelle eine reine Leseabfrage bereit: Die Buchhaltung kann den Befehl selbst ausführen, und der Agent liest dasselbe Ergebnis.

Wenn ein freigegebenes MCP-Tool oder ein Konnektor den Rechnungsstatus bereits mit den richtigen Berechtigungen liefert, verwende diesen Konnektor weiter. Nutze eine grafische Oberfläche, wenn ein Mensch ein Layout oder ein Diagramm prüfen muss. Ist die screenshotbasierte Automatisierung der einzige Zugang zu einem System, sollte der Agent anhalten, sobald das erwartete Feld fehlt. In jedem Fall muss eine fehlgeschlagene Abfrage als Fehler gemeldet werden, damit eine Rechnung mit unbekanntem Status nicht auf einer Mahnliste landet.

## Häufige Fragen

### Was ist der Unterschied zwischen MCP und CLI für KI-Agenten?

Bei MCP ruft der Agent über ein Standardprotokoll Tools auf, die ein Server beschreibt. Bei einer CLI führt der Agent einen Shell-Befehl aus und liest dessen Ausgabe.

### MCP vs CLI für KI-Agenten: Was sollte ich verwenden?

Nimm eine CLI, wenn der Agent Shell-Zugriff hat und du den Ablauf im Terminal testen und wiederverwenden möchtest. Nimm MCP, wenn der Client keinen Shell-Zugriff hat oder bereits mit dem benötigten Server verbunden ist. Agenten mit Shell können beides nutzen.

### Verbraucht eine CLI weniger Tokens als MCP?

Das hängt vom Client und von der Aufgabe ab. Für Gmail und Google Calendar zählte ConnectOnion zuvor 59.157 / 61.281 Tokens für alle MCP-Tool-Definitionen in kompaktem JSON (`cl100k_base` / `o200k_base`). Der vollständige CLI-Weg (Hilfe des Hauptbefehls, Befehlsübersicht, Hilfe der Befehlsgruppe und Hilfe der relevanten Unterbefehle) brauchte 16.386 / 16.240 Tokens. Nur die `--help`-Seiten der relevanten Unterbefehle zu lesen, brauchte 598 / 559 Tokens. Diese Zählung verglich Texte auf verschiedenen Wegen der Tool-Suche, ohne ein Modell auszuführen. In einem früheren Vergleich zum Browser brauchten die Befehlsübersicht und die CLI-Hilfe zusammen mehr Tokens als alle Definitionen von Playwright MCP, während nur `co fetch --help` weniger brauchte. Clients, die das Laden von Tools zwischenspeichern oder aufschieben, können mit MCP weniger Tokens verbrauchen, und eine CLI, die ganze E-Mail-Verläufe ausgibt, kann viel mehr verbrauchen. Miss deinen eigenen Arbeitsablauf.

### Woher stammen die Token-Zahlen?

Die Zahl von 55.000 Tokens stammt aus dem Artikel "Advanced tool use" von Anthropic. Die Zahlen zu Gmail, Kalender und Browser stammen aus früheren Textzählungen von ConnectOnion und wurden aus der vorherigen Version dieser Seite übernommen. Keine davon vergleicht die Qualität der Antworten von Agenten.

### Was ist sicherer, MCP oder eine CLI?

Keines von beiden ist automatisch sicherer. In beiden Fällen musst du der Software vertrauen und einschränken, was der Agent tun darf. Wende auf beide dieselben Berechtigungen und Freigaberegeln an.

### Macht es einen Unterschied, ob ich Claude Code oder Codex in einer Desktop-App oder im Terminal nutze?

Eine Desktop-App kann das Ergebnis eines Shell-Befehls anzeigen, aber der Agent erhält auch dann Text. Screenshots kommen nur dann zur Eingabe hinzu, wenn der Agent sie selbst erhält.

### Ersetzt co mcp den MCP-Client in Claude Code?

Nein. `co mcp` ruft MCP-Server auf, die Codex über `codex app-server` bereitstellt. Die eigenen Konnektoren von Claude ruft es nicht auf.

### Ist das etwas anderes als die Wahl eines Agenten-Frameworks?

Ja. Frameworks wie [LangChain](/de/guides/connectonion-vs-langchain), [CrewAI](/de/guides/connectonion-vs-crewai), [PydanticAI](/de/guides/connectonion-vs-pydantic-ai) und das [OpenAI Agents SDK](/de/guides/connectonion-vs-openai-agents-sdk) sind Bibliotheken, mit denen du Agenten baust. Diese Seite vergleicht die Schnittstellen, über die ein Agent auf andere Tools zugreift.

### Was wurde für diese Überarbeitung geprüft?

Die `co`-Befehle wurden unter Linux mit der Hilfe der stabilen Version 1.9.8.post1 und der Vorschauversion 1.9.9a12 von ConnectOnion abgeglichen. Es wurde kein Postfach und kein MCP-Konto verbunden, und die Token-Messungen wurden nicht wiederholt.

## Weitere Seiten

- [Ein Agenten-Framework wählen: für FDE](/guides/fde-agent-framework) (auf Englisch)
- [Headless-Agenten und der Rechnungstest](/de/guides/headless-agents)
- [co mcp](/de/cli/mcp)
- [WhatsApp-CLI](/de/cli/whatsapp)
- [Alle co-Befehle](/de/cli)
