---
title: "co skills: descubre, importa y enlaza skills de agentes | ConnectOnion"
description: "Descubre e importa tu biblioteca de skills, enlaza las skills incluidas con tus agentes de programación y consulta el índice de comandos que mantiene la inicialización."
heading: "co skills: descubre e importa skills"
source: "5e5d0cbfe69b"
anchors: ["quick-start","why","which-tier-travels","commands","co-skills-discover","co-skills-copy-ltnamegt","co-skills-link","co-skills-index","co-skills-manifest","co-skills-list","sources","index-format","how-it-composes","see-also"]
---

Busca archivos de skills en todos tus agentes de programación con IA (Claude Code, Codex, Cursor, Kiro) e importa los que quieras en `~/.co/skills/` para que ConnectOnion pueda usarlos.

Una skill que pide al agente buscar en la web puede ejecutar la [CLI de búsqueda web para agentes de IA](/cli/search).

## Inicio rápido

```bash
# Scan every known agent skill directory
co skills discover

# Pull a discovered skill into ~/.co/skills/
co skills copy ship-feature

# Or into this project, which is the tier a deploy carries
co skills copy ship-feature --to-project

# See what's already imported
co skills list

# Link ConnectOnion's own skills into Claude Code and Codex
co skills link

# Tell Claude Code and Codex that co exists (co init does this for you)
co skills index
```

Los cuatro puntos de entrada de la inicialización (`co init`, `co init ./`, `co create`, `co setup`) ya enlazan las skills incluidas y actualizan el índice de comandos. Usa los comandos independientes para reparar solo una parte. La biblioteca del usuario es por defecto `~/.co/skills/`; una variable de proceso `AGENT_CONFIG_PATH` explícita selecciona otro directorio global para descubrir, importar, generar manifiestos y cargar en ejecución.

## Por qué

Las skills que escribiste para una herramienta (por ejemplo, Claude Code) suelen guardarse en el directorio de esa herramienta, como `~/.claude/skills/`. `co skills` le da a ConnectOnion una vía de importación normal:

- `co ai` carga las skills de ConnectOnion del proyecto y del usuario desde `.co/skills/` y `~/.co/skills/`.
- El plugin `skills` en ejecución también puede cargar directamente las skills de Claude, pero importarlas en `~/.co/skills/` hace que la publicación y la generación del manifiesto sean coherentes.
- `co setup` ejecuta por ti la secuencia de discover, copy y manifest.

```
~/.claude/skills/<name>/SKILL.md   ─┐
~/.codex/skills/<name>/SKILL.md    ─┤
~/.cursor/rules/<name>.mdc         ─┼─→  co skills discover  →  ~/.co/skills/index.json
~/.kiro/steering/<name>.md         ─┤                              │
~/.co/skills/<name>/SKILL.md       ─┘                              ▼
                                                          co skills copy <name>
                                                                   │
                                                                   ▼
                                                      ~/.co/skills/<name>/SKILL.md
                                                      (now visible to co ai, skills plugin, publishing)
```

Publicar es una acción explícita aparte: `co announce` lista los metadatos de las skills del perfil; `publish: true` incluye también el cuerpo de la skill y los archivos que la acompañan.

## Qué nivel viaja

`~/.co/skills/` es tu biblioteca: todos los proyectos de este equipo pueden usar lo que contiene, y queda fuera del despliegue de cada proyecto. Un despliegue lleva las `.co/skills/` **del proyecto** y nada más. Eso es lo que significa la columna `Deploys`:

```
Name           Where     Deploys
ship-feature   user         ✗      in your library, stays here
greet-visitor  project      ✓      in .co/skills/, goes with the deploy
```

`--to-project` copia en la que viaja:

```bash
co skills copy ship-feature --to-project    # → ./.co/skills/ship-feature/
```

Los archivos propios de la skill van con ella (una skill es un directorio, no un único archivo markdown), pero los `.env*` y las claves privadas nunca viajan, diga lo que diga el `.gitignore` de la propia skill.

El `index.json` generado registra de dónde vienen las skills, mientras que `agent.json.skills` registra los metadatos que necesita la publicación.

## Comandos

### `co skills discover`

