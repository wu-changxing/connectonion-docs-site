---
title: "CLI para automatizar el navegador con agentes (co browser) | ConnectOnion"
description: "Dale a un agente de IA un navegador real con la sesión iniciada: entra a mano una vez, 2FA incluida, y ejecuta funciones directas o una tarea entre comillas. Por defecto usa el Chrome del sistema, gratis."
heading: "CLI de automatización del navegador (`co browser`)"
source: "0a07c91d0005"
anchors: ["quick-start-60-seconds","choosing-the-browser-engine","the-wtf-browser-in-applications-macos","why-use-this","how-it-works","how-a-command-is-dispatched","discovering-functions","common-functions","screenshots","scripting","sharing-the-browser-with-other-agents","headless-vs-gui","natural-language-agent","installation","sessions-amp-profile","importing-logins-from-chrome","error-messages","troubleshooting","see-also"]
---

Controla un navegador real desde el shell: llama directamente a sus funciones o encárgale una tarea al agente de IA.

Si solo necesitas resultados de búsqueda o una página como Markdown, usa la [CLI de búsqueda web para agentes de IA](/cli/search) en lugar de abrir un navegador.

## Inicio rápido (60 segundos)

```bash
co browser go_to news.ycombinator.com    # opens a browser, navigates
co browser get_current_url               # → https://news.ycombinator.com/
co browser take_screenshot /tmp/shot.png # saves a PNG, prints the path
co browser close                         # done
```

El navegador sigue abierto **entre comandos**. Cada llamada a `co browser ...` controla la *misma* ventana: la navegación, las cookies y la sesión iniciada se conservan hasta que ejecutas `close`.

## Elegir el motor del navegador

ConnectOnion 1.8 decide el motor una sola vez, cuando arranca el daemon del navegador:

```bash
co browser go_to example.com                  # default: Patchright + system Chrome, $0
co browser --engine system go_to example.com  # the same thing, said explicitly
co browser --engine wtf go_to example.com     # paid WTF Browser, and only when asked
```

Pagar es opcional. Un comando normal nunca inicia una sesión de pago, ni siquiera en un equipo con Onionwright instalado y con crédito.

La vía de pago requiere Onionwright 0.0.16 o posterior (la primera versión compatible con Windows). Instala o actualiza el wheel privado auténtico de forma explícita:

```bash
co browser install-onion
```

Este comando usa la sesión actual de ConnectOnion, verifica el feed de versiones con la clave pública Ed25519 fijada en ConnectOnion, comprueba el checksum del wheel a partir de ese manifiesto firmado y solo entonces llama al pip de este intérprete de Python. No arranca el daemon del navegador ni una sesión de pago, y descargar e instalar el cliente cuesta $0. El wheel auténtico viene del endpoint autenticado de artefactos de OpenOnion, no del paquete público de relleno que hay en PyPI.

| modo | comportamiento |
| --- | --- |
| `auto` | El modo por defecto, y el que envía cualquier comando que no nombra un motor. Usa el Chrome del sistema sin importar Onionwright, leer credenciales de pago, llamar a oo-api ni descargar ningún artefacto. Costo: $0. |
| `system` | El mismo resultado, pedido de forma explícita. |
| `wtf` | Exige el artefacto compatible de Onion y saldo suficiente. Cualquier fallo en las comprobaciones previas se devuelve como un error tipificado; nunca se pasa al Chrome del sistema sin avisar. `onion`, el nombre antiguo, se sigue aceptando y significa lo mismo. |

Un daemon queda fijado al motor con el que arrancó. Si eliges un motor de forma explícita, mantén esa opción en los comandos siguientes, `close` incluido. Al empezar de cero sin indicar motor, vuelves al Chrome del sistema. Se trata de elegir la sesión, no de alternar automáticamente entre lectura y escritura; no hay un panel aparte para la versión de pago.

Comprobar y descargar el artefacto no cuesta nada. Una sesión de pago solo empieza cuando el artefacto completo está listo en tu equipo; entonces cobra por adelantado $0.025 por un intervalo de 15 minutos. La renovación se hace antes del límite firmado. Si falla, ese mismo proceso de Onion se detiene en `paid_until`; nunca se convierte en el Chrome del sistema a mitad de sesión.

