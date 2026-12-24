---
title: "CLI de Asana: tareas, fechas y comentarios (co asana) | ConnectOnion"
description: "Una CLI de Asana para leer proyectos y tareas, cambiar una fecha de entrega, completar una tarea o comentar. Cada escritura muestra una vista previa hasta que confirmas."
heading: "CLI de Asana (`co asana`)"
source: "b2e01a971d3a"
anchors: ["setup","rows-names-and-gids","read","for-co-rem-changes-and-show","write-preview-then-yes","errors","limits","testing"]
---

Lee desde la terminal tus proyectos y tareas de Asana, con su conversación; mueve una fecha de entrega, marca una tarea como hecha o abierta y comenta, siempre en tu nombre. Usa la API REST de Asana (`https://app.asana.com/api/1.0`) con un token de acceso personal. La guía para agentes es la skill `co-asana` (`connectonion/useful_skills/co-asana/SKILL.md`).

`check`, `projects`, `tasks`, `task`, `stories`, `changes` y `show` son de solo lectura. `update` y `comment` imprimen una vista previa y no cambian nada hasta que añades `--yes`.

> Estado: los ejemplos de abajo se generaron el 2026-11-02 con los comandos reales sobre el espacio de trabajo sintético de `examples/co-asana-evals` (sin red). Las lecturas, `update` y `comment` también se ejecutaron en un espacio de trabajo real durante su desarrollo (octubre de 2026). Las filas de `projects` y `tasks` aparecen con el formato de columnas que esos comandos imprimen desde el 2026-11-12; los datos son los mismos.

## Configuración

Ejecuta en una terminal:

```bash
co auth asana
```

El comando crea el token en el navegador de co, en una pestaña propia (`co-auth-asana`; la pestaña principal compartida no se toca). Si el navegador de co no tiene cookies de Asana, te pide una sola vez permiso para copiar las cookies de asana.com de tu Chrome (no copia nada más), o espera a que inicies sesión en su ventana. Abre la consola para desarrolladores de Asana y el formulario de token nuevo, llama al token `co on <this computer> <date>` y te marca lo que te toca a ti: aceptas los términos de la API de Asana y pulsas **Create token**. Después lee el token, lo comprueba con Asana y lo guarda cifrado, igual que `co env set ASANA_ACCESS_TOKEN <pat> --secret` (que también sirve). Si ya hay un token que funciona, se conserva y no se crea otro. El token nunca se imprime.

Termine como termine, y antes de pedirte que pegues nada, la pestaña de la consola se sustituye por una sola línea para que el token no quede en pantalla, y se borran del navegador de co las cookies de Asana que copió o con las que iniciaste sesión. Las cookies de Asana que el navegador de co ya tenía no se tocan.

