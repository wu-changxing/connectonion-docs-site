---
title: "Web Scraping für Python-KI-Agenten: WebFetch | ConnectOnion"
description: "Übergib WebFetch() als Agent-Tool, um Webseiten abzurufen, zu parsen und auszuwerten, oder kopiere web_fetch in dein Projekt und pass es an."
heading: "WebFetch"
lead: "Gib deinen Agenten Web Scraping. Webseiten abrufen, parsen und auswerten."
source: "119013fb6b4e"
anchors: ["quick-start","usage","option-1-import-directly","option-2-copy-and-customize","installation","low-level-methods","fetchurl","striptagshtml","gettitlehtml","getlinkshtml","getemailshtml","getsociallinkshtml","high-level-methods-llm-powered","analyzepageurl","getcontactinfourl","composing-functions","research-agent-example","api-reference","configuration","customizing"]
---

Um im Terminal im Web zu suchen oder eine Seite als Markdown zu lesen, nutze die [Websuche-CLI für KI-Agenten](/cli/search).

## Schnellstart

```python
from connectonion import Agent, WebFetch

web = WebFetch()
agent = Agent("researcher", tools=[web])

agent.input("What does stripe.com do?")
agent.input("Get contact info from acme.com")
```

## Verwendung

### Möglichkeit 1: direkt importieren

```python
from connectonion import WebFetch

agent = Agent("researcher", tools=[WebFetch()])
```

### Möglichkeit 2: kopieren und anpassen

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

## Grundlegende Methoden

HTTP und Parsing direkt verwenden

### fetch(url)

HTTP-GET-Anfrage, gibt das rohe HTML zurück

```python
html = web.fetch("example.com")
# Returns: "<!DOCTYPE html>..."
```

### strip_tags(html)

Entfernt HTML-Tags und gibt nur den Text des Bodys zurück

```python
text = web.strip_tags(html)
# Returns clean text without HTML
```

### get_title(html)

Ruft den Seitentitel ab

```python
title = web.get_title(html)
# Returns: "Example Domain"
```

### get_links(html)

Liest alle Links aus dem HTML aus

```python
links = web.get_links(html)
# Returns: [{'text': 'Home', 'href': '/'}, {'text': 'About', 'href': '/about'}]
```

### get_emails(html)

Liest E-Mail-Adressen aus dem HTML aus

```python
emails = web.get_emails(html)
# Returns: ['support@example.com', 'sales@company.org']
```

### get_social_links(html)

Liest Links zu sozialen Netzwerken aus

```python
html = web.fetch("openai.com")
social = web.get_social_links(html)
# Returns: {'twitter': 'https://x.com/OpenAI', 'youtube': '...', 'github': '...'}
```

## Höhere Methoden (mit LLM)

Webseiten mit KI auswerten

### analyze_page(url)

Lässt ein LLM herausfinden, worum es auf einer Seite geht oder was ein Unternehmen macht

```python
result = web.analyze_page("stripe.com")
# Returns: "Stripe is a technology company that builds economic infrastructure..."
```

### get_contact_info(url)

Liest Kontaktdaten mit einem LLM aus

```python
result = web.get_contact_info("stripe.com/contact")
# Returns: "Email: support@stripe.com, Phone: ..."
```

## Funktionen kombinieren

Verkette die grundlegenden Methoden zu eigenen Abläufen:

```python
# Get clean text from a URL
text = web.strip_tags(web.fetch("example.com"))

# Get title and text
html = web.fetch("example.com")
title = web.get_title(html)
text = web.strip_tags(html)
```

## Beispiel: Recherche-Agent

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

## API-Referenz

| Methode | Typ | Beschreibung |
| --- | --- | --- |
| fetch(url) | Grundlegend | HTTP GET, gibt das rohe HTML zurück |
| strip_tags(html) | Grundlegend | Entfernt HTML-Tags, gibt Text zurück |
| get_title(html) | Grundlegend | Liest den Seitentitel aus |
| get_links(html) | Grundlegend | Liest alle Links aus |
| get_emails(html) | Grundlegend | Liest E-Mail-Adressen aus |
| get_social_links(html) | Grundlegend | Liest Links zu sozialen Netzwerken aus |
| analyze_page(url) | LLM | KI-Analyse, worum es auf der Seite geht oder was das Unternehmen macht |
| get_contact_info(url) | LLM | Liest Kontaktdaten mit KI aus |

## Konfiguration

```python
# Custom timeout (default: 15 seconds)
web = WebFetch(timeout=30)

# Use with agent
agent = Agent("researcher", tools=[web])
```

## Anpassen

Du musst das Verhalten von WebFetch ändern? Kopiere den Quellcode in dein Projekt und importiere von dort:

```bash
co copy web_fetch
```

```python
# from connectonion import WebFetch  # Before
from tools.web_fetch import WebFetch  # After — customize freely!
```
