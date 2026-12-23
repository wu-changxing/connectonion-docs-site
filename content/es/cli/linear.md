---
title: "CLI de Linear: lista, crea y actualiza issues (co linear) | ConnectOnion"
description: "Una CLI de Linear para la terminal y los agentes de IA. Busca, lee, crea, actualiza y comenta issues. Las escrituras muestran una vista previa hasta que añades --yes."
heading: "CLI de Linear (`co linear`)"
source: "357412b79284"
anchors: ["setup","names-not-ids","commands","read","write-preview-then-yes","errors","limits","testing"]
---

Lista, lee, busca, crea, actualiza y comenta issues de Linear desde la terminal, con tu propia cuenta. Usa la API GraphQL de Linear (`https://api.linear.app/graphql`) con una clave de API personal (#2049).

Todas las lecturas son de solo lectura. `create`, `update` y `comment` imprimen una vista previa y no cambian nada hasta que añades `--yes`.

> Estado: probado con un espacio de trabajo real el 2026-10-01 (todas las lecturas, un issue y un estado desconocidos, y crear → comentar → actualizar con la prueba real_api), y con un Linear simulado en las pruebas unitarias; consulta [Pruebas](#testing).

## Configuración

1. En Linear, abre **Settings → Security & access → Personal API keys** y crea una clave. Empieza por `lin_api_`.
2. Guárdala cifrada:

   ```bash
   co env set LINEAR_API_KEY lin_api_... --secret
   ```

   Sin `--secret` se escribe en texto plano en `~/.co/keys.env`, lo que también funciona. Un `LINEAR_API_KEY` exportado en tu shell tiene prioridad sobre ambos.
3. Compruébala:

   ```bash
   co linear check
   # ✓ Linear workspace Acme linear.app/acme
   #   Acting as Ellis <ellis@example.com>
   # Next: co linear issues --mine
   ```

La clave actúa con tus permisos. Los issues y comentarios que crea son tuyos.

## Nombres, no ID

Los issues se nombran con el identificador que usa la gente, `ENG-123`. Todo lo demás se nombra como lo muestra Linear, y el comando busca el ID:

| indicas | significa | lístalos con |
| --- | --- | --- |
| `--team ENG` | la clave de un equipo (o su nombre exacto) | `co linear teams` |
| `--state "In Progress"` | un estado del flujo de trabajo; en `update`, del equipo del propio issue | `co linear states --team ENG` |
| `--project "Q4 Launch"` | el nombre de un proyecto | `co linear projects` |
| `--label bug` | una etiqueta de ese equipo o del espacio de trabajo | `co linear labels --team ENG` |
| `--assignee me` / `--assignee bo@example.com` | tú, o el correo de un miembro | `co linear users` |
| `--priority 2` / `--priority high` | 0 ninguna, 1 urgente, 2 alta, 3 media, 4 baja |  |

Los nombres se comparan sin distinguir mayúsculas de minúsculas. Un nombre desconocido sale con 1, lista los válidos e indica el comando que los lista:

```text
✗ No label in ENG 'bgu'. Valid: Bug, auth
Next: co linear labels --team ENG
```

## Comandos

### Leer

```bash
co linear issues --mine                         # your open issues, newest update first
co linear issues --team ENG --state "In Progress" -n 50
co linear issues --project "Q4 Launch" --json
co linear issue ENG-123                         # details, labels, link, description, comments
co linear search "login redirect"               # Linear's full-text search, open or closed
co linear teams | projects | states | labels | users
co linear check
```

`issues` omite los issues completados y cancelados, salvo que `--state` nombre uno de esos estados (`--state Done` lista el trabajo terminado). Las listas imprimen una línea por issue:

```text
2 open issues assigned to you
ENG-2  In Progress  High         Ellis  2026-09-30  Login redirect loops
ENG-1  Todo         No priority  -      2026-09-01  Old crash
Next: co linear issue ENG-2
```

`--json` imprime los mismos campos (`id`, `title`, `state`, `assignee`, `priority`, `updated`) como un array JSON en stdout; la línea `Next:` va a stderr para que stdout se pueda analizar. `co linear issue ENG-123 --json` añade `url`, `team`, `project`, `labels`, `created`, `description` y `comments`.

### Escribir: vista previa y después `--yes`

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority 2 --assignee me
co linear update ENG-123 --state Done --assignee me --priority 1
co linear comment ENG-123 "Fixed in #42"
```

Cada uno imprime lo que haría, con los nombres ya resueltos, y el comando exacto que hay que ejecutar con `--yes`:

```text
Preview — would change ENG-2 Login redirect loops. Nothing changed in Linear.
  state:       In Progress → Done
Next: co linear update ENG-2 --state Done --yes
```

Una descripción o un comentario largos pueden llegar por la entrada estándar con `-`:

```bash
cat report.md | co linear create "Crash on login" --team ENG --description - --yes
echo "Fixed in #42" | co linear comment ENG-123 - --yes
```

`create` pone el issue en el estado por defecto del equipo. `update` cambia solo los campos que indicas. Linear avisa a los suscriptores del issue de las actualizaciones y los comentarios.

## Errores

Todos los fallos salen con 1 e imprimen en stderr la causa y un único comando `Next:`.

| causa | se imprime | siguiente |
| --- | --- | --- |
| no hay clave | `LINEAR_API_KEY is not set in ~/.co/keys.env. Create a personal API key in Linear Settings → Security & access → Personal API keys, then save it` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| clave revocada o incorrecta | `Linear rejected LINEAR_API_KEY: You need to authenticate to access this operation. …` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| issue desconocido | `No issue ENG-999 in this workspace` | `co linear search "<words from its title>"` |
| nombre desconocido | `No team 'XYZ'. Valid: ENG, OPS` | el comando que lista los nombres |
| cualquier otro error de GraphQL | `Linear: <Linear's message>` | `co linear check` |

`update` sin nada que cambiar sale con 2 e indica `co linear update --help`.

## Límites

- Los listados leen una página de hasta 250 registros (equipos, estados, etiquetas, proyectos, miembros). Un espacio de trabajo más grande todavía no se pagina.
- El responsable puede ser `me` o un correo; no se busca por nombre visible.
- Esta versión no permite eliminar ni archivar, editar etiquetas, usar ciclos ni OAuth.

## Pruebas

```bash
pytest tests/unit/test_linear_commands.py                 # fake Linear, no network
pytest -m real_api tests/e2e/real_api/test_real_co_linear.py -s
```

La prueba real encuentra la clave igual que los comandos (shell, `~/.co/keys.env` y después el almacén de `--secret`), y se omite si no está definida en ningún sitio.

La prueba real lee todos los listados; después crea un issue titulado `[co linear real_api test] safe to close …` en el primer equipo (o en `LINEAR_TEST_TEAM`), lo comenta y lo pasa a un estado completado. El issue cerrado se queda en el espacio de trabajo.
