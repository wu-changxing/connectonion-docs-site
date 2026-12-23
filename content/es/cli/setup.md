---
title: "co setup: personaliza tu perfil e importa skills | ConnectOnion"
description: "Personaliza el perfil que crea co init, importa tu biblioteca de skills y repara la integración local con agentes de programación sin reemplazar tus propias skills."
heading: "co setup: personaliza tu perfil e importa skills"
source: "6da5260f966e"
anchors: ["what-setup-prepares","preserve-edits-or-recreate-the-profile","import-a-skill-library","authentication-and-recovery","options"]
---

`co init` prepara la identidad local, un perfil por defecto, los enlaces a las skills incluidas y los índices de comandos para agentes de programación. Usa `co setup` para personalizar ese perfil e importar las skills que guardas en otras herramientas de programación.

```bash
co setup --name my-alias --bio "What I work on"
```

`--no-skills` omite el descubrimiento de la biblioteca, la copia y la generación del manifiesto. Aun así repara la identidad, el perfil por defecto, los enlaces a las skills incluidas y los índices de comandos.

Para preparar solo esa integración local, sin importar tu biblioteca:

```bash
co setup --no-skills
```

## Qué prepara setup

| Elemento | Comportamiento |
| --- | --- |
| `~/.co/keys/` | Reutiliza la identidad del equipo; crea una si falta |
| `~/.co/keys.env` | Repara el archivo si falta, sin rotar la identidad; intenta la autenticación con claves gestionadas para una identidad nueva |
| `~/.co/agent.json` | Crea el perfil si falta; `--name` y `--bio`, si los indicas, actualizan solo esos campos |
| Enlaces a las skills incluidas | Las enlaza en Codex y Claude Code, si están instalados; conserva tus propios directorios de skills |
| Índice de comandos generado | Actualiza el bloque marcado en los archivos de instrucciones de los agentes de programación; conserva tu propio texto |
| `~/.co/skills/` | Descubre e importa tu biblioteca, salvo que uses `--no-skills` |
| `agent.json.skills` | Genera los metadatos a partir de esa biblioteca y mantiene lo que ya elegiste publicar |

Setup hace esta preparación en el proceso actual de la CLI. No necesita otra copia instalada de `co` en el PATH. En cada ejecución comprueba si falta algo, incluso cuando la identidad ya existe.

El directorio global por defecto es `~/.co/`. Una variable de proceso `AGENT_CONFIG_PATH` explícita selecciona a la vez la identidad, el perfil y la biblioteca de skills del usuario; `co skills` y el plugin de skills en ejecución leen la misma biblioteca. El `co setup` global no acepta el selector `--env-file` de un proyecto: lo rechaza antes de crear o reparar archivos.

## Conservar los cambios o recrear el perfil

```bash
# Update only the named fields; keep other profile metadata
co setup --name writing-tools --bio "Tools for writing" --no-skills

# Recreate the complete profile, backing up the old file to agent.json.bak
co setup --name writing-tools --bio "Tools for writing" --force --no-skills
```

Sin opciones de perfil, se conserva el que ya existe. Al actualizar los campos del perfil se elimina la firma anterior para que el perfil modificado se pueda volver a firmar. `--force` recrea el perfil; no reemplaza los directorios de skills del usuario ni fuerza la copia de la biblioteca importada. Para actualizar de forma explícita una skill importada, usa `co skills copy <name> --force`.

## Importar una biblioteca de skills

Por defecto, setup ejecuta:

```bash
co skills discover
co skills copy --all
co skills manifest
```

Las skills importadas que ya existen se conservan. Las entradas nuevas del manifiesto usan `publish: false`; se mantienen lo que ya elegiste publicar, las entradas manuales y los metadatos adicionales de las skills. Revisa el perfil y la biblioteca antes de anunciarlos:

```bash
co skills list
co announce --dry-run
```

`--dry-run` muestra el anuncio propuesto sin enviarlo. Setup no publica ningún perfil por sí mismo. Consulta [co skills](/cli/skills) para saber qué origen tiene prioridad y qué viaja con un proyecto.

## Autenticación y recuperación

Setup indica si hay un token de OpenOnion, sin imprimirlo ni afirmar que el servidor lo haya verificado. Si falta el token, la configuración local sigue disponible y se imprime `co auth` como solución. Un directorio de agente de programación de solo lectura se omite, con un comando de reparación para ejecutarlo desde un shell con permiso de escritura.

```bash
co auth
co skills link
co skills index
```

## Opciones

| Opción | Significado |
| --- | --- |
| `--name`, `-n` | Define el alias y el nombre; para un perfil nuevo, el valor por defecto es `$USER` |
| `--bio`, `-b` | Define la biografía; en un perfil existente, los campos que omites no cambian |
| `--force`, `-f` | Recrea `agent.json` y guarda una copia de seguridad del perfil anterior |
| `--no-skills` | Omite la importación de la biblioteca del usuario; mantiene la reparación básica de la integración |

Usa [co init](/cli/init) para la inicialización local, `co init ./` para un proyecto existente o [co create](/cli/create) para un directorio de proyecto nuevo. Todos completan la misma integración local, así que ningún comando inicial deja las skills sin enlazar.

En la preview 1.9.3rc26, al repetir la inicialización también se actualiza el enlace simbólico de una skill incluida que apunte a un paquete de ConnectOnion instalado más antiguo. Se conservan los directorios de skills personales y los enlaces que quedan fuera de las rutas de paquetes instalados. Los campos que falten en el perfil local reciben valores por defecto; los metadatos de skill no válidos se conservan y se indica cómo repararlos. Los cuatro puntos de entrada comparten esta preparación.