El daemon queda fijado al motor elegido. Ciérralo antes de cambiar de modo:

```bash
co browser close
co browser --engine wtf go_to example.com
co browser --engine wtf get_text
co browser --engine wtf close
co browser go_to example.com  # a fresh default session is free again
```

`co browser close` cierra las pestañas de todas las sesiones. Cuando el navegador de pago no está en marcha, porque su sesión terminó o porque no pudo arrancar, un comando que pide el Chrome del sistema cambia el daemon sin cerrar nada:

```bash
co browser --engine system -t mytab go_to example.com
```

Las demás sesiones conservan sus pestañas y las recuperan en el Chrome del sistema con su siguiente comando. Mientras haya un navegador de pago en marcha, el motor sigue fijado.

El Chrome del sistema y Onion Browser usan perfiles persistentes separados. Las cookies y el estado de la huella digital no se copian de uno a otro sin avisar. `co browser status` muestra el motor pedido y el que se usa, el motivo tipificado y, si es de pago, el artefacto exacto; el estado local muestra además el directorio de datos de usuario de Chromium, las carpetas de perfil que hay en disco y el PID del navegador cuando está disponible. Para ver el perfil exacto dentro de ese directorio (por ejemplo, `Default`), abre `chrome://version` en ese navegador y lee **Profile Path**.

### El WTF Browser en /Applications (macOS)

`co` descarga y ejecuta su propia copia del WTF Browser. La que abres con doble clic, `/Applications/WTF Browser.app`, es una segunda copia, y `co` evita que se quede atrás respecto a la build que ejecuta: después de cada arranque con `--engine wtf` compara las dos (versión y canal de publicación, dos archivos pequeños) y no hace nada si coinciden.

| qué hay en /Applications | qué hace `co` |
| --- | --- |
| nada | instala la build que acaba de arrancar |
| el navegador de OpenOnion, en una versión anterior o en otro canal | lo mueve a la papelera como `WTF Browser <version> <date time>.app` y después instala la build que acaba de arrancar |
| la misma build | nada |
| el navegador de OpenOnion, del mismo canal y en una versión más reciente que la que ejecuta `co` | lo deja: lo puso ahí otro `co` de este Mac con una versión fijada posterior, y una build más antigua se rechazaría |
| la app está abierta | la deja, y la sustituye en un arranque posterior, cuando esté cerrada |
| una app con ese nombre que no es de OpenOnion | la deja |
| no tienes permiso de escritura en `/Applications` | la deja |

La copia ocupa unos 350 MB y se hace en paralelo, cuando el navegador ya está en marcha: no retrasa el arranque, y si la copia falla no lo hace fallar. Un script que arranca el navegador WTF y termina enseguida espera a que acabe la copia. Lo que se hizo se imprime en el stderr del proceso que lo arrancó, y `co browser status` dice cómo está la situación:

```text
WTF Browser app: /Applications has 154.0.8037.100, the build co runs
WTF Browser app: /Applications has 151.0.7922.222, co runs 154.0.8037.100 — it is open, so co leaves it
WTF Browser app: /Applications has 155.0.8100.12, newer than the 154.0.8037.100 co runs, so co leaves it
WTF Browser app: none in /Applications — co installs the build it runs the next time it starts the WTF browser
```

Nada de esto se puede configurar, y la vía gratuita con el Chrome del sistema nunca toca `/Applications`.

## Por qué usarlo

Hay dos formas de usar un navegador desde la CLI, y eliges en cada comando:

- **Llamada directa a una función**: `co browser go_to x.com`. Determinista e instantánea, sin gasto de LLM; el costo del navegador depende del motor elegido. Ideal para scripts y pasos exactos que ya conoces.
- **Lenguaje natural**: `co browser "find the cheapest flight"`. El agente de IA deduce los pasos. Ideal cuando no quieres detallarlos.