Recorre todas las raíces de skills conocidas, analiza el frontmatter YAML (`name`, `description`), filtra las entradas con espacio de nombres de plugin (nombres que contienen `:`) y escribe un índice en `~/.co/skills/index.json`.

```bash
co skills discover
```

**Salida:**

```
                Discovered skills (57)
┏━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳────────────────────────────┓
┃ Name                  ┃ Source ┃ Description                ┃
┡━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇────────────────────────────┩
│ ship-feature          │ claude │ Ship a feature end-to-end… │
│ frontend-test         │ claude │ Use browser agent to test… │
│ tweet                 │ claude │ Post a tweet or thread to… │
│ ship-feature          │ codex  │ Ship a feature end-to-end… │
│ ...                   │        │                            │
└───────────────────────┴────────┴────────────────────────────┘
Index written to /Users/you/.co/skills/index.json
```

**Opciones:**

| Opción | Descripción |
| --- | --- |
| `--no-save` | Imprime la tabla, pero no actualiza `index.json` |
| `--json` | Imprime el JSON del índice sin procesar en lugar de una tabla |
| `--include-namespaced` | Incluye las skills con espacio de nombres de plugin (nombres que contienen `:`), que por defecto se filtran |

### `co skills copy <name>`

Copia una skill descubierta desde su directorio de origen a `~/.co/skills/<name>/`. Si el origen de la skill es un directorio (lo habitual en Claude y Codex), se copian también todos los archivos que están junto a `SKILL.md` (README, scripts auxiliares, etc.).

```bash
co skills copy ship-feature
co skills copy ship-feature x-reply tweet
co skills copy --all                # Copy every discovered skill
co skills copy --all --source claude  # Copy every Claude skill only
co skills copy --all --force        # Refresh all, overwriting existing
```

Cuando el mismo nombre de skill existe en varios orígenes (por ejemplo, tienes `ship-feature` en `~/.claude/skills/` *y* en `~/.codex/skills/`), el comando se niega y te pide que aclares cuál:

```bash
co skills copy ship-feature --source claude
```

Con `--all`, las coincidencias se resuelven automáticamente según el **orden de prioridad de `SOURCES`**: `co-project` > `co-user` > `claude` > `codex` > `cursor` > `kiro`. Cada nombre de skill se copia una sola vez, desde el origen de mayor prioridad en el que aparece.

**Opciones:**

| Opción | Forma corta | Descripción |
| --- | --- | --- |
| `--all` | `-a` | Copia todas las skills descubiertas (sin duplicados, según la prioridad del origen) |
| `--source` | `-s` | Elige un origen concreto: `claude`, `codex`, `cursor`, `kiro`, `co-user`, `co-project` |
| `--force` | `-f` | Sobrescribe las skills que ya existan en el destino |

### `co skills link`

El sentido contrario. `discover` y `copy` **traen** skills desde tus herramientas de agentes; `link` **lleva** a ellas las skills **incluidas** en ConnectOnion, para que Claude Code y Codex puedan usar `co browser`, `co gmail`, `co gdrive` y los demás sin que escribas nada.

```bash
co skills link
co skills link --only co-discord
co skills discover --no-save
```

La skill de Discord también viene con `co ai`. Usa `co copy co-discord` para tener una copia en el proyecto. Por ejemplo, una parte del listado puede verse así.

```
                     Linking bundled skills
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┓
┃ Skill                          ┃ claude         ┃ codex          ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━┩
│ browser-workflow-skill-builder │ linked         │ linked         │
│ co-browser                     │ linked         │ already linked │
│ co-discord                     │ linked         │ linked         │
│ co-mail-and-drive              │ linked         │ linked         │
│ install-connectonion           │ linked         │ linked         │
│ ship-feature                   │ already linked │ already linked │
└────────────────────────────────┴────────────────┴────────────────┘
```

Los destinos son `~/.claude/skills/` y `~/.codex/skills/`, pero solo si la herramienta está instalada: si `~/.codex` no existe, Codex aparece como `no .codex, skipped` y no se crea nada. Puedes volver a ejecutarlo sin riesgo; así recoges las skills que añade una actualización de ConnectOnion.

**Conserva tus propios directorios y los enlaces en buen estado a otro origen.** Si `~/.claude/skills/co-browser/` es un directorio real y no un enlace, es una skill tuya con el mismo nombre y no se toca (aparece como `exists, not ours — skipped`). Los enlaces rotos de una instalación eliminada se reparan automáticamente. Pasa `--force` para reemplazar de forma explícita un directorio existente o un enlace en buen estado.

