---
title: "CLI de Jira de solo lectura: issues y comentarios (co jira) | ConnectOnion"
description: "Una CLI de solo lectura para Jira Cloud. Lista proyectos, lee issues con sus comentarios y mira qué ha cambiado desde una fecha. En la preview 1.9.9."
heading: "CLI de Jira (`co jira`)"
source: "611ae3c3f152"
anchors: ["connect-a-test-account","read-what-changed","json-and-live-citations","limits-and-verification"]
---

Lee con `co jira` las issues de Jira Cloud en las que participas, un proyecto entero o una sola issue con sus comentarios. Todos los comandos son de solo lectura y no escriben copias de la fuente ni puntos de control locales.

## Conecta una cuenta de prueba

Usa una cuenta autorizada para leer el proyecto de Jira Cloud que elijas. Empieza por `co jira verify --help`. Define la raíz del sitio y el correo, y luego introduce el token con entrada oculta en Bash o Git Bash (nunca pegues su valor literal en un comando, una captura, un chat ni un archivo de código):

```sh
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
co jira verify
co jira projects
```

Usa el correo asociado a tu token de Atlassian y un token compatible con acceso de lectura. La verificación comprueba esa cuenta, no el acceso a todos los proyectos. Para otra configuración seleccionada, mantén `co --env-file PATH` en todos los comandos. Un error de autenticación indica el paso seguro para recuperarte.

## Lee lo que ha cambiado

```sh
co jira changes --since 2026-11-01T00:00:00Z
co jira changes --project ALPHA --since 2026-11-01T00:00:00Z --json
co jira changes --project ALPHA --issues ALPHA-1 --since 2026-11-01T00:00:00Z
co jira show ALPHA-1
co jira issues ALPHA ALPHA-1 ALPHA-2 --json
```

Sin `--project`, `changes` lee las issues en las que participas (como persona asignada, informadora u observadora) en todos los proyectos que tu token puede leer, igual que `co asana changes` lee las tareas asignadas a ti. `--project` lee en cambio todas las issues de ese proyecto; repite `--issues` para limitarlo a issues concretas. Un comentario nuevo modifica la issue, así que también se lista. `show` lee una issue con todos sus comentarios; la opción `--project` rechaza una clave de otro proyecto antes de leer. Se leen todas las páginas de búsqueda y de comentarios antes de dar el resultado por bueno. Que un elemento esté eliminado o no sea accesible no demuestra que una lectura vacía haya ido bien.

## JSON y citas en vivo

Sin `--json`, ambos comandos imprimen filas para personas. `changes --json` devuelve `{since, until, scope, items}`. Cada elemento tiene `id`, `version`, `time`, `title`, `project`, `status` y `link`. Pasa `until` como el siguiente `--since`; los límites son inclusivos y pueden repetir un elemento, así que deduplica por id y version. Quien llama gestiona el cursor; el comando no escribe ninguno.

`show --json` devuelve `id`, `title`, `text`, `author`, `author_id`, `time`, `link`, `source`, `version`, `project`, `status`, `resolved_at`, `assignee`, `assignee_id`, `assigned_to_you`, `due` y `comments`. `text` es la descripción convertida desde ADF, seguida de todos los comentarios, del más antiguo al más reciente, con su autor y su hora, y `(you)` detrás de los tuyos. Cada comentario lleva `author_id` y `you`, porque dos personas pueden llamarse igual. No se leen los adjuntos ni el historial de cambios. `version` sigue la hora de actualización de la propia Jira, que cambia con cada edición y cada comentario, así que `changes` y `show` coinciden en ella; no es una copia guardada.

Cita `jira:ALPHA-1` y léela con `co jira show ALPHA-1 --json`. El contenido puede haber cambiado desde que se citó. Si la issue no existe o no es accesible, se informa del fallo; no se sustituye por ninguna copia histórica. REM se encarga de seleccionar y aprobar las fuentes; que un token de Jira funcione no implica consentimiento para leerla.

Con `--json`, los datos van solo a stdout; los errores y el siguiente paso van a stderr. Las lecturas correctas, incluida una lista de cambios vacía, terminan con código 0. Los fallos de la fuente terminan con código 1, sin una lista parcial dada por buena; los errores de uso de la CLI terminan con código 2. Sigue el comando de recuperación impreso antes de reintentar.

## Límites y verificación

No hay creación, actualización, eliminación, sincronización, exportación ni almacén local de copias. Usa `co jira <command> --help` para ver ejemplos y el comando siguiente. Antes de usar la fuente en un flujo automatizado, comprueba una issue de prueba sin datos sensibles, un intervalo sin cambios, el rechazo entre proyectos y la lectura del JSON. Validar solo la CLI de la fuente no demuestra la aceptación en la etapa nocturna genérica de REM ni en Reader.
