---
title: "Memória persistente para agentes de IA | ConnectOnion"
description: "A ferramenta Memory do ConnectOnion dá aos agentes memória persistente entre sessões. Guarde fatos, preferências e contexto em arquivos Markdown. Os agentes leem e gravam a memória automaticamente, como uma ferramenta."
heading: "Sistema de memória"
lead: "Dê aos seus agentes memória persistente com armazenamento em Markdown."
source: "20a727c7b375"
anchors: ["quick-start","what-is-memory","storage-strategy","installation","basic-usage","creating-a-memory-instance","adding-memory-to-an-agent","memory-methods","writememory","readmemory","listmemories","searchmemory","examples","example-1-customer-notes","example-2-project-tracker","example-3-research-assistant","example-4-multi-agent-shared-memory","advanced-patterns","memory-with-different-tools","custom-file-organization","regex-search-patterns","file-format","single-file-default","alice-notes","bob-notes","auto-split-to-directory","best-practices","1-use-descriptive-keys","2-structure-your-content","3-keep-memories-updated","4-search-before-creating","5-use-consistent-naming","limitations","storage","concurrency","search-performance","troubleshooting","memory-not-found","invalid-key-name","memory-file-not-created","customizing","related-documentation"]
---

## Início rápido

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

## O que é a Memory?

A Memory é um sistema simples de armazenamento em arquivos que dá aos seus agentes:

- **Armazenamento persistente**: salvar informações entre sessões
- **Consulta por chave e valor**: recuperar informações por chaves específicas
- **Busca por regex**: buscar padrões em todas as memórias
- **Formato Markdown**: organizar o conhecimento em um formato fácil de ler

### Estratégia de armazenamento

As memórias começam em um único arquivo `memory.md`. Quando o arquivo passa de 3000 linhas, ele é dividido automaticamente em uma estrutura de diretório, com um arquivo `.md` separado para cada chave de memória.

## Instalação

A Memory já vem no ConnectOnion:

```bash
pip install connectonion
```

## Uso básico

### Criar uma instância de Memory

```python
from connectonion import Memory

# Default (creates memory.md)
memory = Memory()

# Custom file path
memory = Memory(memory_file="agent_knowledge.md")

# Legacy: directory structure (creates directory immediately)
memory = Memory(memory_dir="agent_knowledge")
```

### Adicionar a Memory a um agente

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent("assistant", tools=[memory])
```

Agora seu agente tem acesso a 4 métodos de memória:

- write_memory(key, content) - Salvar ou atualizar informações
- read_memory(key) - Recuperar informações
- list_memories() - Mostrar todas as memórias guardadas
- search_memory(pattern) - Buscar com regex

## Métodos de memória

### write_memory

Salva informações na memória:

```python
memory.write_memory("alice-notes", "Alice prefers email\nAlice works at TechCorp")
# Returns: "Memory saved: alice-notes"
```

**As chaves são normalizadas:** só são permitidos caracteres alfanuméricos, hifens e sublinhados. Tudo é convertido para minúsculas.

### read_memory

Recupera informações salvas:

```python
memory.read_memory("alice-notes")
# Returns:
# Memory: alice-notes
#
# Alice prefers email
# Alice works at TechCorp
```

### list_memories

Mostra todas as memórias guardadas:

```python
memory.list_memories()
# Returns:
# Stored Memories (3):
# 1. alice-notes (85 bytes)
# 2. bob-notes (62 bytes)
# 3. project-x (120 bytes)
```

### search_memory

Busca em todas as memórias com regex:

```python
# Simple text search (case-sensitive by default)
memory.search_memory("email")

# Case-insensitive search with (?i) flag
memory.search_memory("(?i)email")

# Regex patterns
memory.search_memory(r"\w+@\w+\.\w+")  # Find email addresses
memory.search_memory(r"Project [A-Z]")  # Find project names
```

## Exemplos

### Exemplo 1: anotações de clientes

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

### Exemplo 2: acompanhamento de projetos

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

### Exemplo 3: assistente de pesquisa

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

### Exemplo 4: memória compartilhada entre vários agentes

Passe a mesma instância de Memory a vários agentes para que eles compartilhem conhecimento:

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

## Padrões avançados

### Memory junto com outras ferramentas

A Memory funciona ao lado de qualquer outra ferramenta:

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

### Organização personalizada dos arquivos

Use arquivos de Memory separados para finalidades diferentes:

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

### Padrões de busca com regex

Busca poderosa por padrões em todas as memórias guardadas:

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

## Formato do arquivo

### Arquivo único (padrão)

As memórias começam em um único arquivo `memory.md`, com cabeçalhos de seção:

## alice-notes

Alice prefers email communication Works at TechCorp

## bob-notes

Bob from Marketing Prefers phone calls

### Divisão automática em diretório

Quando `memory.md` passa de 3000 linhas, a migração é automática:

- memory/
- ├── alice-notes.md
- ├── bob-notes.md
- └── project-x.md

## Boas práticas

### 1. Use chaves descritivas

```python
# Good
memory.write_memory("alice-techcorp-contact-info", content)

# Bad
memory.write_memory("note1", content)
```

### 2. Estruture seu conteúdo

Use a formatação Markdown para organizar melhor:

```python
content = """# Alice - TechCorp

## Contact Info
- Email: alice@techcorp.com

## Projects
- Interested in API product
"""
memory.write_memory("alice-techcorp", content)
```

### 3. Mantenha as memórias atualizadas

De tempos em tempos, remova ou atualize anotações antigas:

```python
# Update or overwrite outdated memories
agent.input("Review and update any memories older than 6 months")
```

### 4. Busque antes de criar

Evite duplicatas verificando primeiro:

```python
# Check if similar memory exists
agent.input("Do we have any notes about Alice?")
# Agent will search before creating duplicate memory
```

### 5. Use nomes consistentes

Escolha uma convenção de prefixo para as chaves e siga sempre a mesma:

```python
memory.write_memory("customer-alice-techcorp", ...)
memory.write_memory("customer-bob-acmecorp", ...)
memory.write_memory("project-alpha", ...)
memory.write_memory("project-beta", ...)
```

## Limitações

### Armazenamento

Todas as memórias são carregadas durante a busca. Para acervos muito grandes (>1000 arquivos ou >100MB), considere um backend com banco de dados.

### Concorrência

O armazenamento em arquivos não é otimizado para alta concorrência. Vários agentes gravando na mesma memória podem entrar em condição de corrida.

### Desempenho da busca

A busca por regex faz uma varredura linear. Para buscas em grande escala, considere o Elasticsearch ou algo parecido.

## Solução de problemas

### “Memory not found”

As chaves são normalizadas. Liste todas as memórias guardadas para ver as chaves reais:

```python
print(memory.list_memories())
```

### “Invalid key name”

Use só caracteres alfanuméricos, hifens e sublinhados:

```python
# Good
memory.write_memory("alice-notes", content)

# Bad — will be rejected or sanitized
memory.write_memory("alice@notes!", content)
```

### O arquivo de memória não foi criado

O arquivo é criado na primeira gravação, não na construção do objeto:

```python
import os
memory = Memory()
memory.write_memory("test", "content")
print(os.path.exists("memory.md"))  # True
```

## Personalização

Precisa mudar o comportamento da Memory? Copie o código-fonte para o seu projeto e importe de lá:

```bash
co copy memory
```

```python
# from connectonion import Memory  # Before
from tools.memory import Memory      # After — customize freely
```

## Documentação relacionada

- [Noções básicas de agentes](/agents)
- [Ferramentas](/tools)
- [Plugins](/plugins)
