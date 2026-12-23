---
title: "¿Sirve tu CLI para un agente de IA? (co audit) | ConnectOnion"
description: "co audit ejecuta las páginas --help de cualquier CLI, con todos sus subcomandos, y las puntúa para un agente: que imprima, que no se cuelgue ni escriba archivos, y que tenga uso, ejemplos y opciones documentadas. Preview en 1.8.9."
heading: "`co audit`: ¿sirve una CLI para el entorno de un agente?"
source: "a3f638cfd3d4"
anchors: ["rules-the-same-for-every-program","look-the-standard-co-holds-itself-to-1997","model-review-review","in-ci"]
---

Un agente que maneja una herramienta de línea de comandos solo cuenta con lo que esa herramienta imprime. `co audit` le hace una única pregunta a cualquier CLI, sea `co` o la de otros: si un agente solo tiene la ayuda de este programa, ¿puede encontrar el comando para una tarea, ejecutarlo con seguridad y saber qué va a cambiar?

Escribe el comando tal como lo teclearías:

```bash
co audit co                  # all of co (about a minute)
co audit co gmail            # one co group
co audit co onenote          # OneNote help, including numbered pages and read
co audit yt-dlp              # any program on PATH
co audit gh pr --review      # then a model judges each page that passed
co audit co --json
```

Nunca lee código fuente. Ejecuta `<command> --help` (o `-h`), abre cada subcomando que lista la página y sigue bajando, muchos a la vez, cada uno con un HOME y un directorio de trabajo vacíos, sin entrada y sin claves de API ni tokens del entorno. Después juzga cada página por lo que imprimió. El código de salida 0 significa que sirve; el 1 lista cada problema con su solución, y una tabla puntúa todas las reglas:

Con una CLI de Python instalada mediante `pip --user`, conserva la ruta original de los paquetes de usuario de Python aunque aísle HOME. De lo contrario, el punto de entrada podría no lograr importar su paquete antes de imprimir la ayuda, y la auditoría lo tomaría por un comando inaccesible.

```
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
  ...
✗ not yet fit for an agent harness: 329 problems
```

## Reglas (las mismas para todos los programas)

| regla | falla cuando |
| --- | --- |
| `prints` | `--help` (o `-h`) no imprime nada o no termina con código 0 |
| `hangs` | no terminó en 20 segundos, por ejemplo porque esperaba una entrada |
| `writes` | leer la ayuda creó un archivo (el resultado dice cuál) |
| `usage` | no hay línea de uso |
| `example` | no hay ningún ejemplo |
| `self_example` | ningún ejemplo ejecuta este mismo comando |
| `flags` | un ejemplo usa una opción que no está documentada en la página del comando que ejecuta |
| `private` | un ejemplo contiene una ruta personal real o una dirección 0x completa |
| `params` | una opción o un argumento no tiene descripción |
| `look` | al ejecutarla de nuevo como lo haría la terminal de una persona, la página dice palabras distintas, o sale con color en una tubería; en `co`, también una página sin color en la terminal |

