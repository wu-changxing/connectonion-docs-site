---
title: "Gedächtnis für KI-Agenten: Memory-Tool | ConnectOnion"
description: "Das Memory-Tool von ConnectOnion gibt Agenten ein dauerhaftes Gedächtnis über Sitzungen hinweg. Fakten, Vorlieben und Kontext liegen als Markdown-Dateien vor. Agenten lesen und schreiben sie automatisch als Tool."
heading: "Gedächtnissystem"
lead: "Gib deinen Agenten ein dauerhaftes Gedächtnis auf Markdown-Basis."
source: "20a727c7b375"
anchors: ["quick-start","what-is-memory","storage-strategy","installation","basic-usage","creating-a-memory-instance","adding-memory-to-an-agent","memory-methods","writememory","readmemory","listmemories","searchmemory","examples","example-1-customer-notes","example-2-project-tracker","example-3-research-assistant","example-4-multi-agent-shared-memory","advanced-patterns","memory-with-different-tools","custom-file-organization","regex-search-patterns","file-format","single-file-default","alice-notes","bob-notes","auto-split-to-directory","best-practices","1-use-descriptive-keys","2-structure-your-content","3-keep-memories-updated","4-search-before-creating","5-use-consistent-naming","limitations","storage","concurrency","search-performance","troubleshooting","memory-not-found","invalid-key-name","memory-file-not-created","customizing","related-documentation"]
---

## Schnellstart

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent(
    name="assistant",
    system_prompt="You are a helpful assistant with memory.",
    tools=[memory]
)

# Agent can now remember things
agent.input("Remember that Alice prefers email communication")
agent.input("What do I know about Alice?")
```

## Was ist Memory?

Memory ist ein einfacher, dateibasierter Speicher für deine Agenten:

- **Dauerhafter Speicher**: Informationen über Sitzungen hinweg speichern
- **Abruf über Schlüssel**: Informationen mit einem bestimmten Schlüssel abrufen
- **Regex-Suche**: Alle Erinnerungen mit Mustern durchsuchen
- **Markdown-Format**: Wissen in einem Format ordnen, das Menschen gut lesen können

### So wird gespeichert

Erinnerungen liegen anfangs in einer einzigen Datei `memory.md`. Wird sie länger als 3000 Zeilen, teilt sie sich automatisch in einen Ordner mit je einer eigenen `.md`-Datei pro Schlüssel auf.

## Installation

Memory ist in ConnectOnion enthalten:

```bash
pip install connectonion
```

## Grundlegende Verwendung

### Eine Memory-Instanz erstellen

```python
from connectonion import Memory

# Default (creates memory.md)
memory = Memory()

# Custom file path
memory = Memory(memory_file="agent_knowledge.md")

# Legacy: directory structure (creates directory immediately)
memory = Memory(memory_dir="agent_knowledge")
```

### Einem Agenten Memory geben

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent("assistant", tools=[memory])
```

Jetzt hat dein Agent Zugriff auf 4 Memory-Methoden:

- write_memory(key, content)- Informationen speichern oder aktualisieren
- read_memory(key)- Informationen abrufen
- list_memories()- Alle gespeicherten Erinnerungen anzeigen
- search_memory(pattern)- Mit Regex suchen

## Memory-Methoden

### write_memory

Informationen im Gedächtnis speichern:

```python
memory.write_memory("alice-notes", "Alice prefers email\nAlice works at TechCorp")
# Returns: "Memory saved: alice-notes"
```

**Schlüssel werden bereinigt:** Erlaubt sind nur Buchstaben, Ziffern, Bindestriche und Unterstriche. Alles wird in Kleinbuchstaben umgewandelt.

### read_memory

Gespeicherte Informationen abrufen:

```python
memory.read_memory("alice-notes")
# Returns:
# Memory: alice-notes
#
# Alice prefers email
# Alice works at TechCorp
```

### list_memories

Alle gespeicherten Erinnerungen anzeigen:

```python
memory.list_memories()
# Returns:
# Stored Memories (3):
# 1. alice-notes (85 bytes)
# 2. bob-notes (62 bytes)
# 3. project-x (120 bytes)
```

### search_memory

Alle Erinnerungen mit Regex durchsuchen:

```python
# Simple text search (case-sensitive by default)
memory.search_memory("email")

# Case-insensitive search with (?i) flag
memory.search_memory("(?i)email")

# Regex patterns
memory.search_memory(r"\w+@\w+\.\w+")  # Find email addresses
memory.search_memory(r"Project [A-Z]")  # Find project names
```

## Beispiele

### Beispiel 1: Kundennotizen

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="customer_notes")
agent = Agent(
    name="sales-assistant",
    system_prompt="You help track customer information.",
    tools=[memory]
)

# Save customer info
agent.input("Remember that Alice from TechCorp is interested in our API product and prefers email contact")

# Later, recall the information
agent.input("What do I know about Alice?")
# Agent will use read_memory() to retrieve Alice's info
```

### Beispiel 2: Projekte verfolgen

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="projects")
agent = Agent(
    name="project-manager",
    system_prompt="You track project status and notes.",
    tools=[memory]
)

# Save project updates
agent.input("Remember: Project Alpha is 80% complete, needs final testing")
agent.input("Remember: Project Beta is blocked, waiting on API keys")

# Search for blocked projects
agent.input("Which projects are blocked?")
# Agent will use search_memory("blocked") to find relevant projects
```

### Beispiel 3: Recherche-Assistent

```python
from connectonion import Agent, Memory

def web_search(query: str) -> str:
    """Search the web for information."""
    # Your search implementation
    return f"Results for {query}"

memory = Memory(memory_dir="research")
agent = Agent(
    name="researcher",
    system_prompt="You research topics and save key findings.",
    tools=[web_search, memory]
)

# Research and save
agent.input("Research the history of Python programming and save key points")
# Agent will search, then use write_memory() to save findings

# Later, recall research
agent.input("What did I learn about Python's history?")
```

### Beispiel 4: gemeinsames Gedächtnis für mehrere Agenten

Übergib mehreren Agenten dieselbe Memory-Instanz, damit sie ihr Wissen teilen:

```python
from connectonion import Agent, Memory

# Shared memory between agents
shared_memory = Memory(memory_dir="shared_knowledge")

researcher = Agent(
    name="researcher",
    system_prompt="You research and document findings.",
    tools=[shared_memory]
)

writer = Agent(
    name="writer",
    system_prompt="You write articles based on research.",
    tools=[shared_memory]
)

# Researcher saves findings
researcher.input("Research AI trends and save the findings")

# Writer uses the same memory
writer.input("Write an article based on AI trends research")
```

## Fortgeschrittene Muster

### Memory mit anderen Tools

Memory funktioniert neben allen anderen Tools:

```python
from connectonion import Agent, Memory

def calculate(expression: str) -> float:
    """Calculate math expressions."""
    return eval(expression)

def send_email(to: str, subject: str, body: str) -> str:
    """Send an email."""
    # Implementation
    return "Email sent"

memory = Memory()

agent = Agent(
    name="multi-tool-agent",
    tools=[calculate, send_email, memory]
)
```

### Dateien selbst aufteilen

Nutze für verschiedene Zwecke getrennte Memory-Dateien:

```python
# Separate memory files for different purposes
customer_memory = Memory(memory_file="data/customers.md")
project_memory = Memory(memory_file="data/projects.md")
research_memory = Memory(memory_file="data/research.md")

agent = Agent(
    name="organized-agent",
    tools=[customer_memory, project_memory, research_memory]
)
```

### Suchmuster mit Regex

Durchsuche alle gespeicherten Erinnerungen mit leistungsfähigen Mustern:

```python
# Find email addresses
memory.search_memory(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b")

# Find phone numbers
memory.search_memory(r"\d{3}-\d{3}-\d{4}")

# Find dates (YYYY-MM-DD)
memory.search_memory(r"\d{4}-\d{2}-\d{2}")

# Find URLs
memory.search_memory(r"https?://[^\s]+")

# Case-insensitive keyword with word boundaries
memory.search_memory(r"(?i)\bproject\b")
```

## Dateiformat

### Eine Datei (Standard)

Erinnerungen liegen anfangs in einer einzigen Datei `memory.md`, gegliedert durch Überschriften:

## alice-notes

Alice möchte lieber per E-Mail kontaktiert werden. Arbeitet bei TechCorp

## bob-notes

Bob aus dem Marketing. Telefoniert lieber

### Automatische Aufteilung in einen Ordner

Wird `memory.md` länger als 3000 Zeilen, zieht der Inhalt automatisch um:

- memory/
- ├── alice-notes.md
- ├── bob-notes.md
- └── project-x.md

## Bewährte Vorgehensweisen

### 1. Aussagekräftige Schlüssel verwenden

```python
# Good
memory.write_memory("alice-techcorp-contact-info", content)

# Bad
memory.write_memory("note1", content)
```

### 2. Inhalte gliedern

Mit Markdown-Formatierung bleibt alles übersichtlich:

```python
content = """# Alice - TechCorp

## Contact Info
- Email: alice@techcorp.com

## Projects
- Interested in API product
"""
memory.write_memory("alice-techcorp", content)
```

### 3. Erinnerungen aktuell halten

Entferne oder erneuere veraltete Notizen regelmäßig:

```python
# Update or overwrite outdated memories
agent.input("Review and update any memories older than 6 months")
```

### 4. Erst suchen, dann anlegen

Prüf zuerst, ob es den Eintrag schon gibt, und vermeide so Duplikate:

```python
# Check if similar memory exists
agent.input("Do we have any notes about Alice?")
# Agent will search before creating duplicate memory
```

### 5. Einheitlich benennen

Leg dich auf ein Präfix für Schlüssel fest und bleib dabei:

```python
memory.write_memory("customer-alice-techcorp", ...)
memory.write_memory("customer-bob-acmecorp", ...)
memory.write_memory("project-alpha", ...)
memory.write_memory("project-beta", ...)
```

## Einschränkungen

### Speicher

Bei der Suche werden alle Erinnerungen geladen. Bei sehr großen Beständen (>1000 Dateien oder >100MB) solltest du eine Datenbank als Backend erwägen.

### Gleichzeitiger Zugriff

Dateibasierter Speicher ist nicht für viele gleichzeitige Zugriffe ausgelegt. Schreiben mehrere Agenten in dasselbe Gedächtnis, können sie sich in die Quere kommen.

### Geschwindigkeit der Suche

Die Regex-Suche geht alles der Reihe nach durch. Für die Suche in großem Maßstab solltest du Elasticsearch oder etwas Ähnliches erwägen.

## Fehlerbehebung

### “Memory not found”

Schlüssel werden bereinigt. Liste alle gespeicherten Erinnerungen auf, um die tatsächlichen Schlüssel zu sehen:

```python
print(memory.list_memories())
```

### “Invalid key name”

Verwende nur Buchstaben, Ziffern, Bindestriche und Unterstriche:

```python
# Good
memory.write_memory("alice-notes", content)

# Bad — will be rejected or sanitized
memory.write_memory("alice@notes!", content)
```

### Die Memory-Datei wird nicht angelegt

Die Datei entsteht beim ersten Schreiben, nicht beim Erstellen der Instanz:

```python
import os
memory = Memory()
memory.write_memory("test", "content")
print(os.path.exists("memory.md"))  # True
```

## Anpassen

Du musst das Verhalten von Memory ändern? Kopiere den Quellcode in dein Projekt und importiere von dort:

```bash
co copy memory
```

```python
# from connectonion import Memory  # Before
from tools.memory import Memory      # After — customize freely
```

## Verwandte Dokumentation

- [Grundlagen zu Agenten](/agents)
- [Tools](/tools)
- [Plugins](/plugins)