Hay casos en los que recurre a pegar el token: si el navegador de co no está disponible, si no puede decir qué cookies tiene, si tiene cookies de Asana pero ninguna sesión iniciada (una sesión que iniciaras ahí no se podría distinguir ni borrar) o si no llega a obtener un token (no se inicia sesión o nadie pulsa Create en cinco minutos). Entonces abre [https://app.asana.com/0/my-apps](https://app.asana.com/0/my-apps) en tu navegador predeterminado y te pide el token sin mostrarlo. `co auth asana --paste` va directamente a ese paso y nunca usa el navegador de co. Sin terminal, lee una línea de la entrada estándar (`co auth asana --paste < token.txt`) y se detiene a los 30 segundos si no llega nada.

Un `ASANA_ACCESS_TOKEN` exportado en tu shell tiene prioridad sobre el guardado. 3. Compruébalo:

```text
$ co asana check
✓ Asana: acting as Alex Chen <alex@atlas.example>
  Workspace: Atlas Studio  1209000000000010
Next: co asana projects
```

`co asana` a secas imprime lo mismo; `co asana --help` muestra los comandos.

El token actúa con tus permisos: los comentarios que publica son tuyos, y Asana avisa a los seguidores de la tarea.

## Filas, nombres y gids

| lo que indicas | de dónde sale |
| --- | --- |
| un número de fila en `tasks` | la última lista de `co asana projects` |
| un número de fila en `task`, `stories` | la última lista de `co asana tasks` |
| un nombre de proyecto en `tasks` | el nombre exacto, entre comillas si lleva espacios |
| `--workspace` | un nombre o gid de `co asana check`; solo hace falta si tienes varios espacios de trabajo |
| `--assignee` | `me`, un correo o el gid de un usuario |
| un gid | `--ids`, `--json` o la primera línea de `co asana task` |

Las filas duran 15 minutos y pertenecen a la cuenta que las listó. Cada lista imprime `Listing: <id>`; `--listing <id>` fija una lista anterior. `update` y `comment` aceptan el gid de una tarea, o una fila solo si va acompañada de su `--listing`. Con `--json` no se guardan filas: los scripts usan gids.

## Leer

```text
$ co asana projects
4 projects in Atlas Studio
1.  2026-11-02  Studio  Atlas Website
2.  2026-10-28  Studio  Marketing
3.  2026-10-25  Studio  Events
4.  2026-10-20  Studio  Archive 2025
Listing: 271aa0b04b894c3db8d4a01ff2db881f (15 min; optional --listing ID pins these rows)
Next: co asana tasks 1

$ co asana tasks 1 --assignee me --due-to 2026-11-09
2 open tasks in Atlas Website
1.  open  due 2026-11-07  Alex Chen  Launch checklist
2.  open  due 2026-11-09  Alex Chen  Renew domain
Listing: 4bfe020dd5fa4e1b8460806551f537b1 (15 min; optional --listing ID pins these rows)
Next: co asana task 1
```

Las filas son columnas alineadas con el nombre al final. Los proyectos muestran el día de modificación y luego el equipo, `archived` y el gid cuando los hay; las tareas muestran el estado, el día de entrega, la persona asignada y, con `--ids`, el gid. Si el nombre de la persona asignada o del equipo ocupa más de 16 celdas de la terminal, se corta con `…` para que los nombres quepan en una línea de 80 columnas. Cada fila sigue empezando por su número (`1.`, `10.`), que es lo que aceptan `task 1` y `tasks 1`. El formato de texto es para personas; los scripts deben leer `--json`, cuya estructura no ha cambiado.

En una terminal con color, `tasks` marca el día de entrega en rojo cuando una tarea abierta está vencida, en amarillo cuando vence hoy y atenuado cuando la tarea está hecha o no tiene día de entrega. Tu propio nombre (el usuario del token) va en negrita, y el `-` de una tarea sin asignar, atenuado. Sin color (`NO_COLOR`), las palabras dicen lo mismo.

`tasks` lista las tareas abiertas, salvo que uses `--status done` o `all`; como máximo 20 (`-n` hasta 250), empezando por las modificadas más recientemente. Una tarea sin día de entrega queda fuera siempre que uses `--due-from` o `--due-to`. Una tarea que vence a una hora concreta aparece en el día local de esa hora.

`co asana task <ref>` muestra el estado, la persona asignada, el día de entrega, los seguidores, los proyectos, los campos personalizados, el enlace, la descripción y los comentarios. `co asana stories <ref>` muestra todo lo que Asana registró, de lo más antiguo a lo más reciente y con quién lo hizo: los comentarios y su propia actividad, como las asignaciones.

```text
$ co asana stories 1
3 stories on Launch checklist
  2026-11-02 09:00 Priya Nair  assigned: Priya Nair assigned to Alex Chen
  2026-11-02 09:01 Priya Nair  comment_added: Alex, can you own this? The site goes live on the 10th.
  2026-11-02 20:00 Alex Chen  comment_added: Yes, I'll finish it by 7 Nov.
Next: co asana task 1
```

`--json` imprime los registros de la propia Asana en stdout y la línea `Next:` en stderr.

## Para co rem: `changes` y `show`

Una fuente de REM es su comando `co` (decisión de diseño 081, #3249): REM pregunta a `co asana changes` qué ha cambiado y a `co asana show` por una tarea, y no guarda copia de ninguna de las dos cosas. Ambos son de solo lectura y puedes ejecutarlos tú.

`co asana changes --since <time>` lista las tareas modificadas después de ese momento, empezando por el cambio más antiguo. La hora necesita su zona (`2026-11-01T09:00+11:00` o `...Z`); sin ella, termina con código 2 antes de enviar nada. Por defecto lee las tareas asignadas a ti en todos los espacios de trabajo de la cuenta (una petición por espacio; `--workspace` lee solo uno). `--project <row, ID or exact name>`, que se puede repetir, lee en cambio todas las tareas de esos proyectos; si tienes varios espacios de trabajo, un nombre de proyecto necesita también `--workspace`. Se incluyen las tareas completadas, porque completar una tarea es un cambio, y también las que tienen un comentario nuevo. No se listan las tareas eliminadas ni las que se han reasignado a otra persona, salvo que `--project` indique su proyecto. Un `--since` posterior al momento actual termina con código 2.

```text
$ co asana changes --since 2026-11-01T00:00+11:00
2 tasks assigned to you changed since 2026-11-01 00:00
  2026-11-02 20:30  1209000000000300  Launch checklist
  2026-11-03 20:55  1209000000000330  Book venue
Next: co asana show 1209000000000300
```

Con `--json`:

```json
{
  "since": "2026-11-01T00:00:00+11:00",
  "until": "2026-11-21T07:15:56+00:00",
  "items": [
    {"id": "1209000000000300", "time": "2026-11-02T09:30:00.000Z", "title": "Launch checklist",
     "project": "Atlas Website", "link": "https://app.asana.com/0/1209000000000200/1209000000000300"}
  ]
}
```

`until` es el momento en que empezó la lectura: pásalo como el siguiente `--since` y no se perderá ningún cambio intermedio. Una tarea modificada mientras se leía puede aparecer en las dos listas, así que conserva una por cada `id` y `time`. `time` es el `modified_at` de Asana; es `null` cuando Asana no envió ninguno, y esas tareas van al final.

`co asana show <ref>` imprime lo mismo que `co asana task`. Con `--json` es un solo elemento, con la estructura que REM lee de todas las fuentes:

```json
{
  "id": "1209000000000300",
  "title": "Launch checklist",
  "text": "Final checks before the Atlas site goes live.\n\nComments (oldest first):\n- 2026-11-02T09:01:00.000Z Priya Nair: Alex, can you own this? ...\n- 2026-11-02T09:30:00.000Z Alex Chen (you): Yes, I'll finish it by 7 Nov.\n\n(1 activity record(s) by Asana, such as assignment or completion, not quoted)",
  "author": "Priya Nair", "author_id": "1209000000000101",
  "time": "2026-11-02T09:30:00.000Z",
  "link": "https://app.asana.com/0/1209000000000200/1209000000000300",
  "status": "open", "completed_at": null,
  "assignee": "Alex Chen", "assignee_id": "1209000000000100", "assigned_to_you": true,
  "due": "2026-11-07",
  "projects": ["Atlas Website"],
  "comments": [
    {"author": "Priya Nair", "author_id": "1209000000000101", "you": false,
     "time": "2026-11-02T09:01:00.000Z", "text": "Alex, can you own this? ..."},
    {"author": "Alex Chen", "author_id": "1209000000000100", "you": true,
     "time": "2026-11-02T09:30:00.000Z", "text": "Yes, I'll finish it by 7 Nov."}
  ]
}
```

`text` es la descripción seguida de todos los comentarios, del más antiguo al más reciente, con `(you)` detrás de los del dueño del token; la actividad propia de Asana se cuenta, pero no se cita. `you` y `assigned_to_you` comparan ID de usuario de Asana, nunca nombres, así que nadie que se llame como tú se confunde contigo (para eso, `--json` lee en nombre de quién actúa el token). `author` es quien creó la tarea. `completed_at` es cuándo se completó (`null` mientras está abierta); un comentario posterior mueve `time`, no `completed_at`. Una cita `asana:<id>` se abre con `show`, así que muestra la tarea tal como está ahora; compara `time` con el momento en que se citó para saber si cambió. Si la tarea se ha eliminado o ya no es visible, termina con código 1.

## Escribir: vista previa y luego `--yes`

```text
$ co asana update 1209000000001001 --due-on 2026-11-14
Preview — would change Launch checklist. Nothing changed in Asana.
  task:        Launch checklist  1209000000001001
  due:         2026-11-07 → 2026-11-14
Next: co asana update 1209000000001001 --due-on 2026-11-14 --yes

$ co asana update 1209000000001001 --due-on 2026-11-14 --yes
✓ Updated Launch checklist  1209000000001001: due 2026-11-14
Next: co asana task 1209000000001001

$ co asana comment 1209000000001003 "Thanks Bob, Wednesday works"
Preview — would comment on Send logo files. Nothing changed in Asana.
  task:        Send logo files  1209000000001003
  comment:     Thanks Bob, Wednesday works
Next: co asana comment 1209000000001003 'Thanks Bob, Wednesday works' --yes
```

- `update` cambia solo lo que indicas: `--due-on YYYY-MM-DD`, `--done` u `--open`. Rechaza una tarea que vence a una hora concreta (código 2), porque `--due-on` borraría la hora; cámbiala en Asana.
- `comment <gid> -` lee el texto de la entrada estándar. El texto se envía exactamente como lo das, incluido un salto de línea final.
- Una escritura cuyo resultado se desconoce (Asana agotó el tiempo de espera o respondió 5xx después de enviar la petición) termina con código 1, con "the change may have been saved. Check before running it again." y un `Next:` que lee la tarea. Nunca se vuelve a enviar automáticamente.

## Errores

Cada fallo imprime `✗ <cause>` y un único comando `Next:` en stderr.

| código | causa | se imprime (ejemplos) | Next |
| --- | --- | --- | --- |
| 1 | no hay token | `ASANA_ACCESS_TOKEN is not set in ~/.co/keys.env. Create a personal access token at https://app.asana.com/0/my-apps; co auth asana saves it (or co env set ASANA_ACCESS_TOKEN <pat> --secret)` | `co auth asana` |
| 1 | token rechazado | `Asana rejected ASANA_ACCESS_TOKEN: Not Authorized. Make a new token at https://app.asana.com/0/my-apps and save it with co auth asana` | `co auth asana` |
| 1 | el token guardado no se puede abrir | `ASANA_ACCESS_TOKEN is saved encrypted but cannot be opened: no agent key at ~/.co/keys/agent.key. …` | `co init` (si falta la clave del agente); si no, guarda el token de nuevo |
| 1 | tarea desconocida u oculta | `No Asana task 1209000000009999, or this token cannot see it (… HTTP 404)` | `co asana tasks "<project>"` |
| 1 | límite de peticiones tras los reintentos | `Read 0 tasks, incomplete; nothing was listed: Asana asked to wait 30 s before the next request (HTTP 429). Try again later` | `co asana check` |
| 1 | la lista se cortó a medias | `Read 1 task, incomplete; nothing was listed: Asana: Server Error (HTTP 500)` | `co asana check`; volver a listar es seguro |
| 1 | resultado de la escritura desconocido | `Asana: Server Error (HTTP 500); the change may have been saved. Check before running it again.` | `co asana task <gid>` / `co asana stories <gid>` |
| 2 | lista caducada o inexistente | `No recent Asana projects list to take row 1 from` | `co asana projects` |
| 2 | fila en una escritura sin `--listing` | `Row 1 needs the --listing it came from before anything is changed; or give the task gid` | `co asana tasks "<project>"` |
| 2 | nombre de proyecto o de espacio de trabajo desconocido | `No project named 'Website' in Atlas Studio` | `co asana projects` |
| 2 | fecha incorrecta, `--done` junto con `--open` | `--due-on takes a date like 2026-10-16, not '14/11/2026'` | `co asana update --help` |
| 2 | la tarea vence a una hora concreta | `Task … is due at a time (…); --due-on would drop the time. Change it in Asana` | `co asana task <gid>` |

## Límites

- No crea, elimina, asigna ni renombra tareas, no borra una fecha de entrega ni mueve una tarea que vence a una hora concreta.
- `tasks` lee todas las páginas y filtra en tu equipo; un proyecto muy grande necesita tantas peticiones como páginas de 100 tenga.
- `changes` sin `--project` solo ve las tareas asignadas a ti ahora: una tarea reasignada a otra persona desaparece sin que se liste ningún cambio.
- `changes` usa `modified_at`. Asana documenta que un comentario nuevo o eliminado lo actualiza; uno editado puede que no, así que esa tarea podría no aparecer.
- Solo tokens de acceso personal; sin OAuth.

## Pruebas

```bash
pytest tests/unit/test_asana.py tests/unit/test_asana_commands.py   # fake Asana, no network
cd examples/co-asana-evals
co benchmark check co-asana
co eval run co-asana --agent agent.py --skill co-asana --invoke explicit --runs 1 --max-iterations 15
```

La evaluación ejecuta los comandos reales sobre el espacio de trabajo sintético; nunca llega a Asana. Consulta [examples/co-asana-evals/README.md](https://github.com/openonion/connectonion/blob/main/examples/co-asana-evals/README.md).
