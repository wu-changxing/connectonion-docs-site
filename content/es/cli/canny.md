---
title: "CLI de Canny: feedback, votos y changelog (co canny) | ConnectOnion"
description: "Una CLI de Canny para encontrar las peticiones más votadas, leer comentarios, cambiar un estado, responder y escribir entradas del changelog. Las escrituras muestran antes una vista previa."
heading: "CLI de Canny (`co canny`)"
source: "e7023aa5cfe3"
anchors: ["set-up","commands","the-five-most-voted-open-requests","mark-a-request-planned-and-tell-its-voters","changelog","a-post-you-can-open-but-no-listing-shows","free-plan","rate-limits","errors","not-built"]
---

Lee tus tableros de Canny, encuentra las peticiones con más votos, lee los comentarios de una, pásala a planned y avisa a quienes la votaron, responde y escribe entradas del changelog. `co canny` llama directamente a la API REST de Canny: sin servidor MCP, sin `npx` y sin instalar nada aparte de `connectonion`.

Las lecturas no cambian nada. `status`, `comment` y `changelog create` imprimen una vista previa y no cambian nada hasta que añades `--yes`.

## Configuración

1. Copia tu clave de API secreta desde Canny: **Settings → API**.
2. Guárdala cifrada en un lugar donde la lean todos los proyectos:

   ```bash
   co env set CANNY_API_KEY <key> --secret
   ```
3. Para cambiar un estado o comentar hace falta un ajuste más. Canny registra qué administrador hizo el cambio, y una clave de API no dice quién eres, así que indícale una vez tu propio ID de usuario de Canny:

   ```bash
   co canny check --email you@example.com     # prints your id and whether you are an admin
   co env set CANNY_USER_ID <id>
   ```

   Solo un administrador de Canny puede cambiar un estado. Las lecturas no necesitan este ajuste.
4. Compruébalo:

   ```bash
   co canny check
   ```

   Imprime de dónde salió la clave, el espacio de trabajo (leído de las URL de tus tableros, porque la API no tiene un endpoint de empresa), los tableros que ve la clave y el usuario en cuyo nombre actúa.

La clave se busca en este orden: tu shell, el archivo env seleccionado (`~/.co/keys.env`, o el que indiques con `co --env-file`) y, por último, el almacén cifrado que escribe `co env set --secret`. Es la misma búsqueda que usan todos los comandos `co` (`connectonion.environment.setting`). `CANNY_USER_ID` se encuentra igual.

## Comandos

| comando | qué hace | cambia Canny |
| --- | --- | --- |
| `co canny check [--email <address>]` | clave, espacio de trabajo, tableros y usuario que actúa; `--email` busca el ID de un usuario | no |
| `co canny boards [--json]` | ID de cada tablero, número de publicaciones, si es público o privado | no |
| `co canny posts [--board <id or name>] [--status <status>] [--sort newest\|oldest\|score\|statusChanged\|trending] [-n 20] [--json]` | publicaciones: ID, votos, estado, tablero, fecha de creación, título | no |
| `co canny search "<words>" [--board ...] [-n 20] [--json]` | publicaciones que coinciden con las palabras, la mejor coincidencia primero | no |
| `co canny post <id> [--json]` | una publicación: detalles, votos, estado, responsable, ETA y sus 20 comentarios más recientes | no |
| `co canny status <id> <status> [--comment "..."] [--notify] [--yes]` | cambia el estado; con `--notify`, Canny envía un correo a los votantes que no son administradores | con `--yes` |
| `co canny comment <id> "<text>" [--internal] [--yes]` | comenta como tu usuario administrador; `--internal` lo limita a tu equipo (no disponible en el plan Free de Canny) | con `--yes` |
| `co canny changelog [-n 10] [--json]` | entradas del changelog, las no publicadas primero | no |
| `co canny changelog create "<title>" --details <text or -> [--publish] [--yes]` | una entrada nueva; es un borrador salvo que uses `--publish`; `-` lee el texto de stdin | con `--yes` |

`--status` acepta los estados integrados de Canny (`open`, `"under review"`, `planned`, `"in progress"`, `complete`, `closed`) o cualquier estado personalizado que haya creado tu equipo, y varios separados por comas. `--sort score` pone primero las más votadas. Los votos son el `score` de Canny.

`--json` imprime los mismos campos que el listado de texto, como un único objeto JSON en stdout, y pasa la línea `Next:` a stderr para que la salida se pueda procesar.

## Las cinco peticiones abiertas más votadas

```bash
co canny posts --status open --sort score -n 5
```

```
5 posts; more match, raise -n to see them
6a2889c586d7b8843bf4cf05    72 votes  open          Feature Requests  2026-09-30  Dark mode
...
Next: co canny post 6a2889c586d7b8843bf4cf05
```