Ambas controlan el **mismo navegador abierto**, así que puedes combinarlas: pon en un script lo aburrido y deja lo difícil al agente.

```bash
co browser go_to myapp.com/login
co browser "log me in and open the billing page"   # agent takes over the same window
co browser take_screenshot /tmp/billing.png           # back to a direct call
```

## Cómo funciona

El primer comando `co browser` arranca un pequeño **daemon** en segundo plano, dueño de un único navegador. Los comandos posteriores se conectan a él por un socket local y controlan ese mismo navegador. El daemon vive exactamente lo mismo que el navegador:

```
co browser go_to x.com   ──► starts daemon ──► opens browser ─┐
co browser click "Login" ──────────────────► same browser    │  state persists
co browser screenshot    ──────────────────► same browser    │
co browser close         ──► browser closes ──► daemon exits ─┘
```

Nunca gestionas el daemon directamente: **lo arranca el primer comando** y lo detiene `close` (o cerrar la ventana). No hay un paso de "arranque" aparte.

### Cómo se reparte un comando

La primera palabra se compara con los nombres de las funciones del navegador:

| Escribes | Qué ocurre |
| --- | --- |
| `co browser go_to x.com` | `go_to` **es** una función → se ejecuta directamente |
| `co browser "..."` | Le encarga al agente de IA una tarea entre comillas |
| `co browser frobnicate` | no coincide con nada → `unknown command: frobnicate` (código de salida 1) |

> Pon entre comillas las instrucciones en lenguaje natural: `co browser "click the blue button"`. Una palabra suelta que coincide con el nombre de una función (como `click`) se trata como llamada directa, no como lenguaje.

## Descubrir las funciones

La CLI se describe a sí misma: ejecuta `help` para listar todas las funciones que puedes llamar, con sus argumentos y un resumen de una línea (no se abre ningún navegador):

```bash
co browser help
```

```
Functions:
  go_to(url) — Navigate to a URL.
  take_screenshot(path=None, full_page=False) — Take a screenshot of the current page...
  click(description) — Click on an element using natural language description.
  get_links_from_page(domain_filter='') — Extract all unique links from the current page...
  ...
```

Es la forma más rápida, tanto para una persona como para un agente de IA, de encontrar el nombre exacto de una función y sus argumentos antes de llamarla.

## Funciones habituales

Puedes llamar a cualquier función que liste `co browser help`. Estas son las que más usarás:

```bash
co browser go_to <url>                     # navigate
co browser get_current_url                 # print the current URL
co browser get_text                        # print visible page text
co browser take_screenshot /tmp/shot.png [--full-page]
co browser click "<description or selector>"
co browser type_text_by_selector <css> "<text>"
co browser fill_text_by_selector <css> --stdin < secret.txt  # replace controlled input; secret stays out of argv
co browser get_focused_element             # bounded JSON; password values are redacted
co browser keyboard_press Meta+a           # refused unless focus is editable
co browser get_links_from_page             # one link per line
co browser scroll                          # scroll the main content
co browser close                           # close browser, stop daemon
```

Los argumentos son cadenas simples; las opciones como `--full-page` y `--index=2` corresponden a los parámetros de la función, y `--index 2` o `--full-page true` significan lo mismo que las formas con `=`. En `fill_text_by_selector`, `type_text_by_selector` y `keyboard_type`, un `--stdin` al final lee el texto de la entrada estándar redirigida, para que las contraseñas y los códigos de un solo uso no aparezcan en los argumentos del proceso. Es preferible `fill_text_by_selector` para reemplazar el contenido de un campo controlado por un framework; usa `type_text_by_selector` para añadir texto en un selector.