En macOS y Linux son enlaces simbólicos, así que al actualizar ConnectOnion se actualizan también las skills. En Windows, donde los enlaces simbólicos necesitan el modo de desarrollador o permisos elevados, los archivos se copian. Las copias existentes se conservan al volver a ejecutarlo; revísalas antes de usar `co skills link --force`, que también reemplaza tus propios directorios con el mismo nombre.

| Opción | Descripción |
| --- | --- |
| `--only NAME` | Enlaza una sola skill incluida por su nombre exacto. Los demás enlaces no cambian. |
| `--force` | Reemplaza directorios tuyos (destructivo) |

### `co skills index`

Una skill solo se carga cuando el agente ya sospecha que la necesita. Nada les decía a Codex o Claude Code que `co` existe, así que "¿qué hay abierto en mi tablero de Linear?" acababa en un navegador. `co skills index` escribe una lista breve y generada de todos los comandos `co` de primer nivel en el archivo que cada herramienta lee en todas las sesiones:

| Herramienta | Archivo | Se escribe cuando |
| --- | --- | --- |
| Codex | `~/.codex/AGENTS.md` | existe `~/.codex` |
| Claude Code | `~/.claude/CLAUDE.md` | existe `~/.claude` |

```bash
co skills index            # write or refresh the block
co skills index --remove   # take it out again
```

El bloque va entre marcadores que llevan la versión instalada, y nunca se cambia nada fuera de ellos:

```markdown
<!-- co:begin 1.9.2 -->
## ConnectOnion (`co`) — generated by `co init`; refresh: `co skills index`; remove: `co skills index --remove`
- You have `co`, the ConnectOnion CLI. Below is every top-level command.
- For outside services (...), handing work to someone or another machine, or memory: run `co commands` and read `co <cmd> --help` before using a browser or writing a script.
- Don't look for credentials yourself: run the command; if a key is missing, it says how to add it.

co linear — Linear issues from the terminal, with your personal API key: list, read, search, create, update, comment.
...
<!-- co:end -->
```

Se genera a partir de la propia CLI (una línea por cada comando visible de primer nivel; los ocultos y obsoletos se omiten y los experimentales van etiquetados), así que no puede alejarse de lo que `co` tiene realmente. Los subcomandos se quedan en `co <cmd> --help`. Son unas 56 líneas, unos 1100 tokens.

Tres cosas lo mantienen al día, todas con la misma función:

- `co init`, `co init ./`, `co create` y `co setup` lo escriben y ejecutan `co skills link`; al repetirlos se repara lo que falte sin reemplazar tus propios directorios de skills.
- Cada arranque de un agente (`host()`, y por tanto también `co ai`) lo actualiza cuando la marca de versión difiere de la versión instalada, e imprime una línea por cada archivo que cambió. Si el bloque está al día, solo lee la marca. Un servidor sin `~/.codex` ni `~/.claude` (hosts de `co deploy --to`, Docker, CI) nunca se toca.
- `co doctor` informa de un bloque que falta o está desactualizado en **Skills → Command index**, con `Next: co skills index`.

`--remove` elimina el archivo si lo creó el comando y no contiene nada más; en los demás casos solo se quita el bloque.

### `co skills manifest`

Genera los metadatos de las skills a partir de un directorio de skills y los combina en `agent.json["skills"]`. Los flujos de publicación lo usan en lugar de analizar el frontmatter de las skills sobre la marcha.

```bash
# Default: scan ~/.co/skills/ → merge into ~/.co/agent.json
co skills manifest

# Scan a different directory
co skills manifest --path ./skills

# Optional standalone JSON export for debugging
co skills manifest -o ./skills-metadata.json

# Merge into a specific agent.json (replaces skills[], strips signature)
co skills manifest --path ./skills -o agent.json

# Print to stdout instead of writing
co skills manifest --stdout
```

**Valores por defecto**:

- `--path` → `~/.co/skills/`
- `--out` → `~/.co/agent.json`

`index.json` y `agent.json` tienen funciones distintas:

- `index.json`: de dónde *vienen* las skills (rutas de origen en todos los directorios de agentes); lo escribe `discover`
- `agent.json.skills`: qué hay *en tu biblioteca*, con el formato que necesita la publicación

Al combinar en `agent.json` se eliminan los campos `signature` / `signer` anteriores, porque el contenido cambió y hay que volver a firmarlo. Las entradas nuevas usan `publish: false`; la actualización conserva lo que ya elegiste publicar, los metadatos adicionales de cada skill y las entradas mantenidas a mano cuyo cuerpo está fuera de esta biblioteca.

**Formato de la salida:**

```json
[
  {"name": "ship-feature", "description": "Ship a feature end-to-end...", "publish": false},
  {"name": "tweet", "description": "Post a tweet or thread to X...", "publish": false}
]
```

**Opciones:**

| Opción | Forma corta | Descripción |
| --- | --- | --- |
| `--path` | `-p` | Directorio de skills que se examina (por defecto `~/.co/skills/`) |
| `--out` | `-o` | Archivo de salida (por defecto combina en `~/.co/agent.json`); si no es un `agent.json`, escribe un JSON independiente |
| `--stdout` |  | Imprime el JSON en stdout en lugar de escribirlo |

### `co skills list`

Lista las skills instaladas en `~/.co/skills/`. Es lo que se ejecuta por defecto si escribes `co skills` sin subcomando.

```bash
co skills list
```

## Orígenes

| ID de origen | Raíz | Estructura |
| --- | --- | --- |
| `co-project` | `./.co/skills/` | `<name>/SKILL.md` |
| `co-user` | `~/.co/skills/` | `<name>/SKILL.md` |
| `claude` | `~/.claude/skills/` | `<name>/SKILL.md` |
| `codex` | `~/.codex/skills/` | `<name>/SKILL.md` |
| `cursor` | `~/.cursor/rules/` | `<name>.mdc` |
| `kiro` | `~/.kiro/steering/` | `<name>.md` |

Las raíces que faltan se omiten sin avisar. Para añadir un agente nuevo solo hay que ampliar la tabla `SOURCES` en `connectonion/cli/commands/skills_commands.py`.

## Formato del índice

`~/.co/skills/index.json`:

```json
{
  "generated_at": "2026-05-13T20:45:00+00:00",
  "sources": ["co-project", "co-user", "claude", "codex", "cursor", "kiro"],
  "skills": [
    {
      "name": "ship-feature",
      "description": "Ship a feature end-to-end — update tests, docs, docs-site, then release to PyPI…",
      "source": "claude",
      "path": "/Users/you/.claude/skills/ship-feature/SKILL.md"
    }
  ]
}
```

El índice es una **caché, no una base de datos**: se regenera en cada ejecución de `discover`, así que las entradas obsoletas desaparecen solas.

## Cómo encaja todo

```
co skills discover                              ← scan agent dirs → index.json
co skills copy --all                            ← materialize ~/.co/skills/
co skills manifest                              ← merge skill metadata into ~/.co/agent.json
co ai                                           ← auto-loads .co/skills/ and ~/.co/skills/
co setup                                        ← run the full setup sequence
publish workflow                               ← sign + announce ~/.co/agent.json
```

Después de `co skills copy`, el cargador de skills de `co_ai` (`cli/co_ai/skills/loader.py::discover_skills()`) recoge la skill automáticamente como skill de nivel de usuario. El plugin `skills` en ejecución también revisa `.co/skills/`, `.claude/skills/`, `~/.co/skills/` y `~/.claude/skills/` por orden de prioridad.

## Véase también

- [co copy](/cli/copy): copia herramientas, plugins, skills y prompts integrados (otro comando, una idea parecida)
- [Descripción general de las skills](/features/skills): cómo amplían las skills a un agente
- [Plugin de skills](/useful-plugins/skills): descubrimiento automático en ejecución

En la preview 1.9.3rc26, al repetir la inicialización también se actualiza el enlace simbólico de una skill incluida que apunte a un paquete de ConnectOnion instalado más antiguo. Se conservan los directorios de skills personales y los enlaces que quedan fuera de las rutas de paquetes instalados. Los campos que falten en el perfil local reciben valores por defecto; los metadatos de skill no válidos se conservan y se indica cómo repararlos. Los cuatro puntos de entrada comparten esta preparación.
