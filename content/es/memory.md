---
title: "Memoria persistente para agentes de IA — ConnectOnion"
description: "La herramienta Memory de ConnectOnion da a los agentes memoria persistente entre sesiones. Guarda datos, preferencias y contexto en archivos Markdown. Los agentes leen y escriben la memoria automáticamente como una herramienta más."
heading: "Sistema de memoria"
lead: "Dales a tus agentes memoria persistente con almacenamiento en Markdown."
source: "20a727c7b375"
anchors: ["quick-start","what-is-memory","storage-strategy","installation","basic-usage","creating-a-memory-instance","adding-memory-to-an-agent","memory-methods","writememory","readmemory","listmemories","searchmemory","examples","example-1-customer-notes","example-2-project-tracker","example-3-research-assistant","example-4-multi-agent-shared-memory","advanced-patterns","memory-with-different-tools","custom-file-organization","regex-search-patterns","file-format","single-file-default","alice-notes","bob-notes","auto-split-to-directory","best-practices","1-use-descriptive-keys","2-structure-your-content","3-keep-memories-updated","4-search-before-creating","5-use-consistent-naming","limitations","storage","concurrency","search-performance","troubleshooting","memory-not-found","invalid-key-name","memory-file-not-created","customizing","related-documentation"]
---

## Inicio rápido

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

## ¿Qué es Memory?

Memory es un sistema de almacenamiento sencillo, basado en archivos, que da a tus agentes:

- **Almacenamiento persistente**: guardar información entre sesiones
- **Recuperación por clave**: obtener información mediante claves concretas
- **Búsqueda con expresiones regulares**: buscar patrones en todas las memorias
- **Formato Markdown**: organizar el conocimiento en un formato legible para las personas

### Estrategia de almacenamiento

Las memorias empiezan en un único archivo `memory.md`. Cuando el archivo supera las 3000 líneas, se divide automáticamente en una estructura de carpetas con un archivo `.md` por cada clave de memoria.

## Instalación

Memory viene incluida en ConnectOnion:

```bash
pip install connectonion
```

## Uso básico

### Crear una instancia de Memory

```python
from connectonion import Memory

# Default (creates memory.md)
memory = Memory()

# Custom file path
memory = Memory(memory_file="agent_knowledge.md")

# Legacy: directory structure (creates directory immediately)
memory = Memory(memory_dir="agent_knowledge")
```

### Añadir memoria a un agente

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent("assistant", tools=[memory])
```

Ahora tu agente tiene acceso a 4 métodos de memoria:

- write_memory(key, content): guarda o actualiza información
- read_memory(key): recupera información
- list_memories(): muestra todas las memorias guardadas
- search_memory(pattern): busca con expresiones regulares

## Métodos de memoria

### write_memory

Guarda información en la memoria:

```python
memory.write_memory("alice-notes", "Alice prefers email\nAlice works at TechCorp")
# Returns: "Memory saved: alice-notes"
```

**Las claves se normalizan:** solo se permiten caracteres alfanuméricos, guiones y guiones bajos. Se convierten a minúsculas.

### read_memory

Recupera información guardada:

```python
memory.read_memory("alice-notes")
# Returns:
# Memory: alice-notes
#
# Alice prefers email
# Alice works at TechCorp
```

### list_memories

Muestra todas las memorias guardadas:

```python
memory.list_memories()
# Returns:
# Stored Memories (3):
# 1. alice-notes (85 bytes)
# 2. bob-notes (62 bytes)
# 3. project-x (120 bytes)
```

### search_memory

Busca en todas las memorias con expresiones regulares:

```python
# Simple text search (case-sensitive by default)
memory.search_memory("email")

# Case-insensitive search with (?i) flag
memory.search_memory("(?i)email")

