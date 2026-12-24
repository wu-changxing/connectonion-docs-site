---
title: "co env: consultar y editar la configuración del entorno | ConnectOnion"
description: "Consulta de dónde sale cada ajuste con los valores ocultos, define o elimina ajustes y diagnostica archivos keys.env mal formados con co env."
heading: "`co env`: consulta, define y repara el archivo env seleccionado"
source: "23389e762d5d"
anchors: ["what-co-env-shows","set-and-unset-rules","a-broken-file","exit-codes","where-else-the-selected-file-shows-up"]
---

Disponible desde la 1.8.4. `co env` trabaja con el archivo env seleccionado en cada ejecución: por defecto el global, `~/.co/keys.env`, o el que indique `co --env-file PATH` (consulta [Selección del entorno](environment.md)). Nunca selecciona un archivo por su cuenta ni toca las variables de tu shell.

```bash
co env                              # every setting, all values hidden, with its source
co env --json                       # redacted sources as JSON
co env show --reveal                # the same with full values (keep out of shared logs)
co env path                         # the selected file's path, bare, for $(co env path)
co env get OPENAI_API_KEY           # one value, bare, as a command would see it
co env set OPENAI_API_KEY sk-...    # save one setting; creates the file if needed
co env unset OPENAI_API_KEY         # remove one setting
co --env-file ./project.env env     # the same commands on a project file
```

## Qué muestra `co env`

```
Env file: ~/.co/keys.env (global)
SETTING             VALUE               SOURCE
OPENONION_API_KEY    [redacted]          file
MODEL               [redacted]          process (overrides file)
GOOGLE_EMAIL        [redacted]          ignored: process provider record
All values are hidden; use show --reveal for full values.
Next: co env set <KEY> <value>
```

- **SOURCE** indica qué ajuste prevalece. `process overrides file` significa que tu shell exporta el mismo nombre con otro valor, y los valores del proceso tienen prioridad. `ignored` marca un registro de proveedor que está en el archivo cuando el shell aporta otro; los registros se usan enteros, nunca se combinan (ver #1444).
- Todos los valores aparecen como `[redacted]` por defecto, incluidos los nombres personalizados, las contraseñas y las URL que contienen credenciales. `show --reveal` muestra de forma explícita los valores completos.
- `co env --json` y `co env show --json` muestran la procedencia con los valores ocultos, incluidos los ajustes de proveedores y de ConnectOnion que solo existen en el proceso. JSON no se puede combinar con `--reveal`.
- `get` imprime de forma explícita un único valor efectivo. Los campos de Google y Microsoft salen del mismo registro completo que usan los comandos del proveedor. Si falta un campo en un registro del proceso, no se recurre a otra cuenta del archivo: termina con código 1.
- El archivo se lee tal cual; no se carga nada en el proceso.

## Reglas de `set` y `unset`

`co env set` reescribe el archivo de forma atómica, con el mismo bloqueo que usa la renovación de los proveedores. Conserva todos los comentarios y las líneas ajenas, pone entre comillas los valores con espacios y, en Unix, deja el archivo accesible solo para su dueño (`0600`). Las claves existentes se sustituyen en su sitio; las nuevas se añaden al final.

Hay tres tipos de nombres que se rechazan, cada uno con el comando que debes usar en su lugar:

| Nombre | Por qué | Usa en su lugar |
| --- | --- | --- |
| `AGENT_CONFIG_PATH` | Elige qué directorio global se lee, así que un archivo de ese mismo directorio no puede definirlo | `export AGENT_CONFIG_PATH=/path/to/.co` en tu shell |
| `GOOGLE_ACCESS_TOKEN`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_TOKEN_EXPIRES_AT`, `GOOGLE_SCOPES`, `GOOGLE_EMAIL` | El registro de una cuenta se escribe entero; un campo editado podría describir una cuenta distinta de la del resto | `co auth google` |
| Los mismos cinco campos `MICROSOFT_*` | La misma regla | `co auth microsoft` |

`co env unset` sobre cualquiera de los campos de esos registros elimina el registro **completo**, y lo dice. Es la forma admitida de desconectar una cuenta de un archivo.

Si tu shell exporta el nombre que acabas de definir, `set` lo guarda de todos modos y te avisa de que el valor del shell seguirá teniendo prioridad hasta que hagas `unset` allí.

## Un archivo dañado

Una línea mal formada en `~/.co/keys.env` (una clave pegada con una comilla suelta, una línea sin `=`) detiene todos los comandos `co` con el código 2:

```
~/.co/keys.env: invalid syntax on line 7. Next: co env
```

`co env` es el único comando que sigue funcionando con ese archivo. Repite el número de la línea (nunca su contenido, que puede ser un secreto) y termina con código 2 hasta que corriges la línea en un editor. `co env set` se niega a reescribir un archivo que no puede interpretar, así que la línea dañada nunca se descarta en silencio.

## Códigos de salida

| Código | Significado | Siguiente comando (impreso) |
| --- | --- | --- |
| 0 | Hecho | `co env set <KEY> <value>`, `co env get <KEY>`, o `co init` cuando el archivo global aún no existe |
| 1 | `get` o `unset` indicaron un ajuste que no existe | `co env set <KEY> <value>` / `co env` |
| 2 | Nombre incorrecto, nombre protegido, archivo seleccionado de forma explícita que no existe o archivo que no se puede interpretar | El comando que indica el mensaje: `co env`, `co env set …`, `co auth google` o un `export` del shell |

`co env path` y `co env get` imprimen solo el valor para que puedas usarlos con `$(...)`; son los dos únicos comandos que no imprimen una línea `Next:`.

## Dónde más aparece el archivo seleccionado

`co status`, `co doctor` y `co keys` consultan las mismas fuentes seleccionadas y proponen `co env set …` como solución cuando falta la clave de un proveedor. `co gmail`, `co gdrive`, `co gcalendar`, `co youtube`, `co outlook` y sus clientes del SDK dicen qué archivo (o si fue el proceso) aportó un registro de cuenta incompleto, y remiten a `co env` antes de pedirte que vuelvas a autorizar.
