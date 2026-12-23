---
title: "Dateiformate für Prompts: md, txt, yaml, json | ConnectOnion"
description: "Verwende ein beliebiges Textformat. ConnectOnion liest einfach den Inhalt. So nutzt du Prompt-Dateien in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "Dateiformate für Prompts"
source: "63fcd6c96202"
anchors: ["why-this-matters","format-details"]
---

Verwende ein beliebiges Textformat. ConnectOnion liest einfach den Inhalt.

Das Wichtigste

ConnectOnion wertet keine Formate aus. Es liest nur den Text und gibt ihn an das LLM weiter. Nimm das Format, das deinem Team am besten passt.

Unterstützte Formate

```python
# All of these work - ConnectOnion just reads the text content:

agent = Agent("bot", system_prompt="""You are helpful...""")     # Direct string
agent = Agent("bot", system_prompt="prompts/assistant.md")       # Markdown
agent = Agent("bot", system_prompt="prompts/assistant.txt")      # Plain text
agent = Agent("bot", system_prompt="prompts/assistant.yaml")     # YAML
agent = Agent("bot", system_prompt="prompts/assistant.json")     # JSON
agent = Agent("bot", system_prompt="prompts/assistant")          # No extension
```

## Warum das wichtig ist

- ✓**Keine Bindung:** Nimm jedes Format, das dein Team ohnehin bevorzugt
- ✓**Zukunftssicher:** Neue Formate funktionieren automatisch, ohne Codeänderung
- ✓**Einfach:** Kein aufwendiges Parsen, keine Schemas, keine Konverter

## Die Formate im Detail

- .md Markdown: am besten lesbar, mit Überschriften und Listen
- .txt Reiner Text: einfach und überall nutzbar
- .yaml YAML: gut für strukturierte Metadaten neben dem Prompt-Text
- .json JSON: maschinenlesbar, leicht per Programm zu erzeugen
- (ohne) Keine Endung: jede Textdatei funktioniert
