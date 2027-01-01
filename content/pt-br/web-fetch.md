---
title: "Web scraping com agentes de IA em Python | ConnectOnion"
description: "Passe WebFetch() como ferramenta do Agent para buscar, interpretar e analisar páginas da web, ou copie web_fetch para o seu projeto e personalize."
heading: "WebFetch"
lead: "Dê aos seus agentes o poder do web scraping. Busque, interprete e analise páginas da web."
source: "119013fb6b4e"
anchors: ["quick-start","usage","option-1-import-directly","option-2-copy-and-customize","installation","low-level-methods","fetchurl","striptagshtml","gettitlehtml","getlinkshtml","getemailshtml","getsociallinkshtml","high-level-methods-llm-powered","analyzepageurl","getcontactinfourl","composing-functions","research-agent-example","api-reference","configuration","customizing"]
---

Para pesquisar na web ou ler uma página como Markdown pelo terminal, use a [CLI de busca na web para agentes de IA](/cli/search).

## Início rápido

```python
from connectonion import Agent, WebFetch

web = WebFetch()
agent = Agent("researcher", tools=[web])

agent.input("What does stripe.com do?")
agent.input("Get contact info from acme.com")
```

## Uso

### Opção 1: importar diretamente

```python
from connectonion import WebFetch

agent = Agent("researcher", tools=[WebFetch()])
```

### Opção 2: copiar e personalizar

```bash
co copy web_fetch
```

```python
from tools.web_fetch import WebFetch  # Your local copy
```

## Instalação

```python
from connectonion import WebFetch

web = WebFetch()
```

## Métodos de baixo nível

Operações diretas de HTTP e de análise

### fetch(url)

Requisição HTTP GET, retorna o HTML bruto

```python
html = web.fetch("example.com")
# Returns: "<!DOCTYPE html>..."
```

### strip_tags(html)

Remove as tags HTML e retorna só o texto do corpo

```python
text = web.strip_tags(html)
# Returns clean text without HTML
```

### get_title(html)

Obtém o título da página

```python
title = web.get_title(html)
# Returns: "Example Domain"
```

### get_links(html)

Extrai todos os links do HTML

```python
links = web.get_links(html)
# Returns: [{'text': 'Home', 'href': '/'}, {'text': 'About', 'href': '/about'}]
```

### get_emails(html)

Extrai endereços de e-mail do HTML

```python
emails = web.get_emails(html)
# Returns: ['support@example.com', 'sales@company.org']
```

### get_social_links(html)

Extrai links de redes sociais

```python
html = web.fetch("openai.com")
social = web.get_social_links(html)
# Returns: {'twitter': 'https://x.com/OpenAI', 'youtube': '...', 'github': '...'}
```

## Métodos de alto nível (com LLM)

Análise de páginas da web com IA

### analyze_page(url)

Usa um LLM para entender o que uma página ou empresa faz

```python
result = web.analyze_page("stripe.com")
# Returns: "Stripe is a technology company that builds economic infrastructure..."
```

### get_contact_info(url)

Extrai informações de contato com um LLM

```python
result = web.get_contact_info("stripe.com/contact")
# Returns: "Email: support@stripe.com, Phone: ..."
```

## Combinar funções

Encadeie métodos de baixo nível em fluxos personalizados:

```python
# Get clean text from a URL
text = web.strip_tags(web.fetch("example.com"))

# Get title and text
html = web.fetch("example.com")
title = web.get_title(html)
text = web.strip_tags(html)
```

## Exemplo de agente de pesquisa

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

## Referência da API

| Método | Tipo | Descrição |
| --- | --- | --- |
| fetch(url) | Baixo nível | HTTP GET, retorna o HTML bruto |
| strip_tags(html) | Baixo nível | Remove as tags HTML e retorna o texto |
| get_title(html) | Baixo nível | Extrai o título da página |
| get_links(html) | Baixo nível | Extrai todos os links |
| get_emails(html) | Baixo nível | Extrai endereços de e-mail |
| get_social_links(html) | Baixo nível | Extrai links de redes sociais |
| analyze_page(url) | LLM | Análise por IA do que a página ou empresa faz |
| get_contact_info(url) | LLM | Extração de informações de contato por IA |

## Configuração

```python
# Custom timeout (default: 15 seconds)
web = WebFetch(timeout=30)

# Use with agent
agent = Agent("researcher", tools=[web])
```

## Personalização

Precisa mudar o comportamento do WebFetch? Copie o código-fonte para o seu projeto e importe de lá:

```bash
co copy web_fetch
```

```python
# from connectonion import WebFetch  # Before
from tools.web_fetch import WebFetch  # After — customize freely!
```
