---
title: "Web scraping con agentes de IA en Python | ConnectOnion"
description: "Pasa WebFetch() como herramienta de Agent para obtener, extraer y analizar páginas web, o copia web_fetch en tu proyecto para personalizarla."
heading: "WebFetch"
lead: "Dales a tus agentes la capacidad de hacer web scraping. Obtén, extrae y analiza páginas web."
source: "119013fb6b4e"
anchors: ["quick-start","usage","option-1-import-directly","option-2-copy-and-customize","installation","low-level-methods","fetchurl","striptagshtml","gettitlehtml","getlinkshtml","getemailshtml","getsociallinkshtml","high-level-methods-llm-powered","analyzepageurl","getcontactinfourl","composing-functions","research-agent-example","api-reference","configuration","customizing"]
---

Para buscar en la web o leer una página como Markdown desde la terminal, usa la [CLI de búsqueda web para agentes de IA](/cli/search).

## Inicio rápido

```python
from connectonion import Agent, WebFetch

web = WebFetch()
agent = Agent("researcher", tools=[web])

agent.input("What does stripe.com do?")
agent.input("Get contact info from acme.com")
```

## Uso

### Opción 1: importar directamente

```python
from connectonion import WebFetch

agent = Agent("researcher", tools=[WebFetch()])
```

### Opción 2: copiar y personalizar

```bash
co copy web_fetch
```

```python
from tools.web_fetch import WebFetch  # Your local copy
```

## Instalación

```python
from connectonion import WebFetch

web = WebFetch()
```

## Métodos de bajo nivel

Operaciones directas de HTTP y análisis

### fetch(url)

Solicitud HTTP GET, devuelve el HTML en bruto

```python
html = web.fetch("example.com")
# Returns: "<!DOCTYPE html>..."
```

### strip_tags(html)

Quita las etiquetas HTML y devuelve solo el texto del cuerpo

```python
text = web.strip_tags(html)
# Returns clean text without HTML
```

### get_title(html)

Obtiene el título de la página

```python
title = web.get_title(html)
# Returns: "Example Domain"
```

### get_links(html)

Extrae todos los enlaces del HTML

```python
links = web.get_links(html)
# Returns: [{'text': 'Home', 'href': '/'}, {'text': 'About', 'href': '/about'}]
```

### get_emails(html)

Extrae las direcciones de correo del HTML

```python
emails = web.get_emails(html)
# Returns: ['support@example.com', 'sales@company.org']
```

### get_social_links(html)

Extrae los enlaces a redes sociales

```python
html = web.fetch("openai.com")
social = web.get_social_links(html)
# Returns: {'twitter': 'https://x.com/OpenAI', 'youtube': '...', 'github': '...'}
```

## Métodos de alto nivel (con LLM)

Análisis de páginas web con IA

### analyze_page(url)

Usa un LLM para entender qué hace una página o una empresa

```python
result = web.analyze_page("stripe.com")
# Returns: "Stripe is a technology company that builds economic infrastructure..."
```

### get_contact_info(url)

Extrae la información de contacto con un LLM

```python
result = web.get_contact_info("stripe.com/contact")
# Returns: "Email: support@stripe.com, Phone: ..."
```

## Combinar funciones

Encadena métodos de bajo nivel para crear flujos a medida:

```python
# Get clean text from a URL
text = web.strip_tags(web.fetch("example.com"))

# Get title and text
html = web.fetch("example.com")
title = web.get_title(html)
text = web.strip_tags(html)
```

## Ejemplo de agente de investigación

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

## Referencia de la API

| Método | Tipo | Descripción |
| --- | --- | --- |
| fetch(url) | Bajo nivel | HTTP GET, devuelve el HTML en bruto |
| strip_tags(html) | Bajo nivel | Quita las etiquetas HTML y devuelve el texto |
| get_title(html) | Bajo nivel | Extrae el título de la página |
| get_links(html) | Bajo nivel | Extrae todos los enlaces |
| get_emails(html) | Bajo nivel | Extrae las direcciones de correo |
| get_social_links(html) | Bajo nivel | Extrae los enlaces a redes sociales |
| analyze_page(url) | LLM | Análisis con IA de lo que hace la página o la empresa |
| get_contact_info(url) | LLM | Extracción con IA de la información de contacto |

## Configuración

```python
# Custom timeout (default: 15 seconds)
web = WebFetch(timeout=30)

# Use with agent
agent = Agent("researcher", tools=[web])
```

## Personalización

¿Necesitas modificar el comportamiento de WebFetch? Copia el código fuente en tu proyecto e impórtalo desde ahí:

```bash
co copy web_fetch
```

```python
# from connectonion import WebFetch  # Before
from tools.web_fetch import WebFetch  # After — customize freely!
```
