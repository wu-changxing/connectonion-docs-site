---
title: "co copy | ConnectOnion"
description: "Copia en tu proyecto herramientas, plugins y plantillas de prompt integrados para personalizarlos, aprender de ellos o depurar su comportamiento."
heading: "co copy"
lead: "Copia en tu proyecto herramientas, plugins y plantillas de prompt integrados para personalizarlos, aprender de ellos o depurar su comportamiento."
source: "7087fad52e72"
anchors: ["quick-start","why-copy","add-features","modify-behavior","learn","debug","usage","list-available-items","copy-a-tool","copy-a-plugin","copy-a-prompt-template","copy-multiple-items","custom-destination","force-overwrite","available-tools","available-plugins","plugins-with-prompts","after-copying","update-your-imports","customize-the-code","options","examples","customize-gmail-tool","create-custom-plugin","copy-all-email-tools","available-tui-components","available-prompts","available-trust-policies"]
---

**Inicio rápido:** `co copy --list` para ver qué hay disponible y después `co copy Gmail` para copiar una herramienta en tu proyecto.

## Inicio rápido

```bash
# See what is available
co copy --list
# Copy a tool
co copy Gmail
# Copy a plugin
co copy re_act
# Copy a prompt template
co copy coding_agent
```

## ¿Por qué copiar?

Las herramientas integradas funcionan muy bien tal como vienen. Pero a veces necesitas:

### Añadir funciones

Amplía lo que hacen para tu caso concreto.

### Modificar el comportamiento

Cambia cómo funciona una herramienta sin hacer un fork de todo el paquete.

### Aprender

Estudia cómo están implementadas unas herramientas bien probadas.

### Depurar

Localiza problemas entrando paso a paso en código que controlas.

Al copiar, tienes control total sobre el código fuente.

## Uso

### Listar los elementos disponibles

```bash
co copy --list
```

```text
                    Available Items to Copy
┏━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ Name                   ┃ Type   ┃ Path                      ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ gmail                  │ tool   │ gmail.py                  │
│ memory                 │ tool   │ memory.py                 │
│ shell                  │ tool   │ shell.py                  │
│ ...                    │        │                           │
│ re_act                 │ plugin │ re_act.py                 │
│ shell_approval         │ plugin │ shell_approval.py         │
│ coding_agent           │ prompt │ coding_agent/             │
└────────────────────────┴────────┴───────────────────────────┘
```

### Copiar una herramienta

```bash
co copy Gmail
```

```text
Creates ./tools/gmail.py in your project.
```

### Copiar un plugin

```bash
co copy re_act
```

```text
Creates ./plugins/re_act.py in your project.
```

### Copiar una plantilla de prompt

```bash
co copy coding_agent
```

```text
prompts/coding_agent/
├── prompts/
│   ├── main.md           # Core agent behavior
│   └── tools/            # Per-tool guidance
│       ├── shell.md
│       ├── read.md
│       ├── write.md
│       └── todo.md
├── assembler.py          # Prompt assembly utility
└── README.md
```

### Copiar varios elementos

```bash
co copy Gmail Shell memory re_act
```

### Destino personalizado

```bash
co copy Gmail --path ./my_tools/
```

### Forzar la sobrescritura

```bash
co copy Gmail --force
```

## Herramientas disponibles

| Nombre | Archivo | Descripción |
| --- | --- | --- |
| ask_user | ask_user.py | Le pide datos al usuario mientras se ejecuta el agente |
| bash | bash.py | Ejecución de comandos de Bash (Unix/Mac) |
| diff_writer | diff_writer.py | Edición de archivos con diffs |
| get_emails | get_emails.py | Obtiene correos de la bandeja de entrada |
| gmail | gmail.py | Integración con Gmail (OAuth, envío y recepción) |
| google_calendar | google_calendar.py | Eventos de Google Calendar |
| memory | memory.py | Memoria persistente del agente |
| microsoft_calendar | microsoft_calendar.py | Calendario de Microsoft |
| outlook | outlook.py | Correo de Outlook/Microsoft |
| send_email | send_email.py | Envía correos |
| shell | shell.py | Ejecución de comandos de shell (multiplataforma) |
| slash_command | slash_command.py | Extensión para comandos personalizados |
| terminal | terminal.py | Sesiones de terminal interactivas |
| todo_list | todo_list.py | Gestión de la lista de tareas |
| web_fetch | web_fetch.py | Herramienta para extraer contenido web |

