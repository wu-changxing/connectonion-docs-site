---
title: "Elegir configuración global o de proyecto | ConnectOnion"
description: "Elige el archivo global keys.env o el archivo explícito de un proyecto con co --env-file. Entiende las variables de proceso y las credenciales de proveedor por cuenta completa."
heading: "Selección del entorno (implementación de la 1.8.4)"
source: "b98931fd1947"
anchors: ["seeing-and-editing-the-selected-file","auth-refresh-and-identity","migration-from-183","recovery"]
---

Todos los ajustes dotenv que gestiona ConnectOnion usan por defecto `~/.co/keys.env`, sea cual sea el directorio de trabajo. Si se hereda `AGENT_CONFIG_PATH`, se selecciona otro directorio global y su `keys.env`. Un archivo dotenv no puede redirigir esa ruta. `co init` inicializa la configuración y la identidad globales. Rechaza `--env-file` con el código de salida 2; omite ese selector en la inicialización global.

Ejecuta `co` para ver una guía breve de comandos y ejemplos de configuración, o `co --help` para la lista completa de comandos. `co init ./` inicializa un proyecto de forma explícita.

Para usar el archivo de un proyecto, indícalo de forma explícita, con la opción **antes** del comando:

```sh
co gmail inbox
co --env-file /path/to/project/.env gmail inbox
co --env-file /path/to/project/.env auth google
co --env-file /path/to/project/.env auth microsoft
co --env-file /path/to/project/.env status
```

El archivo seleccionado sustituye al archivo env global; no se recurre al global clave por clave. Si el archivo seleccionado de forma explícita falta, no se puede leer o está mal formado, se falla con el código de salida 2 antes de ejecutar el comando. La excepción es `co env`, que se ejecuta con cualquier archivo seleccionado para poder indicar que falta o qué línea está mal. Las rutas relativas parten del directorio de trabajo desde el que ejecutas el comando. Las absolutas dan la misma selección desde cualquier directorio.

## Ver y editar el archivo seleccionado

`co env` muestra qué contiene el archivo seleccionado, cuáles de sus valores sustituye el shell y qué registro de proveedor se ignora porque el proceso aporta otro. `co env set KEY VALUE` y `co env unset KEY` lo editan directamente, con el mismo bloqueo que usa la renovación de los proveedores. `set` rechaza los campos de cuenta de un proveedor y `unset` los elimina como registro completo, así que nunca se puede editar un registro hasta que describa dos cuentas. Consulta [`co env`](env.md).

```sh
co env                                  # global ~/.co/keys.env
co --env-file /path/to/project/.env env # the project file, same selector rule
co env set OPENAI_API_KEY sk-...
```

Un agente alojado añade una capa: `host()` (lo que ejecuta `python agent.py`) lee también el `.env` del propio proyecto, por debajo del entorno del proceso y por encima de `~/.co/keys.env`. Ahí es donde `co create` escribe el `CO_INVITE_CODE` del agente. Los comandos `co` siguen sin recoger nunca un `.env` del directorio en el que se ejecutan. Consulta [host()](../network/host.md).

Las variables heredadas del proceso tienen prioridad sobre los ajustes del archivo. En Google y Microsoft, aportar cualquier variable de token de acceso, token de renovación, caducidad, permisos o correo selecciona el **registro completo del proceso**. Los campos que faltan siguen faltando; nunca se toman de otro origen. Al arrancar, la CLI espera a que se seleccione el archivo antes de cargar los ajustes, así que un archivo global mal formado no puede bloquear un archivo válido seleccionado de forma explícita. Los imports normales del SDK siguen cargando enseguida los ajustes globales. Un cliente queda vinculado a su registro al construirse. Si cambias el entorno después, tienes que construir otro cliente.

## Autenticación, renovación e identidad

Los clientes de Gmail, Drive, Calendar y YouTube de Google comparten el mismo registro de Google. Outlook y Microsoft Calendar comparten el registro de Microsoft. Se mantienen los nombres existentes: `<PROVIDER>_ACCESS_TOKEN`, `REFRESH_TOKEN`, `TOKEN_EXPIRES_AT`, `SCOPES`, `EMAIL`. No se crea un segundo almacén global.

Al dar el consentimiento se guarda un registro completo en el archivo seleccionado. La renovación conserva el correo, los permisos y el token de renovación cuando el proveedor los omite. La renovación de credenciales heredadas del proceso se queda en memoria; no puede sobrescribir un archivo que contiene otra cuenta. Usa la selección de archivo si quieres que las renovaciones se guarden.

