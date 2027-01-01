---
title: "Web scraping en Python pour agents IA : WebFetch | ConnectOnion"
description: "Passez WebFetch() comme outil d’Agent pour récupérer, parser et analyser des pages web, ou copiez web_fetch dans votre projet pour le personnaliser."
heading: "WebFetch"
lead: "Donnez à vos agents des capacités de web scraping. Récupérez, parsez et analysez des pages web."
source: "119013fb6b4e"
anchors: ["quick-start","usage","option-1-import-directly","option-2-copy-and-customize","installation","low-level-methods","fetchurl","striptagshtml","gettitlehtml","getlinkshtml","getemailshtml","getsociallinkshtml","high-level-methods-llm-powered","analyzepageurl","getcontactinfourl","composing-functions","research-agent-example","api-reference","configuration","customizing"]
---

Pour chercher sur le web ou lire une page en Markdown depuis le terminal, utilisez la [CLI de recherche web pour agents IA](/cli/search).

## Démarrage rapide

```python
from connectonion import Agent, WebFetch

web = WebFetch()
agent = Agent("researcher", tools=[web])

agent.input("What does stripe.com do?")
agent.input("Get contact info from acme.com")
```

## Utilisation

### Option 1 : importer directement

```python
from connectonion import WebFetch

agent = Agent("researcher", tools=[WebFetch()])
```

### Option 2 : copier et personnaliser

```bash
co copy web_fetch
```

```python
from tools.web_fetch import WebFetch  # Your local copy
```

## Installation

```python
from connectonion import WebFetch

web = WebFetch()
```

## Méthodes de bas niveau

Requêtes HTTP et parsing directs

### fetch(url)

Requête HTTP GET, renvoie le HTML brut

```python
html = web.fetch("example.com")
# Returns: "<!DOCTYPE html>..."
```

### strip_tags(html)

Retire les balises HTML, ne renvoie que le texte du body

```python
text = web.strip_tags(html)
# Returns clean text without HTML
```

### get_title(html)

Récupère le titre de la page

```python
title = web.get_title(html)
# Returns: "Example Domain"
```

### get_links(html)

Extrait tous les liens du HTML

```python
links = web.get_links(html)
# Returns: [{'text': 'Home', 'href': '/'}, {'text': 'About', 'href': '/about'}]
```

### get_emails(html)

Extrait les adresses e-mail du HTML

```python
emails = web.get_emails(html)
# Returns: ['support@example.com', 'sales@company.org']
```

### get_social_links(html)

Extrait les liens vers les réseaux sociaux

```python
html = web.fetch("openai.com")
social = web.get_social_links(html)
# Returns: {'twitter': 'https://x.com/OpenAI', 'youtube': '...', 'github': '...'}
```

## Méthodes de haut niveau (avec LLM)

Analyse de pages web par l’IA

### analyze_page(url)

Utilise un LLM pour comprendre ce que fait une page ou une entreprise

```python
result = web.analyze_page("stripe.com")
# Returns: "Stripe is a technology company that builds economic infrastructure..."
```

### get_contact_info(url)

Extrait les coordonnées à l’aide d’un LLM

```python
result = web.get_contact_info("stripe.com/contact")
# Returns: "Email: support@stripe.com, Phone: ..."
```

## Composer des fonctions

Enchaînez des méthodes de bas niveau pour créer vos propres workflows :

```python
# Get clean text from a URL
text = web.strip_tags(web.fetch("example.com"))

# Get title and text
html = web.fetch("example.com")
title = web.get_title(html)
text = web.strip_tags(html)
```

## Exemple d’agent de recherche

```python
from connectonion import Agent, WebFetch, Memory

web = WebFetch()
memory = Memory()

agent = Agent(
    name="researcher",
    tools=[web, memory],
    system_prompt="""You are a web researcher. You can:
    - Fetch and analyze websites
    - Extract contact information
    - Find social media profiles
    - Remember findings for later"""
)

# Research a company
agent.input("Research stripe.com and tell me what they do")

# Find contact info
agent.input("Get contact information from acme.com")

# Build a lead list
agent.input("Find all email addresses on techstartup.io and save them to memory")

# Competitive analysis
agent.input("Compare what stripe.com and square.com offer")
```

## Référence de l’API

| Méthode | Type | Description |
| --- | --- | --- |
| fetch(url) | Bas niveau | HTTP GET, renvoie le HTML brut |
| strip_tags(html) | Bas niveau | Retire les balises HTML, renvoie le texte |
| get_title(html) | Bas niveau | Extrait le titre de la page |
| get_links(html) | Bas niveau | Extrait tous les liens |
| get_emails(html) | Bas niveau | Extrait les adresses e-mail |
| get_social_links(html) | Bas niveau | Extrait les liens vers les réseaux sociaux |
| analyze_page(url) | LLM | Analyse par l’IA de ce que fait la page ou l’entreprise |
| get_contact_info(url) | LLM | Extraction des coordonnées par l’IA |

## Configuration

```python
# Custom timeout (default: 15 seconds)
web = WebFetch(timeout=30)

# Use with agent
agent = Agent("researcher", tools=[web])
```

## Personnaliser

Besoin de modifier le comportement de WebFetch ? Copiez le code source dans votre projet et importez-le de là :

```bash
co copy web_fetch
```

```python
# from connectonion import WebFetch  # Before
from tools.web_fetch import WebFetch  # After — customize freely!
```
