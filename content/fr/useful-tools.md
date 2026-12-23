---
title: "Outils intégrés pour agents IA | ConnectOnion"
description: "Les outils intégrés de ConnectOnion : Gmail, Shell, FileTools, BrowserAutomation, Memory, WebFetch, DiffWriter et d’autres. Copiez n’importe lequel avec co copy <name> pour l’adapter à votre projet."
heading: "Outils utiles"
lead: "Des outils prêts à l’emploi dans connectonion.useful_tools"
source: "3bfbb0f505d2"
anchors: ["quick-usage","email","gmail","outlook","agent-emails","calendar","google-calendar","microsoft-calendar","memory-storage","memory","web","webfetch","system","shell","terminal","productivity","todo-list","developer","filetools","readfile","diff-writer","slash-command","codex","customizing-built-in-tools","building-custom-tools"]
---

## Utilisation rapide

```python
from connectonion import Agent, Gmail, Memory, WebFetch

gmail = Gmail()
memory = Memory()
web_fetch = WebFetch()

agent = Agent(
    "assistant",
    tools=[gmail, memory, web_fetch]
    # Each public method (search_emails, send, write_memory, fetch, ...) becomes a tool
)

agent.input("Search my emails for invoices from last week")
```

### E-mail

Envoyez et recevez des e-mails via différents fournisseurs

### Gmail

Intégration complète de Gmail avec OAuth

### Outlook

Intégration des e-mails Microsoft 365

### E-mails de l’agent

E-mail SMTP/IMAP générique

### Calendrier

Planifiez des réunions et gérez des calendriers

### Google Agenda

Intégration de Google Agenda

### Calendrier Microsoft

Intégration du calendrier Outlook

### Mémoire et stockage

Mémoire persistante et stockage des connaissances

### Memory

Mémoire persistante basée sur le RAG

### Web

Récupérez du contenu web et interagissez avec lui

### WebFetch

Récupérez et analysez des pages web

### Système

Opérations sur le système et le terminal

### Shell

Exécutez des commandes shell

### Terminal

Sessions de terminal interactives

### Productivité

Outils de gestion des tâches et de productivité

### Todo List

Gestion des tâches pour les agents

### Développement

Outils de développement et de code

### FileTools

Lisez et modifiez des fichiers avec un suivi de sécurité

### read_file

Lisez n’importe quel fichier : texte, images, PDF, PPTX, DOCX, audio, vidéo

### Diff Writer

Écrivez des diffs de code

### Slash Command

Commandes CLI personnalisées

### Codex

Pilotez OpenAI Codex via son app-server natif, avec reprise de session et approbation action par action

## Personnaliser les outils intégrés

Besoin de modifier un outil intégré ? Copiez-le dans votre projet :

```bash
# Copy a tool to your project
co copy shell

# Copy multiple tools
co copy shell memory gmail
```

```text
✓ Copied: ./tools/shell.py
✓ Copied: ./tools/memory.py
✓ Copied: ./tools/gmail.py
```

Importez-le ensuite depuis votre copie locale et personnalisez-le :

```python
# Before (from package)
from connectonion import Shell

# After (from your copy)
from tools.shell import Shell  # Customize freely!
```

Voir [co copy](/cli) pour tous les détails.

## Créer vos propres outils

Toute fonction Python peut être un outil. Il suffit de la passer à l’Agent :

```python
def my_custom_tool(query: str) -> str:
    """Search my database for relevant information."""
    return database.search(query)

agent = Agent("assistant", tools=[my_custom_tool])
```

Pour en savoir plus, lisez la [documentation des outils](/tools).
