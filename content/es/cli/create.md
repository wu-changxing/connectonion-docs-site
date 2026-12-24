---
title: "co create: crea un proyecto de agente con todo configurado | ConnectOnion"
description: "Crea un proyecto de agente alojado y prepara, con el mismo comando, la identidad local, el perfil, las skills incluidas y los índices de comandos para agentes de programación."
heading: "co create: crea un proyecto de agente nuevo"
source: "1337c1a1c6ea"
anchors: ["what-it-prepares","templates","options"]
---

`co create` crea un directorio de proyecto nuevo con la plantilla alojada `co-ai` y completa la identidad local, el perfil, los enlaces a las skills incluidas y los índices de comandos para agentes de programación. Puedes empezar por este comando sin ejecutar antes `co init`.

```bash
co create my-agent --yes
cd my-agent
co host --agent agent.py
```

El nombre debe corresponder a un directorio nuevo. Para inicializar uno existente, usa `co init ./ --yes`, o añade `--template co-ai` si quieres el código de la plantilla.

## Qué prepara

| Ámbito | Archivos y comportamiento |
| --- | --- |
| Equipo | Crea o reutiliza la identidad en `~/.co/keys/`; repara `keys.env` si falta |
| Perfil local | Crea `~/.co/agent.json` si falta; conserva los cambios que hayas hecho en el perfil |
| Agentes de programación | Enlaza las skills incluidas en Codex y Claude Code, si están instalados, y actualiza sus índices de comandos generados |
| Proyecto nuevo | `agent.py`, dependencias de la plantilla y archivos de contenedor, `.env`, `.co/host.yaml`, documentación del framework y el centro de control |
| Acceso al proyecto | Crea un código de invitación del proyecto y registra como administrador a la identidad que lo crea |
| Repositorio de Git | Añade a `.gitignore` exclusiones para secretos y archivos de ejecución |

Los proyectos usan la identidad del equipo; no reciben un par de claves de firma nuevo. Tener ya una configuración global no omite las comprobaciones de los agentes de programación: si falta un enlace o instalas un agente de programación más tarde, se conecta al crear otro proyecto. Se conservan los directorios de skills del usuario y el texto de instrucciones propio que esté fuera del índice generado.

Si no hay ningún token gestionado registrado, se intenta la autenticación con claves gestionadas. Si el backend no está disponible, la creación puede continuar con la configuración local y tus propias claves de proveedor. Que la parte local se complete no demuestra que un token gestionado sea válido. Consulta [co init](/cli/init) para la configuración local compartida y los límites de las credenciales.

## Plantillas

| Plantilla | Para qué sirve |
| --- | --- |
| `co-ai` | Agente alojado por defecto; especializa su función y las skills del proyecto |
| `custom` | Genera `agent.py` a partir de una descripción con una clave de modelo disponible |

```bash
co create my-agent --template co-ai --yes
co create site-monitor --template custom --description "Monitor a site and alert me"
```

La generación personalizada llama a un modelo. La plantilla por defecto copia el código fuente incluido. Los nombres de plantilla antiguos, como `minimal` y `browser`, ya no están disponibles; si no reconoce una plantilla, la CLI lista las opciones admitidas.

## Opciones

| Opción | Significado |
| --- | --- |
| `NAME` | Directorio del proyecto nuevo; omítelo para elegir un nombre sugerido |
| `--template`, `-t` | `co-ai` (por defecto) o `custom` |
| `--description` | Qué debe hacer un agente personalizado |
| `--key` | Clave de proveedor explícita para este proyecto |
| `--yes`, `-y` | Omite las preguntas interactivas |

Si el directorio ya existe, se rechaza antes de crear la identidad o autenticar, y se sugiere un nombre libre. Los proyectos existentes se pueden actualizar con `co init ./`. Para personalizar el perfil e importar otras skills, consulta [co setup](/cli/setup).

En la preview 1.9.3rc26, al repetir la inicialización también se actualiza el enlace simbólico de una skill incluida que apunte a un paquete de ConnectOnion instalado más antiguo. Se conservan los directorios de skills personales y los enlaces que quedan fuera de las rutas de paquetes instalados. Los campos que falten en el perfil local reciben valores por defecto; los metadatos de skill no válidos se conservan y se indica cómo repararlos. Los cuatro puntos de entrada comparten esta preparación.
