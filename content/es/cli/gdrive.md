---
title: "CLI de Google Drive (gdrive CLI) para archivos grandes | ConnectOnion"
description: "Una CLI de Google Drive (gdrive CLI) para subir y descargar archivos grandes. co gdrive get se reanuda tras una interrupción. Los archivos se quedan en el disco, fuera de los mensajes MCP y de la ventana de contexto del modelo."
heading: "CLI de Google Drive (`co gdrive`)"
source: "f96251547b1e"
anchors: ["quick-start","setup","commands","co-gdrive-recent-files","co-gdrive-search-ltquerygt-find-by-name","co-gdrive-info-ltfull-file-idgt-inspect-without-downloading","co-gdrive-get-ltgt-download","co-gdrive-list-all-every-file-with-checksums","co-gdrive-verify-ltfilesgt-is-it-already-on-drive","co-gdrive-share-ltidgt-ltemailgt-and-co-gdrive-access-ltidgt-sharing","co-gdrive-put-ltpathgt-upload","co-gdrive-rm-ltgt-trash","piping","using-it-from-an-agent","troubleshooting","faq","is-co-gdrive-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","see-also"]
---

`co gdrive` es una CLI de Google Drive, también llamada gdrive CLI: lista, busca, descarga y sube archivos de Drive desde la terminal. Es el mismo acceso a Drive que tus agentes obtienen con la [herramienta GDrive](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gdrive.md), como comando.

La CLI lee y escribe directamente el archivo local, así que ni el tamaño de un mensaje MCP ni la ventana de contexto de un modelo limitan una subida o descarga grande. `co gdrive get` va guardando el archivo en el disco a medida que lo recibe y se reanuda tras una interrupción. `co gdrive put` sube desde el archivo local con el protocolo de carga reanudable de Drive.

La implementación 1.8.4 usa los ajustes globales por defecto. Selecciona un proyecto con `co --env-file /absolute/project/.env gdrive list`; consulta [selección del entorno](environment.md).

## Inicio rápido

```bash
# Connect your Google account (one-time)
co auth google

# See what changed recently (the zero-arg default)
co gdrive

# Download file #3 from the listing
co gdrive get 3 --listing <listing-id>

# Upload something
co gdrive put report.pdf
```

Cada resultado imprime un comando siguiente, también cuando la salida va a una tubería.

## Configuración

`co gdrive` necesita una cuenta de Google conectada con el permiso de Drive:

```bash
co auth google
```

Drive se añadió a los permisos solicitados **después** de Gmail y Calendar. Si autorizaste antes de eso, ejecuta `co auth google` una vez más: renovar un token no puede ampliar sus permisos, así que un token antiguo los tiene todos menos Drive. Si te ocurre, el comando te lo dice con esas palabras.

## Comandos

### `co gdrive`: archivos recientes

```bash
co gdrive                # 20 most recently modified
co gdrive list -n 50
```

Cada lista o búsqueda imprime un token que fija sus filas. Los números requieren `--listing <listing-id>` en get, info o rm; los ID completos no dependen de la caché. Los tokens quedan ligados a la cuenta confirmada por Drive y a la familia de archivos, caducan a los 15 minutos y se conservan como máximo 128 listas. Las listas simultáneas o vacías no pueden cambiar las filas anteriores. Las cachés antiguas de última lista y los números sueltos ahora fallan en lugar de seleccionar un archivo que podría ser otro.

Los archivos de la papelera quedan excluidos.

### `co gdrive search <query>`: buscar por nombre

```bash
co gdrive search report
co gdrive search "Q3 budget" -n 5
```

Conviene saber una cosa: Drive compara **prefijos de palabra, no cualquier parte del texto**. Con un archivo llamado `HelloWorld`, buscar `Hello` da resultado y `World` no. Es el comportamiento de la API, no nuestro.

### `co gdrive info <full-file-id>`: consultar sin descargar

```bash
co gdrive info <full-file-id>
co gdrive info <full-file-id> --json
```

Devuelve la cuenta confirmada por el proveedor, el ID de archivo resuelto, el nombre, el tipo MIME, la hora de modificación, el enlace web, `raw_size` (null si se desconoce), el tipo y el sufijo de exportación, y un tamaño de exportación desconocido. Usa un ID completo, o una fila con `--listing <listing-id>` de una lista o búsqueda. El JSON usa el esquema 1, con status, complete, data, error y next_command. El código 0 significa que la consulta se completó, el 1 es un fallo de funcionamiento y el 2 es una sintaxis no válida. La resolución de accesos directos se limita a 20 entradas; los ciclos, los destinos que faltan y la papelera fallan. La consulta no descarga bytes ni cambia cómo se comparte el archivo. No se verifica si el destinatario puede abrir el enlace. La integración con Gmail comprueba que Drive y Gmail confirmen la misma cuenta antes de leer el origen de un adjunto.