`keyboard_type` y `type_text_by_selector` pegan el texto como un solo evento, así que una publicación de 1400 caracteres entra de golpe en lugar de tardar unos 0.1 s por carácter (#2901). Añade `--human` para escribirlo tecla a tecla con ritmo humano, en los campos donde importa la cadencia, como un formulario de inicio de sesión. Cuando el pegado no llega, como pasa con Chrome en modo headless en Windows a través de SSH, el texto completo se inserta con `Input.insertText` de CDP, que no necesita el portapapeles del sistema. El resultado indica qué ocurrió: `Entered by paste.`, `Entered by CDP insertText…` o `Entered key by key.` En un campo que no acepta ninguna de las dos vías se escribe tecla a tecla: el texto latino, por tecla; los tramos en chino, japonés y coreano, pegados, y solo se recurre a la composición con IME cuando el texto del campo no cambió en absoluto. Un editor de texto enriquecido vacío (Feishu, Lark, Slate) sustituye un marcador de ancho cero en el primer pegado, así que "creció en la longitud completa" no es una comprobación válida; desde la 1.8.9b19 el texto se escribe una vez, no dos (#1877). Un pegado que entra solo en parte no se vuelve a escribir, así que haz igualmente una captura antes de pulsar Enter.

Antes de reemplazar con un atajo de teclado el texto que tiene el foco, inspecciona el destino:

```bash
co browser get_focused_element
co browser keyboard_press Meta+a       # macOS
co browser keyboard_press Control+a    # Windows/Linux
co browser keyboard_press Backspace
```

`get_focused_element` sigue el foco dentro de los shadow roots abiertos e indica si el destino es editable. La muestra de su valor está acotada, y los valores de contraseña siempre se ocultan. `keyboard_press` se niega a seleccionar todo y a pulsar Backspace o Delete cuando el foco está fuera de un input editable, un textarea o un elemento contenteditable. Para usar a propósito un atajo sobre la página, acepta el riesgo de forma explícita con `--allow-non-editable`.

La inspección del foco se limita al documento de nivel superior y a los shadow roots abiertos. Si el foco está dentro de un iframe, el resultado describe el propio iframe y lo trata como no editable; los shadow roots cerrados no se pueden inspeccionar. En esos casos se opta por lo seguro: apunta al campo con un selector, o usa la opción explícita solo después de verificar el marco y la acción que quieres hacer sobre la página.

> **Usa rutas absolutas para los archivos que lee el navegador.** `upload_file_by_selector` y `run_page_script` resuelven una ruta relativa desde el directorio de trabajo del *daemon* (donde se arrancó por primera vez), no desde el directorio en el que ejecutas cada comando. Las capturas son la excepción: la imagen vuelve por streaming y la guarda tu propio comando, así que su ruta es relativa al lugar donde lo ejecutaste.

## Capturas de pantalla

`take_screenshot` escribe un PNG e imprime **dónde lo guardó**, no los datos de la imagen:

```bash
$ co browser take_screenshot /tmp/shot.png
Screenshot saved to: /tmp/shot.png
```

Una ruta relativa se resuelve desde el directorio en el que ejecutaste el comando. Si omites la ruta, el nombre se elige por ti dentro de `.tmp/screenshots/` en ese directorio:

```bash
$ co browser take_screenshot
Screenshot saved to: /Users/you/project/.tmp/screenshots/screenshot-3f9a1c2b7d4e.png
```

Añade `--full-page` para capturar toda la altura desplazable y no solo el área visible.

> **¿Por qué una ruta y no la imagen?** La función interna `take_screenshot()` devuelve una data URL en base64, que es lo que "ve" el agente de IA durante una tarea entre comillas. Una llamada directa desde la CLI imprime a propósito la **ruta del archivo**, así que `co browser take_screenshot` nunca te llena la terminal de base64. Abre el archivo guardado o pásalo por una tubería cuando quieras la imagen.

## Uso en scripts

La salida es stdout limpio y los errores van a stderr. El código de salida es `0` si todo fue bien / `1` cuando la acción falló (un selector que no encontró nada, un script que no existe, un índice de página inexistente o un comando que agotó su límite de 120 segundos) / `2` ante un error de uso (argumentos incorrectos para una función, o una dirección de `go_to` que no es una URL web) / `3` cuando no hay nada sobre lo que actuar (aún no hay navegador abierto o la pestaña de `-t` no se conoce) / `4` cuando otro agente tiene la pestaña / `5` cuando una tarea entre comillas no tiene cuenta o credenciales para ejecutar su modelo (`co auth`) / `6` cuando el daemon en marcha está fijado a otro motor. Así, los comandos se combinan como cualquier herramienta de Unix:

```bash
# Capture a value
url=$(co browser get_current_url)

# Pipe list output (one item per line)
co browser get_links_from_page | grep github | wc -l

# Fail-fast in a script
co browser go_to "$DEPLOY_URL" && co browser take_screenshot /tmp/deployed.png
```

## Compartir el navegador con otros agentes

Un equipo, un navegador y, a menudo, varios agentes. No se estorban gracias a las pestañas con nombre, y porque cada uno dice cuánto tiempo espera necesitar la suya.

```bash
co browser tab open scrape --who alice --for "scrape pricing" --needs 10m
co browser -t scrape go_to example.com/pricing    # -t on EVERY command
co browser -t scrape get_text
co browser tab close scrape                        # release when done
```

`--needs` acepta `30s`, `10m` o `2h`. No es un bloqueo: es la estimación que leen los demás agentes antes de tocar tu pestaña:

```bash
co browser tab ls
```

```
Tabs (2):
   [scrape] https://example.com/pricing  who=alice  purpose='scrape pricing'  open 3m
      last: get_text · 12s ago
      owner expects to finish by 14:20 (7m left) — leave it alone until then
   [stale] https://...  who=bob  purpose='check stock'  open 2h
      owner expected to finish by 12:30 (1h ago) — free for another agent to close
```

**Dentro de ese plazo, no la toques**: abre tu propia pestaña. **Cuando ha pasado, la pestaña está libre**, y cerrarla es una cortesía: si la estimación se agotó y la pestaña sigue abierta, ese agente se cayó, no es que siga trabajando.

Una pestaña abierta sin `--needs` queda libre tras unos 2 minutos de silencio, lo cual no sirve cuando esperas a una página lenta o a una persona. Indica el tiempo.

Las pestañas con nombre marcan también el límite de la concurrencia. El daemon es dueño de un único runtime de navegador asyncio: dos operaciones dirigidas a `scrape` hacen cola una detrás de otra, mientras que `scrape` e `inbox` pueden ejecutarse a la vez. Un bloqueo del registro decide quién se queda la pestaña antes de que ninguna operación toque una página, así que la concurrencia nunca significa que dos agentes compartan una pestaña sin saberlo.

Define `CO_WHO` para que tus comandos lleven tu identidad:

```bash
export CO_WHO=alice
```

## Headless o con ventana

Por defecto el navegador es **visible** (una ventana de Chrome real que puedes mirar). Añade `--headless` para scripts y CI:

```bash
co browser --headless go_to example.com    # no window
co browser go_to example.com               # visible window (default)
```

El modo queda fijado cuando arranca el daemon (el primer comando que necesita uno; una lectura como `get_current_url` sin nada en marcha responde con el código de salida 3 y no lo arranca). Si un `--headless` llega a un daemon que ya muestra una ventana, se imprime una nota en stderr en lugar de ignorarlo. Para cambiar de modo, ejecuta primero `co browser close` y vuelve a empezar con el modo que quieras.

## Agente en lenguaje natural

Una tarea entre comillas ejecuta el agente de navegador con IA completo en el navegador abierto e imprime su respuesta final:

```bash
co browser "search for wireless headphones and list the top 3 prices"
```

Esta vía usa claves gestionadas: ejecuta `co auth` una vez si ves un mensaje de autenticación.

## Instalación

**No hace falta (1.2.1+).** La biblioteca Patchright viene con connectonion, y el primer comando que controla una página instala automáticamente un navegador si no hay ninguno: una única descarga, anunciada en tu terminal, en tu directorio de usuario (sin permisos de administrador). Si hay un Google Chrome de escritorio instalado en la ubicación estándar, se detecta y se usa ese, sin descargar nada.

Alternativa manual (versiones antiguas, equipos sin conexión o si falló la instalación automática):

```bash
python -m patchright install chromium   # per-user, never needs admin
python -m patchright install chrome     # branded Chrome: best stealth, system installer
```

## Sesiones y perfil

- Un único runtime de navegador asíncrono por equipo, con un perfil persistente en `~/.co/browser_profile/`, así que las sesiones iniciadas sobreviven a los reinicios.
- El endpoint del daemon: un socket Unix en `/tmp/co-<user>/browser.sock` en Linux y en `<per-user temp dir>/co-<user>/browser.sock` en macOS, el mismo sin importar cómo hayas iniciado sesión, porque ninguna variable de sesión lo mueve; y una named pipe por usuario en Windows (nativa, 1.2.1+, sin WSL). Se puede cambiar con `$CO_BROWSER_SOCK`. Un daemon que una versión anterior arrancó en `$XDG_RUNTIME_DIR/co/`, `/run/user/<uid>/co/` o `$TMPDIR/co-<user>/` se sigue encontrando hasta que se cierra.
- El trabajo de los clientes está acotado: máximo de 1 MiB por solicitud, límites de 120 segundos para leer y responder, un límite de 120 segundos para el propio comando (pasado ese tiempo se cancela, lo que libera su pestaña), 32 conexiones admitidas (a un comando que las supera se le dice que el daemon ha llegado a su capacidad de conexiones, salvo `status`, `close`, `tab ls` y `tab close`, que tienen ocho conexiones propias) y ocho workers de transporte bloqueantes en Windows. Si un cliente se desconecta, su comando termina con él. La comprobación de que el navegador sigue vivo, posterior a la respuesta, se hace una vez cerrada la conexión y le da 3 segundos a Chrome; la falta de respuesta nunca se interpreta como un navegador caído.
- El cliente espera 30 segundos para `status`/`tab ls` y, para los demás comandos, el límite del propio daemon (120 segundos, o un `--timeout` más largo más 15) y 10 segundos adicionales para que llegue la respuesta. Una lectura (`get_current_url`, `list_pages`, `cookies`, `save_state`, ...) consulta `status` cada 10 segundos mientras espera, así que ante un daemon congelado desiste tan pronto como lo haría `status`, mientras que una que hace cola detrás de un comando lento en un daemon vivo sigue esperando. De un daemon que no dice nada (parado, bloqueado) se informa que no responde, y `co browser close` lo detiene a la fuerza y elimina el socket, el `.pid` y el `.lock` que dejó.
- Sin ningún daemon en marcha, las lecturas (`get_current_url`, `list_pages`, `cookies`, `save_state`, `tab ls`, `tab close`, `status`) contestan que no hay ningún navegador abierto y no arrancan nada, así que un comando posterior con `--headless` todavía decide el modo de ventana.
- En Windows, `co browser close` no termina hasta que se ha cerrado el daemon que atiende, así que el comando inmediatamente posterior puede arrancar sin riesgo un daemon nuevo.
- Para una ejecución automatizada y aislada, define `$CO_BROWSER_PROFILE_DIR` con un directorio absoluto dedicado y `$CO_BROWSER_SOCK` con un socket dedicado. Mantén el `$HOME` real; sustituirlo puede romper el comportamiento del navegador y las credenciales que dependen del sistema operativo. El motor de pago Onion también lo respeta: su perfil va en `$CO_BROWSER_PROFILE_DIR/onion` en lugar del perfil propio de la app, `~/Library/Application Support/WTF Browser/profile` en macOS (una carpeta aparte, porque es una build de Chromium distinta del Chrome del sistema que el motor gratuito abre en el propio directorio).
- Un supervisor puede definir `$CO_BROWSER_DAEMON_PID` con el PID positivo de su daemon local ya en marcha. A partir de ahí, los comandos fallan si ese dueño registrado falta, fue sustituido o no está disponible; nunca arrancan un daemon ni instalan un navegador. Las comprobaciones del motor, las reconexiones y los keepalives de lectura conservan la misma fijación. Un cierre nunca sigue a un dueño sustituto para hacer una limpieza forzada. Mantén este entorno solo dentro del trabajo supervisado y usa un endpoint y un perfil privados; el PID es una restricción del ciclo de vida, no una autenticación ni el ID de una sesión de pago. Los destinos privados explícitos de Host ignoran esta fijación local. Sin ella, el arranque normal con el primer comando funciona como antes. Los comandos normales con fijación también omiten la instalación automática del cliente de pago; un comando `install-onion` explícito sigue siendo una petición de instalación.

## Importar sesiones de Chrome

Un perfil de navegador nuevo empieza sin ninguna sesión iniciada, y volver a entrar desde un navegador nuevo es justo lo que algunos sitios marcan como inusual. `co browser import` lleva la sesión que ya tienes en Google Chrome al perfil de co browser:

```bash
co browser import --profile "Profile 1" --domain linkedin.com --dry-run   # sites and counts, nothing written
co browser import --profile "Profile 1" --domain linkedin.com             # asks once, then imports
co browser --engine wtf go_to https://www.linkedin.com/feed/              # check it landed signed in
```

- `--profile` acepta el nombre de la carpeta de Chrome (`Default`, `Profile 1`) o el nombre que Chrome muestra para el perfil (`openonion`). Por defecto: `Default`.
- `--domain` conserva un sitio y sus subdominios; repítelo para añadir más. Sin él se importan todos los sitios del perfil.
- `--engine` elige el destino. Sin él, la importación va al motor que indica `co browser config`; si no hay ninguno, va al WTF Browser de pago, porque ese es el perfil que empieza vacío. Una importación real inicia una sesión de navegador, y una sesión de WTF Browser se cobra.
- `--dry-run` solo lista los sitios y el número de cookies: sin llavero ni navegador.
- `--yes` omite la única confirmación; sin terminal es obligatorio.
- Un sitio en el que el navegador de destino ya tiene la sesión iniciada no se toca y se informa como "already signed in in the target", con el nombre de la cookie de inicio de sesión que encontró, así que una importación nunca cambia una cuenta que el destino está usando. Tener la sesión iniciada significa que hay una cookie de inicio de sesión, no una cookie cualquiera: `user_session` en github.com, `li_at` en linkedin.com, `SID`/`__Secure-1PSID` en google.com, `auth_token` en x.com, `c_user` en facebook.com, `_aat` en airbnb.com; en los demás sitios, una cookie Secure y HttpOnly con nombre de sesión (session/auth/token/sid) que el perfil de Chrome también tenga. Las cookies anónimas de una visita anterior no cuentan: la importación continúa e informa de cuántas sustituyó. `--replace` importa encima de una sesión real; las cookies con el mismo nombre, dominio y ruta se sobrescriben y las demás se quedan.

Cómo funciona: el comando lee una copia privada de la base de datos de cookies de Chrome (Chrome bloquea el archivo mientras está en marcha, y el perfil de origen nunca se modifica), la descifra con la clave "Chrome Safe Storage" del llavero de macOS igual que lo hace Chrome, y escribe cada sitio con la propia API de cookies del navegador de destino (`add_cookies` de Playwright), de modo que el destino las cifra con el método que use para guardar sus cookies, incluido un llavero simulado. Los valores de las cookies nunca se imprimen. El informe nombra cada cookie que se omitió y el motivo: caducada, particionada (pertenece a un único sitio que la incrusta), imposible de descifrar o rechazada por el navegador de destino.

Límites de esta primera versión:

- **Solo macOS y Google Chrome.** Todavía no se leen otros navegadores ni plataformas.
- **Solo cookies.** No se importan el almacenamiento local, las contraseñas guardadas, el historial ni las extensiones; las contraseñas guardadas nunca se leen.
- **El diálogo del llavero.** macOS puede preguntarte si `security` puede leer "Chrome Safe Storage". Es la clave con la que Chrome cifra sus cookies; elige Permitir. Si lo deniegas, no se importa nada.
- **Sesiones ligadas al dispositivo.** Un sitio que ata su sesión al dispositivo (Google, algunos bancos) puede pedirte igualmente que inicies sesión. Compruébalo con `co browser --engine wtf go_to https://<site>`.
- Playwright no puede crear cookies exclusivas de un host, así que una cookie que Chrome guardaba para un host exacto se define como cookie de dominio para ese host; una cookie `__Host-` puede rechazarse por el mismo motivo, y se informa de ello.

## Mensajes de error

`go_to` devuelve el código de salida `1` con `BrowserNavigationError` cuando el proxy rechaza la autenticación o Chromium devuelve un error de red en lugar del documento de destino. El código es `NAVIGATION_PROXY_AUTH_FAILED` para un 407 observado o un error de autenticación explícito, y `NAVIGATION_NETWORK_ERROR` para otros fallos de red de Chromium (incluidos los desafíos rechazados que el driver presenta así). Estos mensajes omiten las URL y los logs del driver que puedan contener credenciales. Una página vacía normal o un documento HTTP 404 se pueden seguir leyendo y no se tratan como un fallo de transporte.

Una dirección que no puede cargar de ninguna manera se rechaza antes de arrancar nada, con el código de salida `2`: un esquema distinto de `http`, `https`, `file`, `data`, `about` o `chrome`, o un texto que no es un nombre de host.

```bash
$ co browser go_to htp://example.com
go_to 'htp://example.com': htp: is not a web address this browser opens
Next: co browser go_to https://example.com   (http, https, file, data, about and chrome addresses)
```

Los errores se imprimen en **stderr** y salen con un código distinto de cero (`1` para una acción fallida; los demás, en Uso en scripts). Cada uno te dice el siguiente paso, algo útil cuando un agente de IA maneja la CLI y tiene que corregirse solo.

**Función desconocida**

```bash
$ co browser frobnicate
unknown command: frobnicate
Run 'co browser help' to list functions, or 'co browser "<instruction>"' for natural language.
```

La primera palabra no coincide con ninguna función del navegador. Lístalas con `co browser help` o pon entre comillas una tarea completa: `co browser "<instruction>"`.

**Argumentos incorrectos**

```bash
$ co browser go_to
go_to: missing a required argument: 'url'
usage: co browser go_to(url, purpose='', who='', hours=0.0)
```

La función existe, pero los argumentos no encajan, así que sale con `2` (uso) sin ejecutarse. La línea `usage:` muestra la firma exacta; pasa el argumento que falta: `co browser go_to example.com`. Un valor del tipo equivocado (`wait abc`) es la misma clase de error.

**Se agotó el tiempo**

```bash
$ co browser cookies --all
cookies did not finish within 120s — it was waiting on Chrome's cookie store — on macOS it waits on a Keychain prompt until someone answers it (look behind other windows).
It was cancelled; tab 'main' is free again.
Next: retry once that answers, or start over (logins are kept): co browser close
```

Todos los comandos reciben respuesta en 120 segundos, o en su propio `--timeout` más largo más 15; el cliente desiste 10 segundos después si un daemon parado no contesta. Un tiempo agotado en el driver se lee igual (`go_to timed out: Timeout 30000ms exceeded.`), con un siguiente paso y no con el nombre de una excepción y un registro de llamadas.

**Se requiere autenticación** (solo para una tarea de navegador entre comillas)

```bash
$ co browser "find the price"
Browser agent requires authentication. Run: co auth
```

El agente en lenguaje natural usa claves gestionadas. Ejecuta `co auth` una vez. Las llamadas directas a funciones no lo necesitan.

**Patchright no está instalado**

```bash
Browser tools not installed. Run: pip install patchright && patchright install chrome
```

## Solución de problemas

```bash
# Nothing happens / stuck browser → close and start fresh
co browser close

# See what the agent/daemon is doing
cat ~/.co/browser.log

# Authentication needed (only for a quoted browser task)
co auth
```

## Véase también

- [`co auth`](/cli/auth): claves gestionadas para el agente de tareas del navegador
- [Biblioteca de herramientas de navegador](/useful-tools/browser-tools): `BrowserAutomation` en tus propios agentes
- [Plantillas](/tutorials/templates): genera un proyecto cuyo agente maneje esta CLI