Cada fila empieza por el ID de la publicación, que es lo que aceptan `post`, `status` y `comment`.

## Marca una petición como planned y avisa a quienes la votaron

```bash
co canny status 6a2889c586d7b8843bf4cf05 planned --comment "On the roadmap for October" --notify
```

```
Change "Dark mode" (6a2889c586d7b8843bf4cf05): open -> planned.
Comment: On the roadmap for October
Votes: 72; this emails its non-admin voters
Recorded as Canny user 6a2889c586d7b8843bf4cf07 (CANNY_USER_ID)
Nothing changed: this was a preview.
Next: co canny status 6a2889c586d7b8843bf4cf05 planned --comment 'On the roadmap for October' --notify --yes
```

Ejecuta la línea `Next:` para hacer el cambio. Si pones el estado que la publicación ya tiene, Canny lo acepta, pero no registra nada ni envía ningún correo; la vista previa lo dice. Un `co canny comment` normal no envía correos a nadie; para avisar a los votantes, cambia el estado con `--notify`.

## Changelog

```bash
co canny changelog -n 5
cat notes.md | co canny changelog create "Dark mode" --details - --yes
```

Una entrada es un borrador salvo que uses `--publish`. Canny no envía correos a los suscriptores por las entradas creadas aquí con la API; envíalos desde el editor de changelog de Canny. La API de Canny no permite eliminar una entrada, así que revisa la vista previa.

## Una publicación que se abre pero no aparece en ninguna lista

Los listados (`posts`, `search`) y el número de publicaciones de un tablero salen de la lista de la propia Canny, y Canny puede dejar fuera una publicación que aun así se abre por su ID. Lo vimos el 2026-10-01 en la cuenta de prueba: una publicación creada con `posts/create` y con texto de prueba ("[co canny test] ...", "Safe to delete.") se abría con `co canny post <id>` y admitía un cambio de estado y un comentario, pero una hora después seguía sin aparecer en `posts/list`, en `search` ni en el recuento del tablero. Una segunda publicación creada igual, con texto corriente, se listó y se contó al momento. La diferencia que muestra la API de Canny está en `posts/retrieve`: la publicación listada tiene un `idea` (`source: api`) y el voto del autor (`score: 1`); la oculta tiene `idea: null` y `score: 0`, y no está en `ideas/list`. Es un comportamiento de Canny, no de la petición: `co canny` lista con la llamada documentada `posts/list`. La causa más probable es la revisión de spam de Canny (Autopilot), que retiene las publicaciones que considera probable spam hasta que un administrador las aprueba; no lo hemos confirmado en la administración de Canny. Si falta una publicación que esperabas, ábrela por su ID y búscala en la bandeja de entrada de administración de Canny.

## Plan Free

El plan Free de Canny no tiene comentarios internos. `co canny comment --internal --yes` se rechaza con `plan does not support internal comments`, y la línea `Next:` es el mismo comentario sin `--internal`, como vista previa, porque ese sí es público.

## Límites de peticiones

Canny permite de 5 a 20 peticiones por segundo, de 100 a 600 por minuto y de 1000 a 15 000 por hora, según el plan; si te pasas, responde HTTP 429 con una cabecera `Retry-After`. `co canny` espera un solo `Retry-After` de hasta 60 segundos y lo intenta una vez más. Una espera más larga (una ventana de una hora) o un segundo 429 termina con código 1 e indica los segundos y el comando que debes volver a ejecutar; nunca se espera más de un minuto, así que un agente no se queda bloqueado una hora.

## Errores

Cada fallo termina con código 1, imprime la causa en stderr y acaba con una sola línea `Next:`.

| código | se imprime | siguiente paso |
| --- | --- | --- |
| 1 | `CANNY_API_KEY is not set in ~/.co/keys.env` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny rejected the API key (HTTP <code>: ...)` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny records which admin changed a status ...` (falta `CANNY_USER_ID`) | `co canny check --email you@example.com` |
| 1 | `No Canny board is named "..."` | `co canny boards` |
| 1 | `Canny refused v1/posts/retrieve (HTTP 400): invalid post id` | `co canny posts` |
| 1 | `Canny refused v1/comments/create (HTTP 400): plan does not support internal comments` | el mismo comentario sin `--internal` (público) |
| 1 | `Canny's rate limit is reached (HTTP 429) ...` | el mismo comando, después de la espera |
| 2 | un error de uso (opción desconocida, `-n 0`) | `co canny <command> --help` |

## Lo que no incluye

Crear publicaciones, votar en nombre de otros usuarios, fusionar publicaciones, etiquetas, categorías y eliminar publicaciones o comentarios. La API de Canny lo permite; aquí todavía no ha hecho falta nada de eso.