### `co gdrive get <#>`: descargar

```bash
co gdrive get 3 --listing <listing-id>                       # into the current directory
co gdrive get 3 --listing <listing-id> --to ~/Downloads      # into a directory
co gdrive get 3 --listing <listing-id> --to notes.md         # to an exact path
co gdrive get 1A2b3C4d5E6f7G8h        # by full file id
```

Google Docs, Sheets y Slides no tienen bytes de archivo propios, así que se **exportan** al bajar y reciben la extensión correspondiente:

| En Drive | Se descarga como |
| --- | --- |
| Google Doc | Markdown (`.md`) |
| Google Sheet | CSV (`.csv`, primera hoja) |
| Google Slides | PDF (`.pdf`) |
| Google Drawing | PDF (`.pdf`) |

Todo lo demás se descarga byte a byte. Las carpetas y los formularios no tienen ningún formato de exportación: el comando falla en lugar de escribir un archivo dañado. Los accesos directos llevan a lo que señalan.

Un archivo con bytes propios, como un vídeo, se escribe en disco a medida que llega:

- Se escribe en `NAME.part` y se renombra a `NAME` solo cuando su tamaño y su md5 coinciden con los que indica Drive. Un `.part` que no coincide se elimina, y el comando lo dice.
- Cada 5 segundos, una línea en stderr indica los bytes descargados, la velocidad y el tiempo restante (`1.2 GB of 3.7 GB (32%), 41.0 MB/s, 62 s left`); en stdout solo queda el resultado. `--quiet` desactiva esas líneas.
- ¿Se interrumpió o lo detuviste? Ejecuta el mismo comando otra vez: encuentra el `.part` y le pide a Drive solo el resto (`Range`).
- Si pasan 60 segundos sin datos o se corta la conexión, se reconecta desde lo que hay en disco, hasta 5 veces seguidas. Después se detiene con código 1, dice dónde está el `.part` e imprime el comando que reanuda la descarga.

```bash
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage          # progress on stderr
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage --quiet  # no progress lines
```

Nunca se reemplaza un archivo existente: si el nombre está ocupado (o es un enlace simbólico), la descarga se guarda como `name-1.ext`, `name-2.ext`, … y la ruta impresa dice cuál. De un nombre de Drive solo se usa el último segmento, así que un archivo compartido como `../../.zshrc` acaba en tu carpeta `--to` como `.zshrc`.

Para poner un archivo de Drive directamente en un borrador de Gmail sin enviar, conserva el listado actual de Drive y usa su número de fila:

```bash
co gmail draft list               # select an existing draft independently
co gdrive list -n 20
co gmail draft attach <draft-id> <Drive-file-id> --drive
co gmail draft attach <draft-id> <Drive-file-id> --drive --link
```

La primera forma lee el archivo y lo pone en el borrador de Gmail sin escribir una copia local. La forma con enlace no cambia ni el contenido de Drive ni los permisos con los que se comparte.

### `co gdrive list --all`: todos los archivos, con sumas de verificación

`co gdrive list` muestra los 20 archivos más recientes. Con `--all` recorre todas las páginas hasta el final, y los filtros lo acotan: `--type video` (o image, audio, pdf, folder, doc, sheet, slides, o un tipo MIME), `--in <folder-id>` para una carpeta y `--mine` para los archivos que pertenecen a esta cuenta. `--json` imprime un objeto por archivo, con `md5`, `sha256` y `owned_by_me` siempre que Drive los tenga; `co gdrive info` también los incluye.

```bash
co gdrive list --all --type video --mine --json | wc -l
```

### `co gdrive verify <files...>`: ¿ya está en Drive?

Antes de eliminar copias locales, comprueba cada una. Un archivo está `on_drive` cuando esta cuenta posee un archivo de Drive con el mismo nombre, tamaño y md5. Es `shared_copy` cuando los mismos bytes solo están en el archivo de otra persona, que desaparece si esa persona lo elimina, así que no es una copia de seguridad. Es `differs` cuando un archivo con ese nombre tiene otros bytes, y `missing` en los demás casos. Solo lee, y termina con código 0 únicamente cuando todos los archivos están `on_drive`.

```bash
co gdrive verify ~/video-work/*.mp4 --json
co gdrive verify clip.mp4 --in <folder-id>
```

### `co gdrive share <id> <email>` y `co gdrive access <id>`: compartir

`share` da acceso inmediato a una persona a un archivo o carpeta, como `reader` (por defecto), `commenter` o `writer`. Drive le envía un correo salvo que uses `--no-notify`. `access` lista quién puede abrirlo, y solo lee.

```bash
co gdrive share <folder-id> intern@example.com --role writer
co gdrive access <folder-id>
```