## Plugins disponibles

| Nombre | Archivo | Descripción |
| --- | --- | --- |
| auto_compact | auto_compact.py | Comprime el contexto automáticamente al acercarse al límite |
| calendar_plugin | calendar_plugin.py | Integración con Google Calendar |
| eval | eval.py | Evalúa si se completó la tarea |
| gmail_plugin | gmail_plugin.py | Flujo de OAuth de Gmail |
| image_result_formatter | image_result_formatter.py | Manejo de imágenes en Base64 |
| prefer_write_tool | prefer_write_tool.py | Orienta al agente a preferir la herramienta de escritura al shell |
| re_act | re_act.py | Patrón de prompting ReAct |
| shell_approval | shell_approval.py | Confirmación del usuario para los comandos de shell |
| skills | skills.py | Descubre y carga skills automáticamente (.co/skills/, .claude/skills/) |
| subagents | subagents.py | Delega tareas en subagentes |
| system_reminder | system_reminder.py | Inserta recordatorios según el contexto en los resultados de las herramientas |
| ui_stream | ui_stream.py | Envía la salida del agente a la interfaz en streaming |
| ulw | ulw.py | Ultra Light Work: ejecución autónoma y continua |

### Plugins con prompts

Algunos plugins incluyen archivos de prompt, que se copian automáticamente con ellos:

```bash
co copy system_reminder
```

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

## Después de copiar

### Actualiza tus imports

```python
# Before (from package)
from connectonion import Gmail

# After (from your copy)
from tools.gmail import Gmail
```

### Personaliza el código

Ahora tienes el control total:

```python
# tools/gmail.py — your copy, modify freely!

class Gmail:
    def send(self, to, subject, body):
        # Add your custom logic here
        self.log_to_my_system(to, subject)  # Your addition
        # ... rest of original code
```

## Opciones

| Opción | Forma corta | Descripción |
| --- | --- | --- |
| --list | -l | Lista las herramientas y los plugins disponibles |
| --path | -p | Ruta de destino personalizada |
| --force | -f | Sobrescribe los archivos existentes |

## Ejemplos

### Personalizar la herramienta de Gmail

```bash
# Copy Gmail tool
co copy gmail

# Edit your copy at tools/gmail.py
```

```python
# agent.py
from tools.gmail import Gmail  # Use your customized version

agent = Agent("emailer", tools=[Gmail()])
```

### Crear un plugin propio

```bash
# Copy re_act as a starting point
co copy re_act

# Modify plugins/re_act.py for your needs
```

### Copiar todas las herramientas de correo

```bash
co copy gmail outlook
```

## Componentes TUI disponibles

| Nombre | Archivo | Descripción |
| --- | --- | --- |
| chat | chat.py | Interfaz de chat |
| divider | divider.py | Separador visual |
| dropdown | dropdown.py | Selector desplegable |
| footer | footer.py | Barra inferior |
| fuzzy | fuzzy.py | Búsqueda aproximada |
| input | input.py | Campo de texto |
| keys | keys.py | Gestor de atajos de teclado |
| pick | pick.py | Selector de elementos |
| providers | providers.py | Selector de proveedor de modelos |
| status_bar | status_bar.py | Barra de estado |

## Prompts disponibles

| Nombre | Directorio | Descripción |
| --- | --- | --- |
| coding_agent | coding_agent/ | Plantilla de prompt modular para asistentes de programación |
| cc_prompt | cc_prompt/ | Prompt de sistema de Claude Code: 250 fragmentos organizados por categoría |

## Políticas de confianza disponibles

| Nombre | Archivo | Descripción |
| --- | --- | --- |
| trust/open | open.md | Desarrollo: permite todas las solicitudes |
| trust/careful | careful.md | Pruebas: lista de permitidos + LLM para los desconocidos |
| trust/strict | strict.md | Producción: solo la lista de permitidos |

Anterior

CLI

co init

Siguiente

CLI

co browser
