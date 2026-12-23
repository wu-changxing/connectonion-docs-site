---
title: "CLI de Granola: lee resúmenes de reuniones (co granola) | ConnectOnion"
description: "Una CLI de Granola de solo lectura. Lista tus carpetas personales y tus notas, y lee el resumen de una reunión en Markdown o JSON desde la terminal."
heading: "CLI de Granola (`co granola`)"
source: "4b190df5e3bb"
anchors: ["setup","browse-personal-folders-and-notes","rem-source-json-commands","privacy-boundaries-amp-exit-codes"]
---

`co granola` lee los resúmenes de reuniones generados en tus carpetas personales de Granola a través de la API pública v1 de Granola. Todos los comandos son estrictamente de solo lectura: no se modifica nada en Granola ni en el disco local.

## Configuración

Crea una clave de API personal en los ajustes de Granola y guárdala en tu almacén cifrado de ConnectOnion:

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

`GRANOLA_API_KEY` se resuelve en el orden habitual de `co`: primero el entorno del proceso, después el `.env` activo y, por último, el almacén cifrado de `--secret`.

## Explorar carpetas personales y notas

```bash
co granola folders
co granola notes fld_example --limit 20
co granola show not_example --folder fld_example
```

Solo se listan y leen las carpetas personales (`space_id: null`); las carpetas y notas de espacios compartidos se rechazan siempre. Como la API de Granola incluye las carpetas secundarias al listar una carpeta principal, consultar una carpeta con subcarpetas requiere `--include-children` (y se verifica que todas las carpetas que contiene sean también personales).

## Comandos JSON de fuente para REM

`co granola` implementa el contrato de fuente de la CLI independiente (DD-081), con el alcance indicado de forma explícita con `--folder` en la línea de comandos y sin ninguna dependencia de los archivos de estado internos de REM:

```bash
co granola changes --since 2026-11-20T00:00:00Z --folder fld_example --json
co granola show not_example --folder fld_example --json
```

- `changes --json` devuelve `{"since": "...", "until": "...", "items": [{"id", "version", "time", "title", "link"}]}`, ordenado del `updated_at` más antiguo al más reciente. `until` se captura antes de empezar la lectura, así que quien llama puede pasar `until` como el siguiente `--since` sin perderse ediciones simultáneas. Las notas eliminadas no se incluyen.
- `show --json` acepta `<id>` o `granola:<id>` y devuelve `{"id", "version", "time", "created", "meeting_time", "title", "text", "author": null, "link", "folder_id"}` en vivo desde Granola.

## Límites de privacidad y códigos de salida

Las notas privadas, las transcripciones literales, los correos de los asistentes, el audio y los adjuntos multimedia se eliminan en el cliente y nunca se devuelven. Cualquier título o resumen que coincida con un patrón conocido de token de credencial se sustituye por `[withheld: possible credential]`.

- **Salida `0`**: la lectura se completó (también con una lista vacía).
- **Salida `1`**: falta la clave o se rechazó, el alcance se rechazó por ser de un espacio compartido o estar fuera de la carpeta, límite de frecuencia o paginación incompleta (stderr imprime el error y el comando de recuperación `Next:`; stdout no emite JSON parcial).
- **Salida `2`**: argumento de la CLI no válido (por ejemplo, `--since` sin zona horaria).
