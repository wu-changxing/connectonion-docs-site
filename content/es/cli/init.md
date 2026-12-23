---
title: "co init: configura tu equipo o inicializa un proyecto | ConnectOnion"
description: "Inicializa la identidad, un perfil local, los enlaces a las skills incluidas y los índices de comandos. Repite la configuración del equipo o del proyecto para reparar lo que falte sin perder tus cambios."
heading: "El comando init de ConnectOnion"
source: "0deb21e94754"
anchors: ["quick-start","global-setup-no-path","codex-cli-and-browser-sign-in","rem-setup","telling-codex-and-claude-code-that-co-exists","rerun-to-repair-missing-setup","project-setup-explicit-path","options","migrating-scripts"]
---

`co init` prepara la identidad local, el perfil, la integración con los agentes de programación y REM. Para inicializar un proyecto hay que indicar un directorio de forma explícita, como en `co init ./`.

## Inicio rápido

```bash
co init                           # identity, profile, skills, command index and first REM notebook
co init --yes                     # same prompt-free global setup
co init --no-rem                  # skip REM setup
co init ./ --yes                  # configuration in this existing project
co init /path/to/project --yes    # configuration in another existing project
co init ./ --template co-ai       # also add the hosted agent template
```

La ruta debe ser un directorio que ya exista. Usa `co create my-agent` para crear un directorio nuevo con la plantilla predeterminada `co-ai`.

## Configuración global: sin ruta

`co init` a secas crea o reutiliza la identidad de firma en `~/.co/keys/` e intenta autenticarse con claves gestionadas, guardando las credenciales en `~/.co/keys.env`. También crea el perfil local `~/.co/agent.json` si falta. Tu perfil actual se conserva; usa `co setup --name my-agent --bio "My work" --no-skills` para personalizar solo esos campos.

### Codex CLI e inicio de sesión en el navegador

La versión global de `co init` (también con `--no-rem`) busca Codex en este orden:

1. `codex` en el PATH;
2. `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`;
3. `/Applications/Codex.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex`.

Si defines `CODEX_CMD` de forma explícita, se respeta. También se reutiliza una instalación independiente anterior en `~/.local/bin/codex` aunque ese directorio no esté en el PATH. Los turnos `codex exec` de REM y `co rem doctor` usan la misma búsqueda.