# Regex patterns
memory.search_memory(r"\w+@\w+\.\w+")  # Find email addresses
memory.search_memory(r"Project [A-Z]")  # Find project names
```

## Ejemplos

### Ejemplo 1: notas de clientes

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

### Ejemplo 2: seguimiento de proyectos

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

### Ejemplo 3: asistente de investigación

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

### Ejemplo 4: memoria compartida entre varios agentes

Pasa la misma instancia de Memory a varios agentes para que compartan el conocimiento:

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

## Patrones avanzados

### Memoria junto con otras herramientas

Memory funciona junto a cualquier otra herramienta:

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

### Organización de archivos a medida

Usa archivos de Memory separados para distintos fines:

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

### Patrones de búsqueda con expresiones regulares

Búsqueda potente de patrones en todas las memorias guardadas:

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

## Formato de los archivos

### Un solo archivo (predeterminado)

Las memorias empiezan en un único archivo `memory.md` con encabezados de sección:

## alice-notes

Alice prefiere comunicarse por correo Trabaja en TechCorp

## bob-notes

Bob, de Marketing Prefiere las llamadas

### División automática en una carpeta

Cuando `memory.md` supera las 3000 líneas, se migra automáticamente:

- memory/
- ├── alice-notes.md
- ├── bob-notes.md
- └── project-x.md

## Buenas prácticas

### 1. Usa claves descriptivas

```python
# Good
memory.write_memory("alice-techcorp-contact-info", content)

# Bad
memory.write_memory("note1", content)
```

### 2. Estructura el contenido

Usa formato Markdown para organizarlo mejor:

```python
content = """# Alice - TechCorp

## Contact Info
- Email: alice@techcorp.com

## Projects
- Interested in API product
"""
memory.write_memory("alice-techcorp", content)
```

### 3. Mantén las memorias al día

Elimina o actualiza de vez en cuando las notas obsoletas:

```python
# Update or overwrite outdated memories
agent.input("Review and update any memories older than 6 months")
```

### 4. Busca antes de crear

Comprueba primero si ya existe para evitar duplicados:

```python
# Check if similar memory exists
agent.input("Do we have any notes about Alice?")
# Agent will search before creating duplicate memory
```

### 5. Usa nombres coherentes

Elige una convención de prefijos para las claves y mantenla:

```python
memory.write_memory("customer-alice-techcorp", ...)
memory.write_memory("customer-bob-acmecorp", ...)
memory.write_memory("project-alpha", ...)
memory.write_memory("project-beta", ...)
```

## Limitaciones

### Almacenamiento

Durante la búsqueda se cargan todas las memorias. Si el almacén es muy grande (>1000 archivos o >100MB), plantéate usar una base de datos como backend.

### Concurrencia

El almacenamiento en archivos no está optimizado para una concurrencia alta. Si varios agentes escriben en la misma memoria, pueden producirse condiciones de carrera.

### Rendimiento de la búsqueda

La búsqueda con expresiones regulares recorre los datos de forma lineal. Para búsquedas a gran escala, plantéate usar Elasticsearch o algo similar.

## Solución de problemas

### "Memory not found"

Las claves se normalizan: lista todas las memorias guardadas para ver las claves reales:

```python
print(memory.list_memories())
```

### "Invalid key name"

Usa solo caracteres alfanuméricos, guiones y guiones bajos:

```python
# Good
memory.write_memory("alice-notes", content)

# Bad — will be rejected or sanitized
memory.write_memory("alice@notes!", content)
```

### No se crea el archivo de memoria

El archivo se crea con la primera escritura, no al crear la instancia:

```python
import os
memory = Memory()
memory.write_memory("test", "content")
print(os.path.exists("memory.md"))  # True
```

## Personalización

¿Necesitas modificar el comportamiento de Memory? Copia el código fuente en tu proyecto e impórtalo desde ahí:

```bash
co copy memory
```

```python
# from connectonion import Memory  # Before
from tools.memory import Memory      # After — customize freely
```

## Documentación relacionada

- [Conceptos básicos de los agentes](/agents)
- [Herramientas](/tools)
- [Plugins](/plugins)