`look` ejecuta cada página comprobada una segunda vez con `FORCE_COLOR=1`, `TERM=xterm-256color` y 100 columnas, con stdout y stderr conectados cada uno a una pseudoterminal donde la plataforma la tenga (la primera vez es con `NO_COLOR=1`, `TERM=dumb`, 200 columnas y hacia tuberías), así que una auditoría tarda más o menos el doble. Los dos flujos son terminales porque así los tiene una persona: con stderr en una tubería, el `[env] …/keys.env` que abría cada comando `co` dos o tres veces en una terminal real nunca llegaba a la auditoría (#2008). Las palabras se comparan sin color, espacios ni caracteres de marco, y en cualquier orden, porque una tabla reducida a 100 columnas dobla un valor largo junto a su descripción; un valor cortado como `connec…` es otra palabra. Una página sin color en una terminal solo falla en `co`: muchas buenas CLIs imprimen la ayuda sin formato a propósito, y eso no frena a ningún agente.

## Look (el estándar que `co` se exige a sí mismo, #1997)

Todos los comandos `co` imprimen a través de `connectonion/cli/style.py`:

- **Paleta**: comandos (ejemplos, líneas Next) en cian y negrita, recuentos en negrita, rutas atenuadas, avisos en amarillo, errores en rojo y negrita, títulos de sección en negrita y subrayados. Una página escrita como una sola cadena pasa por `style.markup()`.
- **Línea Next**: un resultado termina con `Next: <command>`, dibujado por `style.next_line`. Solo se colorea el comando, no el paréntesis que lo sigue.
- **Color solo según la función**: todas las consolas se crean con `highlight=False` (`style.console()` ya lo hace). El resaltador predeterminado de Rich colorea todo lo que parezca un número, una fecha o una ruta, así que `co 1.9.0a5` salía con solo `1.9` en cian, y una fecha, en tres trozos; una palabra tiene un color o ninguno.
- **Los títulos son palabras**: sin emojis en el título de un panel ni en el de una sección (`📊 Account Status` pasó a ser la sección `Account`).
- **La primera línea es la del propio comando**: no se imprime nada al arrancar ni se repite una línea al principio.
- **Formato de los estados**: una línea de cabecera y luego secciones, una línea por elemento; los detalles van detrás de `--verbose`.
- **Progreso**: `style.progress()`, una barra con i/N cuando se conoce el total y, si no, un indicador giratorio con el tiempo transcurrido; fuera de una terminal no se dibuja nada.
- **Texto simple cuando toca**: sin códigos de escape con `NO_COLOR`, en una tubería, en un log, con launchd o con `--json`; las palabras son las mismas en ambos casos.

Además de las páginas de ayuda, `co audit co` ejecuta de las dos formas los comandos de estado de solo lectura de `audit.STATUS` (`co status`, `co doctor`, `co commands`, `co rem status`, `co auth status`, `co whatsapp check`). Marca como fallo una línea `Next:` que no esté dibujada como la dibuja `style.next_line`, o un comando de estado sin ninguna línea `Next:`.

En la ejecución en terminal de cualquier página o comando de estado de `co`, `look` también falla con:

- la misma línea dos veces entre las cinco primeras (ruido de arranque como `[env]`);
- en la salida de un comando de estado, una palabra coloreada a trozos: dos grupos de letras o dígitos dentro de una misma palabra delimitada por espacios con estilos distintos, la señal del resaltado automático (las páginas de ayuda están exentas: Typer colorea `--options` y `<metavars>` a propósito, también dentro de una ruta);
- un emoji en el título de un panel.

Los subcomandos se leen de los formatos que imprimen las CLIs reales: los paneles de Typer/Rich (con cualquier título menos Options y Arguments), las secciones tipo `Commands:` (uv, click, kubectl), `CORE COMMANDS` con filas `name:` (gh) y el `{build,serve}` de argparse. Si la página de una palabra listada es idéntica, palabra por palabra, a la de su comando padre, no se cuenta como comando.

## Revisión con un modelo (`--review`)

Solo se revisan las páginas que superan todas las reglas. Un modelo de solo texto juzga cinco cosas que una regla no puede: si la primera línea está clara para alguien nuevo, si la página dice qué lee o cambia el comando, si el ejemplo es realista, si es simple y, cuando actúa sobre un elemento listado, si el usuario puede referirse a él de forma breve en lugar de copiar un ID largo del proveedor o un título completo. Los comandos que no seleccionan elementos listados superan la última pregunta. Devuelve una reescritura concreta. Fija `--model` cuando compares ejecuciones.

## En CI

`tests/unit/test_cli_help_contract.py` ejecuta el mismo motor sobre `co` en cada PR y bloquea ante cualquier problema, `look` incluido. Añade tres convenciones propias: una palabra fija para "what it changes", una línea `Back:` y que todos los comandos de `co commands` sean accesibles desde `co --help`. El workflow `help-gate` ejecuta `co audit co --since base.json --review` sobre las páginas que cambió un PR e informa sin bloquear, porque el veredicto de un modelo varía entre ejecuciones. Cuando el modelo no puede ejecutarse (sin crédito, error del proveedor), el resumen del job dice "review unavailable" y la comprobación lleva un aviso, para que la falta de veredicto nunca parezca un aprobado.

`co rem` conserva sus propias páginas revisadas (#1656), que se están reescribiendo (#1667); `co audit co` informa de los ejemplos que les faltan. Se les exige `look` como a cualquier página, salvo a las que están en el `LOOK_PENDING` de la prueba, un conjunto que solo puede encogerse y que quedará vacío cuando llegue su reescritura (#1996).

OneNote tiene además un recorrido de comportamiento en la terminal en `tests/unit/test_onenote.py`: `co onenote ls` → `co onenote pages 2` → `co onenote read 1`. La prueba comprueba que ambos números llevan a los ID que se mostraron, incluso cuando dos páginas comparten título. La revisión de la ayuda puede señalar que falta una referencia corta, pero no puede verificar que un número mostrado lleve al elemento correcto.