Si no hay ninguno disponible, init usa el [instalador independiente oficial de OpenAI](https://github.com/openai/codex#installing-and-running-codex-cli) para macOS y Linux. Descarga el script por HTTPS desde `https://chatgpt.com/codex/install.sh`, lo guarda temporalmente y ejecuta `sh` con `CODEX_NON_INTERACTIVE=true` y `CODEX_INSTALL_DIR="$HOME/.local/bin"`. El [instalador](https://github.com/openai/codex/blob/main/scripts/install/install.sh) comprueba los resúmenes SHA-256 de la versión antes de instalar. No hacen falta npm, Homebrew, sudo ni responder preguntas durante la instalación. El comando manual equivalente es:

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=true sh
```

Solo si falla el intento con el instalador independiente, init prueba `npm install -g @openai/codex` cuando npm está disponible y luego `brew install --cask codex` en macOS cuando Homebrew está disponible. El resumen indica la ruta reutilizada, la versión y la ruta instaladas o el motivo del fallo con el comando exacto para reintentarlo. También imprime una línea para deshacerlo. El instalador independiente puede añadir un bloque de PATH `Codex installer` al perfil de tu shell; abre una terminal nueva para usar `codex` sin la ruta. ConnectOnion puede usar de inmediato la ruta completa instalada, también en los turnos programados.

Init comprueba `<resolved CLI> login status`. Si hace falta, ejecuta `<resolved CLI> login`, que abre el navegador para que inicies sesión en ChatGPT. Espera como máximo 45 segundos a ese intento y luego vuelve a comprobar el estado. Si cancelas, falla o no terminas el inicio de sesión, el resto de init sigue. REM usa como alternativa Claude Code, si está listo, después de comprobar `claude auth status --json`; si no, registra que la programación espera el inicio de sesión en Codex, completa la configuración local del cuaderno e imprime el comando exacto de inicio de sesión seguido de `co rem start`. Si repites init, se conservan el cuaderno existente y su programación.

Para deshacer una instalación independiente, elimina `~/.local/bin/codex`, `~/.local/bin/codex-code-mode-host` y `~/.codex/packages/standalone/` (o la ruta del paquete que se imprimió si `CODEX_HOME` está definido), y luego quita del perfil de tu shell el bloque entre `# >>> Codex installer >>>` y `# <<< Codex installer <<<`. Conserva `auth.json`, las sesiones y tus demás ajustes de Codex. Las tareas programadas conservan `CODEX_HOME` y `CODEX_CMD` cuando están definidos. Si instalaste con un gestor de paquetes, usa `npm uninstall -g @openai/codex` o `brew uninstall --cask codex`.

### Configuración de REM

La versión global de `co init` no hace preguntas de configuración; si falta iniciar sesión en Codex, abre el navegador. Prepara `~/.co/rem` y registra como consentimiento de init el acceso a las sesiones locales de Codex y Claude Code y a todos los buzones de Google y Microsoft autenticados. Instala el mantenimiento con el programador de tareas habitual (Codex exec con launchd en macOS, un temporizador de usuario de systemd en Linux) y crea el primer cuaderno en primer plano. La estimación de costo es informativa: no se detiene a pedir confirmación. `--yes` y las ejecuciones sin terminal hacen lo mismo. Sin ningún buzón, continúa con las sesiones e imprime `co auth google` / `co auth microsoft`. Un buzón que conectes más tarde se une automáticamente a la siguiente ronda programada; una fuente que quitaste de forma explícita sigue quitada.

La salida final dice qué programador se usa y explica cómo deshacer la configuración: `co rem stop` desactiva la programación; `co rem sources` lista las fuentes y `co rem sources remove SOURCE` quita una; `co auth logout` elimina las credenciales de OpenOnion. En `co auth` no hay un comando para desconectar un buzón; revoca el acceso en tu cuenta de Google o Microsoft. Después de detener el mantenimiento, elimina `~/.co/rem` para borrar el cuaderno.

`--no-rem` omite REM, repetir la versión global de init deja sin cambios el REM existente y `--background` usa el mismo paso de REM. Usa `co rem init` para volver a crear el cuaderno. Si no hay un programador compatible, init lo crea de todos modos y explica cómo programar la sincronización manual. Consulta [REM: empieza aquí](rem.md#start-here).

**No** crea ni modifica el `.env`, `.co/`, `agent.py` ni otros archivos de proyecto del directorio actual, aunque lo ejecutes dentro de un proyecto existente.

Las credenciales globales de proveedores que ya tengas se conservan. Un `--key` explícito guarda esa clave de proveedor de forma global; las claves que solo están en el entorno del proceso o que se cargaron desde un proyecto no se copian al almacén global. Evita que los secretos queden en el historial del shell; también puedes editar directamente el archivo privado de claves.

Si la autenticación no se puede completar, la identidad local queda configurada y el comando te dice que ejecutes `co auth` más tarde. Que la inicialización local termine bien no significa que los modelos gestionados o el correo estén autenticados.

### Avisar a Codex y Claude Code de que `co` existe

`co init`, `co init ./`, `co create` y `co setup` hacen dos cosas para los agentes de programación de este equipo, y solo para los que están instalados (los que tienen su directorio `~/.codex` o `~/.claude`):

- ejecutan `co skills link`, para que las skills incluidas en ConnectOnion aparezcan en `~/.codex/skills/` y `~/.claude/skills/`;
- escriben el índice de comandos de ConnectOnion en `~/.codex/AGENTS.md` y `~/.claude/CLAUDE.md`, entre `<!-- co:begin <version> -->` y `<!-- co:end -->`. Se genera a partir de la CLI: unas pocas reglas (usa `co commands` y `co <cmd> --help` antes que un navegador o un script; no busques credenciales) y una línea por cada comando de primer nivel.

Imprime cada ruta que ha cambiado. Un directorio en el que no puede escribir, como `~/.codex` dentro del sandbox de Codex, se omite con una línea que lo dice, e init termina igualmente; ejecuta después `co skills link` y `co skills index` fuera del sandbox. Tus propios directorios de skills se conservan, incluso cuando inicializas un proyecto con `--force`. El texto tuyo que está fuera de los marcadores no se toca nunca. Para quitar el bloque: `co skills index --remove`; para actualizarlo sin repetir init: `co skills index`. Los agentes arrancados con `host()` o `co ai` actualizan por su cuenta un bloque desfasado, y `co doctor` avisa si falta o está desfasado. Consulta [co skills index](/cli/skills#co-skills-index).

### Repítelo para reparar lo que falte

La inicialización comprueba estos archivos en cada ejecución, aunque ya exista una clave de firma. Restaura un `keys.env` ausente a partir de esa identidad, crea el perfil local si falta, repara los enlaces simbólicos rotos de las skills incluidas y conecta un agente de programación que hayas instalado desde la última vez. Conserva la identidad, el perfil, los directorios de skills del usuario y el texto de instrucciones fuera del bloque generado. No hace falta ejecutar aparte `co skills link` después de inicializar un proyecto.

El directorio global es `~/.co/` por defecto; un `AGENT_CONFIG_PATH` explícito en el proceso selecciona a la vez su identidad, su perfil y su biblioteca de skills de usuario. La instalación del navegador y la publicación siguen siendo comandos aparte. REM usa `~/.co/rem`, el mismo valor predeterminado que `co rem`, con independencia de `AGENT_CONFIG_PATH`.

## Configuración de un proyecto: ruta explícita

`co init ./` usa la identidad global e inicializa el directorio seleccionado. También completa la misma configuración de perfil local, skills e índice de comandos que init a secas. No crea un par de claves aparte para el proyecto ni inicializa REM.

| Archivo | Comportamiento |
| --- | --- |
| `.env` | Se crea o se le añaden las credenciales que falten; se conservan los valores existentes de proveedores y de la aplicación |
| Entradas de identidad en `.env` | Se actualizan a partir de la identidad global, también después de `co reset` |
| `CO_INVITE_CODE` | Se crea una vez por proyecto; se conserva en las ejecuciones siguientes |
| `.co/host.yaml` | Se crea la configuración del proyecto si falta |
| `.co/docs/` | Se actualiza la documentación del framework incluida |
| `.co/admins.txt` | Se registra como administradora la identidad que crea el proyecto |
| Archivos de plantilla como `agent.py` | Solo con `--template`; se conservan los archivos existentes salvo que uses `--force` |
| `.gitignore` | Se añaden exclusiones de secretos y de archivos de ejecución al inicializar dentro de un repositorio Git |

Las credenciales OAuth personales de Google y Microsoft y las rutas de configuración propias del equipo no se copian de las claves globales a un proyecto. Mantén tanto `.env` como `keys.env` fuera del control de versiones.

```bash
# Add configuration without generating agent.py
co init ./ --yes

# Add the hosted template
co init ./ --template co-ai --yes

# Generate a custom agent
co init ./ --template custom --description "Monitor a site and alert me"

# Refresh configuration and bundled docs without selecting a code template
co init ./ --yes
```

Los directorios especiales o que no están vacíos piden confirmación, salvo que uses `--yes`. `--yes` no autoriza a sobrescribir código de plantilla existente; `--force` sí. Trata el `.co/docs/` actualizado como referencia generada del framework, no como un lugar para notas personales.

## Opciones

| Opción | Significado |
| --- | --- |
| `PATH` | Directorio de proyecto existente, opcional; si se omite, se hace la configuración global |
| `--key` | Clave de proveedor explícita: almacén global sin PATH, configuración del proyecto con PATH |
| `--yes`, `-y` | Omite las confirmaciones del proyecto |
| `--template`, `-t` | Solo para proyectos: `co-ai` o `custom`; si se omite, solo configuración |
| `--description` | Solo para proyectos: descripción de una plantilla personalizada |
| `--force` | Solo para proyectos: permite reemplazar archivos de plantilla existentes |

Las opciones que son solo para proyectos, si no indicas PATH, fallan antes de escribir archivos y muestran un ejemplo con `co init ./`.

## Migrar scripts

Los comandos que antes dependían de la inicialización implícita del proyecto deben añadir una ruta:

```bash
# Before: co init --yes --template co-ai
co init ./ --yes --template co-ai
```

Los scripts de configuración global pueden conservar `co init --yes`. Ahora `co create` completa la misma configuración local de los agentes de programación cuando crea un proyecto. En tiempo de ejecución, las variables explícitas del proceso tienen prioridad sobre el archivo env seleccionado, que es el global `~/.co/keys.env` salvo que `co --env-file PATH` indique el de un proyecto; las claves que falten en un archivo no se buscan en el otro. `co env` muestra qué contiene el archivo seleccionado y `co env set` lo edita. Consulta la [referencia de la CLI](/cli) para la autenticación y el diagnóstico de credenciales.

En la preview 1.9.3rc26, repetir la inicialización también actualiza el enlace simbólico de una skill incluida que apuntaba a un paquete de ConnectOnion más antiguo. Se conservan los directorios de skills personales y los enlaces que están fuera de las estructuras de paquetes instalados. Los campos que faltan en el perfil local reciben valores predeterminados; los metadatos de skill no válidos se conservan y se indica cómo repararlos. Los cuatro puntos de entrada comparten esta preparación.
