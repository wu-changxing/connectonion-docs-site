---
title: "Mémoire persistante pour agents IA | ConnectOnion"
description: "L’outil Memory de ConnectOnion donne aux agents une mémoire persistante d’une session à l’autre. Faits, préférences et contexte sont stockés en fichiers Markdown, que les agents lisent et écrivent automatiquement comme un outil."
heading: "Système de mémoire"
lead: "Donnez à vos agents une mémoire persistante, stockée en Markdown."
source: "20a727c7b375"
anchors: ["quick-start","what-is-memory","storage-strategy","installation","basic-usage","creating-a-memory-instance","adding-memory-to-an-agent","memory-methods","writememory","readmemory","listmemories","searchmemory","examples","example-1-customer-notes","example-2-project-tracker","example-3-research-assistant","example-4-multi-agent-shared-memory","advanced-patterns","memory-with-different-tools","custom-file-organization","regex-search-patterns","file-format","single-file-default","alice-notes","bob-notes","auto-split-to-directory","best-practices","1-use-descriptive-keys","2-structure-your-content","3-keep-memories-updated","4-search-before-creating","5-use-consistent-naming","limitations","storage","concurrency","search-performance","troubleshooting","memory-not-found","invalid-key-name","memory-file-not-created","customizing","related-documentation"]
---

## Démarrage rapide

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

## Qu’est-ce que Memory ?

Memory est un système de stockage simple, basé sur des fichiers, qui apporte à vos agents :

- **Un stockage persistant** : enregistrer des informations d’une session à l’autre
- **Un accès clé-valeur** : retrouver une information par sa clé
- **Une recherche par regex** : chercher dans toutes les mémoires avec des motifs
- **Le format Markdown** : organiser les connaissances sous une forme lisible

### Stratégie de stockage

Les mémoires commencent dans un seul fichier `memory.md`. Quand il dépasse 3000 lignes, il est automatiquement réparti dans un dossier, avec un fichier `.md` par clé de mémoire.

## Installation

Memory est inclus dans ConnectOnion :

```bash
pip install connectonion
```

## Utilisation de base

### Créer une instance de Memory

```python
from connectonion import Memory

# Default (creates memory.md)
memory = Memory()

# Custom file path
memory = Memory(memory_file="agent_knowledge.md")

# Legacy: directory structure (creates directory immediately)
memory = Memory(memory_dir="agent_knowledge")
```

### Ajouter Memory à un agent

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent("assistant", tools=[memory])
```

Votre agent dispose maintenant de 4 méthodes de mémoire :

- write_memory(key, content) - Enregistrer ou mettre à jour une information
- read_memory(key) - Retrouver une information
- list_memories() - Afficher toutes les mémoires enregistrées
- search_memory(pattern) - Rechercher avec une regex

## Méthodes de mémoire

### write_memory

Enregistre une information en mémoire :

```python
memory.write_memory("alice-notes", "Alice prefers email\nAlice works at TechCorp")
# Returns: "Memory saved: alice-notes"
```

**Les clés sont nettoyées :** seuls les caractères alphanumériques, les traits d’union et les tirets bas sont autorisés. Tout est converti en minuscules.

### read_memory

Retrouve une information enregistrée :

```python
memory.read_memory("alice-notes")
# Returns:
# Memory: alice-notes
#
# Alice prefers email
# Alice works at TechCorp
```

### list_memories

Affiche toutes les mémoires enregistrées :

```python
memory.list_memories()
# Returns:
# Stored Memories (3):
# 1. alice-notes (85 bytes)
# 2. bob-notes (62 bytes)
# 3. project-x (120 bytes)
```

### search_memory

Recherche dans toutes les mémoires avec une regex :

```python
# Simple text search (case-sensitive by default)
memory.search_memory("email")

# Case-insensitive search with (?i) flag
memory.search_memory("(?i)email")