### `co gdrive put <path>`: subir

```bash
co gdrive put report.pdf
co gdrive put ./out/report.pdf --name "Q3 Report.pdf"
```

Sube el archivo a la raíz de tu Drive e imprime el enlace. El comando lee el archivo local y lo envía con el protocolo de carga reanudable de Drive, así que ni el tamaño de un mensaje MCP ni la ventana de contexto de un modelo limitan una subida grande.

### `co gdrive rm <#>`: a la papelera

```bash
co gdrive rm 3 --listing <listing-id>
```

Mueve el archivo a la papelera de Drive. **No** se elimina de forma permanente: restáuralo desde drive.google.com si fue un error.

## Uso con tuberías

En una terminal ves una tabla de Rich con columnas recortadas. Cuando la salida va a una tubería, cada archivo es una fila separada por tabuladores con `name`, `type`, `size`, el **ID completo del archivo** y el **número de fila** que usa `get`. Las cuatro columnas originales mantienen su posición; el número de fila es la quinta:

```bash
co gdrive list -n 100 | cut -f4      # just the ids
co gdrive search report | cut -f1    # just the names
```

Estos comandos también imprimen al final una línea de sugerencia, que no es una fila de archivo. Si vas a procesar las filas, filtra antes las que tengan cinco campos separados por tabuladores:

```bash
co gdrive list | awk -F '\t' 'NF == 5 { print $4 }'
```

La sugerencia indica un ID completo. Los números de fila siguen en la quinta columna y requieren el token de listado impreso. Filtra las líneas de metadatos y de sugerencia al procesar filas separadas por tabuladores.

## Usarlo desde un agente

```python
from connectonion import Agent, GDrive

agent = Agent("assistant", tools=[GDrive()])
agent.input("What did I change in Drive this week?")
```

O llámalo directamente:

```python
drive = GDrive()
drive.list_files(last=20)
drive.search_files("report")
drive.download("1A2b3C4d5E6f7G8h", dest="downloads")   # inside the project
GDrive(allow_external_downloads=True).download("1A2b3C4d5E6f7G8h", dest="~/Downloads")
drive.upload("report.pdf")
```

## Solución de problemas

| Código / resultado | Comando de recuperación |
| --- | --- |
| 0, resultados de una lista o búsqueda | `co gdrive get <full-file-id>` |
| 0, búsqueda vacía | `co gdrive list` |
| 1, falta el permiso | `co auth google` |
| 1, fila desconocida o caché ilegible | `co gdrive list` |
| 1, no existe el archivo que se quiere subir | `co gdrive put <path to an existing file>` |
| 1, fallo del proveedor, de conexión o de E/S local | `co gdrive list` |
| 2, falta el argumento de descarga | `co gdrive get --help` |

Se omite el cuerpo de los errores del proveedor. Perder la respuesta de una subida no demuestra que la subida fallara. Revisa el listado más reciente antes de volver a subir para evitar duplicados. El comando de recuperación impreso sigue visible aunque uses tuberías.

- **"Google account not connected"** → ejecuta `co auth google`.
- **"Google Drive permission missing"** → tu token es anterior a la compatibilidad con Drive; ejecuta `co auth google` otra vez para dar de nuevo el consentimiento.
- **`No file #N in your last listing`** → el número está fuera de rango o el listado cambió; ejecuta `co gdrive` para actualizar la numeración.
- **Una búsqueda no encuentra algo que ves en Drive** → Drive compara prefijos de palabra, no partes de una palabra. Prueba con el principio de una palabra del nombre.

## Preguntas frecuentes

### ¿Es `co gdrive` una CLI de Google Drive?

Sí. `co gdrive` es la CLI de Google Drive, o gdrive CLI, de ConnectOnion. Después de `co auth google`, puedes buscar, descargar y subir desde la terminal, o dejar que Claude Code o Codex ejecute los mismos comandos.

### ¿Puede esta gdrive CLI subir y descargar archivos grandes?

Sí. `co gdrive get` va guardando el archivo en el disco a medida que lo recibe, escribe un archivo `.part`, se reanuda con Range tras una interrupción, reintenta si la descarga se queda parada y comprueba el tamaño y el md5 antes de renombrarlo. `co gdrive put` sube desde el archivo local con el protocolo de carga reanudable de Drive.

### ¿Por qué usar la CLI en lugar de poner el archivo en el contexto del modelo?

La CLI lee y escribe el archivo local. Los bytes del archivo no tienen que pasar por un mensaje MCP ni ocupar la ventana de contexto de un modelo, así que esos límites no afectan a una subida o descarga grande.

## Ver también

- [`co gmail`](/cli/gmail): lo mismo para tu buzón de Gmail
- [Integración con Google](../integrations/google.md): los permisos OAuth que se solicitan
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