La renovación en un archivo mantiene un bloqueo acotado entre procesos durante la llamada de red y el guardado atómico. Un proceso en espera reutiliza un token válido más reciente para el mismo correo verificado o para la misma concesión de renovación. Un cambio de cuenta falla antes de escribir. Si un registro antiguo no tiene ni un correo ni un token de renovación que coincidan, reintenta con un cliente nuevo; el mecanismo de resolución no puede demostrar que siga siendo la misma cuenta. Las escrituras conservan los ajustes no relacionados y, en Unix, usan permisos de archivo solo para el dueño.

No se inventa ningún permiso. Si faltan los metadatos de los permisos, es la operación real con el proveedor la que determina si hay acceso; los diagnósticos lo señalan como metadatos incompletos. Una renovación correcta puede recuperar los metadatos reales de los permisos del proveedor. La API sigue siendo la que decide, y una operación denegada sale con un código distinto de cero.

La identidad de firma por defecto también es global. Un `--env-file` explícito usa la identidad del `.co` contiguo al archivo seleccionado, si existe; si no, la identidad global. Se sigue admitiendo `project_identity(co_dir=...)` explícito en el SDK. Se conservan las claves y los archivos de los proyectos existentes. `co create` y la inicialización explícita de proyectos siguen disponibles.

## Migración desde la 1.8.3

Los PR #1381/#1382 implementaron una carga canónica que **daba prioridad al proyecto**. El cambio de la 1.8.4 sustituye esa política a propósito. `--env-file` es el único selector de la CLI. Antes de la 1.8.4 no existía ningún comando `co env`; el que se añadió en la 1.8.4 muestra y edita el archivo que eligió el selector, y nunca selecciona un archivo por sí mismo.

Las aplicaciones que importan `connectonion` ahora cargan solo los ajustes globales. Para mantener el entorno propio del proyecto de una aplicación, carga su archivo de forma explícita en tu aplicación antes de importar ConnectOnion, o aporta variables de proceso desde tu lanzador. Esos valores pasan a ser configuración del proceso a cargo de quien lo llama.

En la automatización de la CLI, cambia `co gmail ...` por `co --env-file /absolute/.env gmail ...` donde quieras usar la cuenta del proyecto. Mantén en ese archivo todos los campos de una cuenta. No copies permisos ni un correo de otro registro para que uno incompleto parezca conectado. Los archivos de proyectos antiguos no se reescriben ni se eliminan automáticamente.

El despliegue también usa el env seleccionado. El valor global por defecto excluye del contenido exportado las credenciales personales de Google y Microsoft y los campos de identidad del operador; un `--env-file` explícito elige el archivo de la aplicación que se exporta. Nunca se exporta el entorno completo del sistema operativo. Una ruta env en `host.yaml` ya no selecciona de forma implícita un archivo de proyecto; actualiza el comando de despliegue para seleccionarlo de forma explícita.

## Recuperación

| Fallo | Salida | Siguiente comando |
| --- | --- | --- |
| El archivo seleccionado falta, no se puede leer o está mal formado | 2 | `co env` con el mismo selector: indica la línea que está mal; o `co env set`, que crea el archivo si falta |
| Proveedor sin configurar o revocado de forma explícita | 1 | `co auth google` o `co auth microsoft`, con el mismo selector |
| Falta la clave de intermediación de OpenOnion o se rechaza | 1 | `co auth` |
| Fallo de red o del proveedor, respuesta de renovación no válida, cambio de cuenta simultáneo | 1 | `co status`, y después reintenta la lectura que querías |
| Denegación de permisos real de Google/Graph | 1 | El comando de autenticación del proveedor que imprime la operación fallida |

`co env`, `co status`, `co doctor` y `co keys` examinan los mismos orígenes seleccionados. Los diagnósticos por defecto muestran el origen y el estado, nunca los valores de los tokens. No uses `--reveal` en logs compartidos. Un comando de proveedor que no encuentra ningún token, o encuentra un registro incompleto, nombra el origen que leyó y remite a `co env` antes de su línea `Next: co auth …`. Este documento describe la rama de implementación, no una 1.8.4 publicada.

El resumen del entorno oculta todos los valores por defecto; `co env --json` ofrece los mismos orígenes, con los valores ocultos, para scripts. `co env get` sigue la selección de proveedor por registro completo en lugar de rellenar con otro origen los campos de cuenta que falten.