# Regex patterns
memory.search_memory(r"\w+@\w+\.\w+")  # Find email addresses
memory.search_memory(r"Project [A-Z]")  # Find project names
```

## Exemples

### Exemple 1 : notes sur les clients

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

### Exemple 2 : suivi de projet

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

### Exemple 3 : assistant de recherche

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

### Exemple 4 : mémoire partagée entre plusieurs agents

Passez la même instance de Memory à plusieurs agents pour qu’ils partagent leurs connaissances :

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

## Patterns avancés

### Memory avec d’autres outils

Memory fonctionne aux côtés de n’importe quel autre outil :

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

### Organisation personnalisée des fichiers

Utilisez des fichiers Memory distincts pour des usages différents :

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

### Motifs de recherche regex

Une recherche par motifs puissante dans toutes les mémoires enregistrées :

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

## Format des fichiers

### Fichier unique (par défaut)

Les mémoires commencent dans un seul fichier `memory.md`, organisé par titres de section :

## alice-notes

Alice préfère communiquer par e-mail Travaille chez TechCorp

## bob-notes

Bob, du marketing Préfère les appels téléphoniques

### Répartition automatique dans un dossier

Quand `memory.md` dépasse 3000 lignes, il est migré automatiquement :

- memory/
- ├── alice-notes.md
- ├── bob-notes.md
- └── project-x.md

## Bonnes pratiques

### 1. Utilisez des clés descriptives

```python
# Good
memory.write_memory("alice-techcorp-contact-info", content)

# Bad
memory.write_memory("note1", content)
```

### 2. Structurez votre contenu

Utilisez la mise en forme Markdown pour mieux organiser :

```python
content = """# Alice - TechCorp

## Contact Info
- Email: alice@techcorp.com

## Projects
- Interested in API product
"""
memory.write_memory("alice-techcorp", content)
```

### 3. Gardez les mémoires à jour

De temps en temps, supprimez ou actualisez les notes périmées :

```python
# Update or overwrite outdated memories
agent.input("Review and update any memories older than 6 months")
```

### 4. Cherchez avant de créer

Évitez les doublons en vérifiant d’abord :

```python
# Check if similar memory exists
agent.input("Do we have any notes about Alice?")
# Agent will search before creating duplicate memory
```

### 5. Nommez de façon cohérente

Choisissez une convention de préfixe pour les clés et tenez-vous-y :

```python
memory.write_memory("customer-alice-techcorp", ...)
memory.write_memory("customer-bob-acmecorp", ...)
memory.write_memory("project-alpha", ...)
memory.write_memory("project-beta", ...)
```

## Limites

### Stockage

Toutes les mémoires sont chargées pendant une recherche. Pour de très gros volumes (>1000 fichiers ou >100 Mo), envisagez une base de données.

### Accès simultanés

Le stockage par fichiers n’est pas optimisé pour de nombreux accès simultanés. Plusieurs agents qui écrivent dans la même mémoire peuvent entrer en concurrence.

### Performances de recherche

La recherche par regex parcourt tout de façon linéaire. Pour une recherche à grande échelle, envisagez Elasticsearch ou un outil similaire.

## Dépannage

### « Memory not found »

Les clés sont nettoyées : listez toutes les mémoires enregistrées pour voir les clés réelles :

```python
print(memory.list_memories())
```

### « Invalid key name »

Utilisez uniquement des caractères alphanumériques, des traits d’union et des tirets bas :

```python
# Good
memory.write_memory("alice-notes", content)

# Bad — will be rejected or sanitized
memory.write_memory("alice@notes!", content)
```

### Le fichier de mémoire n’est pas créé

Le fichier est créé à la première écriture, pas à la création de l’instance :

```python
import os
memory = Memory()
memory.write_memory("test", "content")
print(os.path.exists("memory.md"))  # True
```

## Personnaliser

Besoin de modifier le comportement de Memory ? Copiez le code source dans votre projet et importez-le de là :

```bash
co copy memory
```

```python
# from connectonion import Memory  # Before
from tools.memory import Memory      # After — customize freely
```

## Documentation associée

- [Bases des agents](/agents)
- [Outils](/tools)
- [Plugins](/plugins)
