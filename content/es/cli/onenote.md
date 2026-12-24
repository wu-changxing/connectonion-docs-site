---
title: "CLI de OneNote: leer y crear páginas (co onenote) | ConnectOnion"
description: "Una CLI de OneNote para listar cuadernos, leer una página como texto y crear páginas nuevas desde la terminal, tú o un agente de IA."
heading: "CLI de OneNote (`co onenote`)"
source: "ae8acce21f79"
anchors: ["rem-source-commands","for-agents","when-it-refuses"]
---

Tus cuadernos de OneNote desde la terminal, y el mismo acceso para los agentes con `OneNote()` (#1887). Necesita `Notes.ReadWrite`, que `co auth microsoft` solicita desde la 1.8.9b20, o, en una cuenta profesional o educativa, `Notes.ReadWrite.All`. Una cuenta personal de Microsoft (outlook.com) solo acepta `Notes.ReadWrite`: un inicio de sesión hecho con la 1.8.9b19 pedía únicamente `.All`, y OneNote puede rechazarlo. Si sigue fallando, inicia sesión otra vez (#1910).

```bash
co onenote ls                                  # notebooks; sections numbered 1, 2, ...
co onenote pages 2                             # pages in section 2, numbered 1, 2, ...
co onenote read 1                              # read page 1 from that list
co onenote create 2 "Week 5" "Results went here."  # confirm the target section, then create
co onenote                                     # recent pages across all notebooks
co onenote pages                               # same, with --limit 20 by default
co onenote ls --ids                            # also print section IDs for scripts
co onenote pages 2 --ids                       # also print page IDs for scripts
```

- `ls` numera las secciones de todos los cuadernos; `pages` numera las páginas. Los ID largos de Graph están ocultos por defecto y se muestran con `--ids`. Los números se refieren a la última lista de ese tipo, guardada durante 15 minutos y ligada a la cuenta de Microsoft seleccionada. Una lista vacía sustituye los números anteriores. Cada lista imprime también un ID `Listing:`: usa `--listing <id>` para fijar esas mismas filas cuando después se ha mostrado otra lista. Los ID de página y de sección siguen funcionando directamente.
- Una sección también se puede encontrar por su nombre exacto o su ID. Si el nombre se repite, se rechaza y se muestran todas las coincidencias; usa un número de `ls` o el ID de la sección.
- Una página también se puede leer por su título exacto o su ID. Si el título se repite, se rechaza y se muestran todos los ID que coinciden; un número de `pages` evita esa ambigüedad.
- Al crear con un número de sección suelto, se muestran su cuaderno y su sección y se pide confirmación; la respuesta por defecto es No. En un script no interactivo, usa el ID de la sección o un número junto con `--listing <id>`.
- `read` convierte a texto el HTML de la página. Las imágenes y los adjuntos se nombran, pero no se descargan.
- `create` escribe el texto en párrafos. Nunca cambia una página existente.
- Graph puede ser lento. Las llamadas esperan hasta 60 segundos; si se agota el tiempo, se imprime una línea de recuperación en lugar de un traceback de Python. Si se agota en `create`, mira la sección antes de reintentar: puede que la página exista.
- Con una cuenta profesional o educativa y el permiso `.All`, se incluyen los blocs de notas de clase y los cuadernos compartidos contigo. Una cuenta personal usa `Notes.ReadWrite`.

Los nombres siguen disponibles cuando te resulten útiles:

```bash
co onenote pages "Lab notes"
co onenote read "Week 5"
co onenote create "Lab notes" "Week 6" "From a script"
```

## Comandos de fuente para REM

`co onenote changes` y `co onenote show` son los dos comandos JSON a los que responde una fuente de REM (DD-081). El alcance se pasa en la línea de comandos; no leen ningún estado de REM ni escriben nada, así que funcionan igual desde un shell cualquiera:

```bash
co onenote ls --ids                                                  # find the section ID
co onenote changes --since 2026-11-20T00:00:00Z --section 1-example --json
co onenote show 0-example --section 1-example --json
```

- `changes --json` imprime `{"since", "until", "items": [{"id", "version", "time", "title", "link"}]}`, empezando por el cambio más antiguo. Lee solo los metadatos de las páginas, nunca su contenido. `until` se toma antes de que empiece la lectura; pásalo como el siguiente `--since`. `version` y `time` son el `lastModifiedDateTime` de Graph, el único indicador de revisión de página que ofrece OneNote.
- `show --json` imprime `{"id", "version", "time", "created", "title", "text", "author": null, "link", "section_id", "notebook_id"}`. Acepta `<id>` u `onenote:<id>`. Con `--section`, una página guardada en otra sección se rechaza antes de leer su contenido. Graph no indica el autor de la página, así que `author` es `null`.
- La sección debe estar en la lista de cuadernos propios de la cuenta con la que has iniciado sesión (`co onenote ls`). Los textos o títulos que parecen una credencial se sustituyen por `[withheld: possible credential]`; un enlace que no sea https en un host de Microsoft, o que lleve un token, se devuelve como `null`.
- El código 0 es una lectura completa, también con `items` vacío. El 1 es un fallo de sesión, de alcance, de Graph o de paginación; más de 1000 páginas modificadas se rechazan, no se recortan. El 2 es un argumento no válido, como un `--since` sin zona horaria. Los fallos van a stderr con una sola línea `Next:`; stdout nunca lleva un resultado parcial.

## Para agentes

```python
from connectonion import Agent, OneNote

agent = Agent("notes", tools=[OneNote()])
agent.input("What did I write about the week 5 results?")
```

`OneNote()` expone `list_notebooks`, `list_sections`, `list_pages`, `list_recent_pages`, `read_page`, `read_page_by_title` y `create_page`; los números de fila de la terminal no cambian estos métodos para agentes. Usa las mismas credenciales, la misma renovación y los mismos reintentos por límite de peticiones que `Outlook()`.

## Cuando se niega

| Mensaje | Qué hacer |
| --- | --- |
| `Missing Microsoft Notes.ReadWrite scope` | `co auth microsoft` (inicia sesión otra vez; un inicio de sesión anterior a la 1.8.9 no pedía OneNote) |
| `OneNote refused this sign-in (HTTP 401)` | Ejecuta `co auth microsoft` para obtener `Notes.ReadWrite` en una cuenta personal. |
| `No section named …` | `co onenote ls` para ver los nombres y los ID exactos |
| `Several sections are named …` | pasa el ID de la sección |
